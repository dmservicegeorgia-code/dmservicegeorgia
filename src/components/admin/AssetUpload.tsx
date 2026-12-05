import { useRef, useState } from 'react';
import { ImagePlus, Loader2, Trash2 } from 'lucide-react';
import { getApi } from '@/services';
import { cn, errorMessage } from '@/utils';
import { processImage } from '@/utils/image';
import { useToast } from './feedback';

/** Single image field (logo, banner, category cover) with compression + preview. */
export function AssetUpload({
  label,
  value,
  onChange,
  folder,
  aspect = 'aspect-video',
  hint,
  allowEmpty = true,
}: {
  label: string;
  value: string;
  onChange: (url: string) => void;
  folder: 'branding' | 'categories';
  aspect?: string;
  hint?: string;
  allowEmpty?: boolean;
}) {
  const ref = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);
  const toast = useToast();

  const pick = async (file: File) => {
    setBusy(true);
    try {
      const processed = await processImage(file);
      const api = await getApi();
      onChange(await api.storage.uploadAsset(processed.full, folder));
    } catch (e) {
      toast.error(errorMessage(e));
    } finally {
      setBusy(false);
    }
  };

  return (
    <div>
      <p className="label">{label}</p>
      <div className={cn('group relative overflow-hidden rounded-xl bg-slate-100 ring-1 ring-slate-200', aspect)}>
        {value ? (
          <img src={value} alt="" className="h-full w-full object-contain" />
        ) : (
          <div className="grid h-full place-items-center text-slate-400">
            <ImagePlus className="h-8 w-8" aria-hidden />
          </div>
        )}
        {busy && (
          <div className="absolute inset-0 grid place-items-center bg-white/70">
            <Loader2 className="h-6 w-6 animate-spin text-navy-700" aria-hidden />
          </div>
        )}
      </div>
      <div className="mt-2 flex gap-2">
        <button type="button" className="btn-ghost py-2" onClick={() => ref.current?.click()} disabled={busy}>
          <ImagePlus className="h-4 w-4" aria-hidden /> {value ? 'შეცვლა' : 'ატვირთვა'}
        </button>
        {value && allowEmpty && (
          <button type="button" className="btn-ghost py-2 text-red-600" onClick={() => onChange('')}>
            <Trash2 className="h-4 w-4" aria-hidden /> წაშლა
          </button>
        )}
      </div>
      {hint && <p className="mt-1.5 text-xs text-slate-500">{hint}</p>}
      <input
        ref={ref}
        type="file"
        accept="image/*"
        hidden
        onChange={(e) => {
          const f = e.target.files?.[0];
          if (f) void pick(f);
          e.target.value = '';
        }}
      />
    </div>
  );
}
