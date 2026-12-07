import type { Project } from '../data';
import { supabase } from './supabase';

type Kind = 'projects' | 'activities' | 'cv_catalog' | 'cv_public';
type Row<T> = { id: string; data: T; revision: number };
const records = () => supabase.from('portfolio_records');

export async function readPortfolio<T>(kind: Kind, id?: string): Promise<Row<T>[]> {
  const query = records().select('id,data,revision').eq('kind', kind).order('id');
  const { data, error } = await (id === undefined ? query : query.eq('id', id));
  if (error) throw error;
  return data as Row<T>[];
}

export async function readProjects() {
  return (await readPortfolio<Project>('projects')).map(row => ({ ...row.data, id: row.id }));
}

export async function writePortfolio(kind: 'projects' | 'activities', id: string, data: object, mode: 'insert' | 'update' | 'upsert') {
  const row = { kind, id, data };
  const query = records();
  if (mode === 'update') {
    const result = await query.update({ data }).eq('kind', kind).eq('id', id).select('id').single();
    if (result.error) throw result.error;
  } else {
    const result = await (mode === 'insert' ? query.insert(row) : query.upsert(row));
    if (result.error) throw result.error;
  }
  window.dispatchEvent(new Event(kind));
}

export async function deletePortfolio(kind: 'projects' | 'activities', id: string) {
  const { error } = await records().delete().eq('kind', kind).eq('id', id).select('id').single();
  if (error) throw error;
  window.dispatchEvent(new Event(kind));
}

export function watchPortfolio<T>(kind: Kind, onData: (rows: Row<T>[]) => void, onError: (error: unknown) => void, id?: string) {
  let request = 0;
  const refresh = () => {
    const current = ++request;
    void readPortfolio<T>(kind, id).then(
      rows => { if (current === request) onData(rows); },
      error => { if (current === request) onError(error); },
    );
  };
  refresh();
  window.addEventListener(kind, refresh);
  window.addEventListener('focus', refresh);
  // Postgres Changes does not support DELETE filters.
  const channel = supabase.channel(crypto.randomUUID())
    .on('postgres_changes', { event: '*', schema: 'public', table: 'portfolio_records' }, refresh)
    .subscribe(status => { if (status === 'SUBSCRIBED') refresh(); });
  return () => {
    request++;
    window.removeEventListener(kind, refresh);
    window.removeEventListener('focus', refresh);
    void supabase.removeChannel(channel);
  };
}

export async function uploadPortfolioFile(file: File) {
  const extension = file.name.split('.').pop()?.toLowerCase();
  const path = crypto.randomUUID() + (extension && /^[a-z0-9]{1,8}$/.test(extension) ? '.' + extension : '');
  const bucket = supabase.storage.from('portfolio-media');
  const { error } = await bucket.upload(path, file);
  if (error) throw error;
  return bucket.getPublicUrl(path).data.publicUrl;
}
