import { changeCvCatalog, cvDocuments, cvUrl, defaultCvCatalog, type CvCatalog, type CvChange, type CvLanguage } from './cvVersions';
import { parseCvDraft, type CvDraft } from './cvAuthoring';
import { readPortfolio, watchPortfolio } from './portfolioStore';
import { supabase } from './supabase';

export type PublicCv = { url: string } | { draft: CvDraft; language: CvLanguage };

export function watchCvCatalog(language: CvLanguage, onChange: (catalog: CvCatalog) => void, onError: () => void) {
  return watchPortfolio<CvCatalog>('cv_catalog', rows => onChange(rows[0]?.data ?? defaultCvCatalog(language)), onError, language);
}

export function watchPublicCv(language: CvLanguage, onChange: (document: PublicCv) => void, onError: () => void) {
  return watchPortfolio<{ content?: unknown; url?: unknown }>('cv_public', rows => {
    const data = rows[0]?.data;
    const draft = parseCvDraft(data?.content);
    onChange(draft ? { draft, language } : {
      url: (typeof data?.url === 'string' && cvUrl(language, data.url)) || cvDocuments[language].url,
    });
  }, onError, language);
}

export async function saveCvChange(language: CvLanguage, change: CvChange) {
  const [row] = await readPortfolio<CvCatalog>('cv_catalog', language);
  const next = changeCvCatalog(row?.data ?? defaultCvCatalog(language), change);
  const selected = next.versions.find(version => version.id === next.activeId);
  if (!selected) throw new Error('Versi aktif tidak ditemukan.');
  const { data, error } = await supabase.rpc('save_portfolio_cv', {
    language, expected_revision: row?.revision ?? 0, catalog: next,
    selected: selected.content ? { content: selected.content } : { url: selected.url },
  });
  if (error || data !== true) throw error ?? new Error('Katalog berubah. Coba lagi.');
  window.dispatchEvent(new Event('cv_catalog'));
  window.dispatchEvent(new Event('cv_public'));
}
