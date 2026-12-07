import { useState } from 'react';
import { Plus, X } from 'lucide-react';

export default function ProjectAchievementFields({ metrics, fieldStyle }: { metrics?: string; fieldStyle: string }) {
  const [rows, setRows] = useState(() => (metrics || '').split('|').map(metric => {
    const [value, ...label] = metric.split('•');
    return { id: crypto.randomUUID(), value: value.trim(), label: label.join(' ').trim() };
  }));

  return (
    <fieldset className="min-w-0">
      <legend className="text-sm font-medium text-neutral-200">
        Pencapaian <span className="ml-1 text-xs font-normal text-neutral-400">Opsional</span>
      </legend>
      <div className="mt-2 grid gap-2">
        {rows.map((row, index) => (
          <div key={row.id} role="group" aria-label={`Pencapaian ${index + 1}`} className="grid grid-cols-[minmax(0,2fr)_minmax(0,3fr)_auto] items-end gap-2">
            <label className="min-w-0 text-xs text-neutral-300">Hasil utama
              <input name="achievementValue" className={fieldStyle} placeholder="30%" value={row.value}
                pattern={'[^\\|•]*'} title="Masukkan hasil utama tanpa tanda pemisah | atau •."
                required={Boolean(row.label.trim())} onChange={event => {
                  const value = event.target.value;
                  setRows(current => current.map(item => item.id === row.id ? { ...item, value } : item));
                }} />
            </label>
            <label className="min-w-0 text-xs text-neutral-300">Keterangan
              <input name="achievementLabel" className={fieldStyle} placeholder="Pengurangan waktu proses" value={row.label}
                pattern={'[^\\|•]*'} title="Masukkan keterangan hasil tanpa tanda pemisah | atau •."
                onChange={event => {
                  const label = event.target.value;
                  setRows(current => current.map(item => item.id === row.id ? { ...item, label } : item));
                }} />
            </label>
            <button type="button" aria-label={`Hapus pencapaian ${index + 1}`}
              className="grid size-[2.625rem] place-items-center rounded-lg text-neutral-400 hover:bg-white/10 hover:text-white"
              onClick={() => setRows(current => current.filter(item => item.id !== row.id))}>
              <X size={16} aria-hidden="true" />
            </button>
          </div>
        ))}
      </div>
      <button type="button" className="mt-2 inline-flex min-h-8 items-center gap-1.5 rounded-md pr-2 text-xs font-medium text-sky-200 hover:text-white"
        onClick={() => setRows(current => [...current, { id: crypto.randomUUID(), value: '', label: '' }])}>
        <Plus size={14} aria-hidden="true" /> Tambah pencapaian
      </button>
    </fieldset>
  );
}
