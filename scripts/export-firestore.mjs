import { writeFile } from 'node:fs/promises';

const [project, output] = process.argv.slice(2);
if (!project || !output || !/^[a-z0-9-]+$/.test(project)) {
  throw new Error('Usage: node scripts/export-firestore.mjs FIREBASE_PROJECT OUTPUT_SQL');
}

const token = process.env.FIREBASE_ACCESS_TOKEN;
const publicOnly = process.env.PORTFOLIO_PUBLIC_ONLY === '1';
const kinds = publicOnly ? ['projects', 'activities'] : ['projects', 'activities', 'cv_catalog', 'cv_public'];
const base = `https://firestore.googleapis.com/v1/projects/${project}/databases/(default)/documents`;
const headers = token ? { Authorization: `Bearer ${token}` } : {};

function decode(fields) {
  return Object.fromEntries(Object.entries(fields).map(([key, field]) => {
    const [[type, value]] = Object.entries(field);
    if (type === 'mapValue') return [key, decode(value.fields ?? {})];
    if (type === 'arrayValue') return [key, (value.values ?? []).map(item => decode({ item }).item)];
    if (type === 'integerValue') {
      const number = Number(value);
      if (!Number.isSafeInteger(number)) throw new Error('Firestore integer exceeds safe JSON precision.');
      return [key, number];
    }
    return [key, value];
  }));
}

function literal(value) {
  return `convert_from(decode('${Buffer.from(value, 'utf8').toString('base64')}', 'base64'), 'UTF8')`;
}

const statements = ['begin;'];
for (const kind of kinds) {
  let documents = [];
  if (kind.startsWith('cv_')) {
    for (const language of ['en', 'ja']) {
      const response = await fetch(`${base}/${kind}/${language}`, { headers });
      if (response.status === 404) continue;
      if (!response.ok) throw new Error(`Firestore export for ${kind}/${language} failed (HTTP ${response.status}).`);
      documents.push(await response.json());
    }
  } else {
    let pageToken;
    do {
      const params = new URLSearchParams({ pageSize: '100' });
      if (pageToken) params.set('pageToken', pageToken);
      const response = await fetch(`${base}/${kind}?${params}`, { headers });
      if (!response.ok) throw new Error(`Firestore export for ${kind} failed (HTTP ${response.status}).`);
      const page = await response.json();
      documents.push(...(page.documents ?? []));
      pageToken = page.nextPageToken;
    } while (pageToken);
  }
  let count = 0;
  for (const document of documents) {
    const id = document.name.split('/').at(-1);
    statements.push(`insert into public.portfolio_records (kind,id,data) values (${literal(kind)},${literal(id)},${literal(JSON.stringify(decode(document.fields ?? {})))}::jsonb) on conflict do nothing;`);
    count++;
  }
  console.log(`${kind}: ${count} documents`);
}
statements.push('commit;');
await writeFile(output, statements.join('\n') + '\n', { flag: 'wx' });
