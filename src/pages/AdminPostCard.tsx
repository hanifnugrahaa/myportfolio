import { Film, ImageOff, Layers, Pencil, Trash2 } from 'lucide-react';
import type { PortfolioMediaFields } from '../data';
import { getPortfolioMedia } from '../lib/portfolioMedia';

export default function AdminPostCard({ post, title, description, tags, onEdit, onDelete, deleting }: {
  post: PortfolioMediaFields;
  title: string;
  description?: string;
  tags?: string[];
  onEdit: () => void;
  onDelete: () => void;
  deleting?: boolean;
}) {
  const slides = getPortfolioMedia(post);
  const cover = slides[0];

  return (
    <article className="group relative flex min-w-0 flex-col overflow-hidden rounded-2xl border border-neutral-700/70 bg-[#202020] transition-colors hover:border-neutral-500">
      <div className="relative m-2 mb-0 aspect-video overflow-hidden rounded-xl border border-white/10 bg-[#171717]">
        {cover?.type === 'video' ? (
          <video src={cover.url} preload="metadata" muted playsInline className="h-full w-full object-cover" />
        ) : cover ? (
          <img src={cover.url} loading="lazy" decoding="async" alt="" className="h-full w-full object-cover" />
        ) : (
          <div className="flex h-full flex-col items-center justify-center gap-2 px-4 text-sm text-neutral-400">
            <ImageOff size={22} aria-hidden="true" /> Belum ada cover
          </div>
        )}
        {cover && (
          <div className="absolute right-2 bottom-2 flex items-center gap-1.5 rounded-full border border-white/15 bg-black/85 px-2 py-1 text-xs font-medium text-white">
            {cover.type === 'video' && <Film size={14} aria-label="Cover video" />}
            <Layers size={14} aria-hidden="true" /> {slides.length} media
          </div>
        )}
      </div>

      <div className="flex flex-1 flex-col gap-3 px-4 pt-4 pb-5">
        <div>
          <h3 className="text-base font-semibold leading-snug tracking-tight wrap-anywhere">{title}</h3>
          {description && <p className="mt-1.5 line-clamp-2 text-sm leading-relaxed text-neutral-400 wrap-anywhere">{description}</p>}
        </div>
        {tags && tags.length > 0 && (
          <ul aria-label="Teknologi" className="flex flex-wrap gap-1.5">
            {tags.slice(0, 3).map((tag, index) => (
              <li key={index} className="rounded-md border border-white/10 bg-white/5 px-2 py-0.5 text-xs text-neutral-300 wrap-anywhere">{tag}</li>
            ))}
            {tags.length > 3 && <li className="rounded-md border border-white/10 bg-white/5 px-2 py-0.5 text-xs text-neutral-300">+{tags.length - 3}</li>}
          </ul>
        )}
      </div>

      <div className="flex items-center justify-between gap-2 border-t border-white/10 bg-black/10 px-4 py-3">
        <button type="button" onClick={onEdit} aria-label={`Edit ${title}`}
          className="inline-flex min-h-10 items-center justify-center gap-2 rounded-lg bg-neutral-100 px-4 text-sm font-semibold text-neutral-950 hover:bg-neutral-200 after:absolute after:inset-0 after:cursor-pointer focus-visible:after:rounded-2xl focus-visible:after:ring-2 focus-visible:after:ring-inset focus-visible:after:ring-neutral-300">
          <Pencil size={15} aria-hidden="true" /> Edit
        </button>
        <button type="button" onClick={onDelete} disabled={deleting} aria-label={`Hapus ${title}`} title="Hapus"
          className="relative z-10 inline-flex size-10 items-center justify-center rounded-lg text-neutral-400 hover:bg-red-950/60 hover:text-red-300 disabled:opacity-40">
          <Trash2 size={16} aria-hidden="true" />
        </button>
      </div>
    </article>
  );
}
