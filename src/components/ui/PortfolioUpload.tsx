import { useState } from 'react';
import { uploadPortfolioFile } from '../../lib/portfolioStore';

export default function PortfolioUpload({ types, disabled, onPending, onUploaded }: {
  types: string[];
  disabled?: boolean;
  onPending: (pending: boolean) => void;
  onUploaded: (file: File, url: string) => void;
}) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  async function upload(file: File) {
    setError('');
    if (!types.includes(file.type) || !file.size || file.size > 50 * 1024 * 1024) {
      setError('Format file tidak didukung atau ukuran melebihi 50 MB.');
      return;
    }
    setBusy(true);
    onPending(true);
    try {
      onUploaded(file, await uploadPortfolioFile(file));
    } catch (cause) {
      console.error('Portfolio upload failed', cause);
      setError('File gagal diunggah. Coba lagi.');
    } finally {
      onPending(false);
      setBusy(false);
    }
  }

  return (
    <div className="col-span-full grid gap-1 text-sm">
      <label className="w-fit cursor-pointer rounded-lg border border-neutral-700 px-3 py-2 focus-within:ring-2">
        {busy ? 'Mengunggah…' : 'Unggah file publik'}
        <input type="file" className="sr-only" accept={types.join(',')} disabled={disabled || busy}
          onChange={event => {
            const file = event.currentTarget.files?.[0];
            event.currentTarget.value = '';
            if (file) void upload(file);
          }} />
      </label>
      {error && <p role="alert" className="text-red-300">{error}</p>}
    </div>
  );
}
