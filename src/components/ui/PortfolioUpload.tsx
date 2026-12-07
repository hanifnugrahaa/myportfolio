import { useState } from 'react';
import { Upload } from 'lucide-react';
import { uploadPortfolioFile } from '../../lib/portfolioStore';

export default function PortfolioUpload({ label, types, disabled, onPending, onUploaded }: {
  label: string;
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
      <label className="flex min-h-11 cursor-pointer items-center justify-center gap-2 rounded-lg bg-white px-3 py-2 font-semibold text-neutral-950 hover:bg-neutral-200 focus-within:ring-2 focus-within:ring-sky-400 has-[:disabled]:cursor-not-allowed has-[:disabled]:opacity-50">
        <Upload size={16} aria-hidden="true" />
        {busy ? 'Mengunggah…' : label}
        <input type="file" className="sr-only" accept={types.join(',')} disabled={disabled || busy}
          onChange={event => {
            const file = event.currentTarget.files?.[0];
            event.currentTarget.value = '';
            if (file) void upload(file);
          }} />
      </label>
      {busy && <p role="status" className="sr-only">File sedang diunggah.</p>}
      {error && <p role="alert" className="text-red-300">{error}</p>}
    </div>
  );
}
