import { useEffect, useRef, useState, type DragEvent } from 'react';
import { ArrowLeft, ArrowRight, GripVertical, ImagePlus, Loader2, Star, Trash2, Upload, X } from 'lucide-react';
import { IMAGE_LIMITS } from '@/config';
import { getApi } from '@/services';
import type { ProductImage } from '@/types';
import { cn, errorMessage } from '@/utils';
import { formatBytes, processImage, type ProcessedImage } from '@/utils/image';
import { useToast } from './feedback';

interface Pending {
  key: string;
  name: string;
  originalSize: number;
  preview: string;
  processed?: ProcessedImage;
  error?: string;
}

/**
 * Product image manager:
 *  1. pick / drop files → compressed in-browser to ≤200 KB (WebP, 1280px + 400px thumb)
 *  2. preview with before/after size, then confirm upload
 *  3. reorder (drag & drop or arrows), set main image, delete
 */
export function ImageManager({ images, onChange, alt }: { images: ProductImage[]; onChange: (imgs: ProductImage[]) => void; alt: string }) {
  const [pending, setPending] = useState<Pending[]>([]);
  const [uploading, setUploading] = useState(false);
  const [dragOver, setDragOver] = useState(false);
  const [dragIndex, setDragIndex] = useState<number | null>(null);
  const input = useRef<HTMLInputElement>(null);
  const toast = useToast();
  const room = IMAGE_LIMITS.maxFiles - images.length - pending.length;

  // release object URLs on unmount
  const pendingRef = useRef(pending);
  pendingRef.current = pending;
  useEffect(() => () => pendingRef.current.forEach((p) => URL.revokeObjectURL(p.preview)), []);

  const addFiles = async (files: FileList | File[]) => {
    const list = Array.from(files).filter((f) => f.type.startsWith('image/'));
    if (!list.length) return;
    if (list.length > room) toast.info(`მაქსიმუმ ${IMAGE_LIMITS.maxFiles} სურათი. დაემატება ${Math.max(0, room)}.`);
    const accepted = list.slice(0, Math.max(0, room));
    const items: Pending[] = accepted.map((f) => ({
      key: `${f.name}-${f.size}-${Math.random()}`,
      name: f.name,
      originalSize: f.size,
      preview: URL.createObjectURL(f),
    }));
    setPending((p) => [...p, ...items]);
    await Promise.all(
      accepted.map(async (f, i) => {
        const key = items[i].key;
        try {
          const processed = await processImage(f);
          setPending((p) => p.map((x) => (x.key === key ? { ...x, processed } : x)));
        } catch (e) {
          setPending((p) => p.map((x) => (x.key === key ? { ...x, error: errorMessage(e) } : x)));
        }
      }),
    );
  };

  const removePending = (key: string) =>
    setPending((p) => {
      const item = p.find((x) => x.key === key);
      if (item) URL.revokeObjectURL(item.preview);
      return p.filter((x) => x.key !== key);
    });

  const uploadAll = async () => {
    const ready = pending.filter((p) => p.processed);
    if (!ready.length) return;
    setUploading(true);
    try {
      const api = await getApi();
      const uploaded: ProductImage[] = [];
      for (const p of ready) uploaded.push(await api.storage.uploadProductImage(p.processed!, alt));
      onChange([...images, ...uploaded]);
      ready.forEach((p) => URL.revokeObjectURL(p.preview));
      setPending((list) => list.filter((x) => !ready.includes(x)));
      toast.success(`${uploaded.length} სურათი დაემატა`);
    } catch (e) {
      toast.error(errorMessage(e));
    } finally {
      setUploading(false);
    }
  };

  const move = (from: number, to: number) => {
    if (to < 0 || to >= images.length || from === to) return;
    const next = [...images];
    const [it] = next.splice(from, 1);
    next.splice(to, 0, it);
    onChange(next);
  };

  const onDrop = (e: DragEvent) => {
    e.preventDefault();
    setDragOver(false);
    if (e.dataTransfer.files.length) void addFiles(e.dataTransfer.files);
  };

  const processing = pending.some((p) => !p.processed && !p.error);

  return (
    <div className="space-y-4">
      {images.length > 0 && (
        <ul className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          {images.map((img, i) => (
            <li
              key={img.id}
              draggable
              onDragStart={() => setDragIndex(i)}
              onDragOver={(e) => e.preventDefault()}
              onDrop={(e) => {
                e.preventDefault();
                e.stopPropagation();
                if (dragIndex !== null) move(dragIndex, i);
                setDragIndex(null);
              }}
              onDragEnd={() => setDragIndex(null)}
              className={cn(
                'group relative overflow-hidden rounded-xl bg-slate-100 ring-2 transition',
                i === 0 ? 'ring-navy-500' : 'ring-transparent',
                dragIndex === i && 'opacity-40',
              )}
            >
              <img src={img.thumb} alt="" width={240} height={240} className="aspect-square w-full object-cover" />
              <span className="absolute left-2 top-2 inline-flex items-center gap-1 rounded-md bg-navy-950/70 px-1.5 py-0.5 text-[11px] font-semibold text-white">
                <GripVertical className="h-3 w-3" aria-hidden />
                {i === 0 ? 'მთავარი' : i + 1}
              </span>
              <div className="absolute inset-x-0 bottom-0 flex justify-between gap-1 bg-gradient-to-t from-navy-950/80 to-transparent p-1.5 pt-6">
                <div className="flex gap-1">
                  <button type="button" onClick={() => move(i, i - 1)} disabled={i === 0} className="rounded-md bg-white/90 p-1.5 text-navy-800 disabled:opacity-40" aria-label="მარცხნივ გადატანა">
                    <ArrowLeft className="h-3.5 w-3.5" />
                  </button>
                  <button type="button" onClick={() => move(i, i + 1)} disabled={i === images.length - 1} className="rounded-md bg-white/90 p-1.5 text-navy-800 disabled:opacity-40" aria-label="მარჯვნივ გადატანა">
                    <ArrowRight className="h-3.5 w-3.5" />
                  </button>
                  {i !== 0 && (
                    <button type="button" onClick={() => move(i, 0)} className="rounded-md bg-white/90 p-1.5 text-amber-600" aria-label="მთავარ სურათად დაყენება" title="მთავარ სურათად">
                      <Star className="h-3.5 w-3.5" />
                    </button>
                  )}
                </div>
                <button type="button" onClick={() => onChange(images.filter((x) => x.id !== img.id))} className="rounded-md bg-white/90 p-1.5 text-red-600" aria-label="სურათის წაშლა">
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}

      {pending.length > 0 && (
        <div className="rounded-xl border border-aqua-200 bg-aqua-50/50 p-3">
          <p className="mb-3 text-sm font-semibold text-navy-900">წინასწარი ნახვა — ატვირთვამდე</p>
          <ul className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            {pending.map((p) => (
              <li key={p.key} className="relative overflow-hidden rounded-xl bg-white ring-1 ring-slate-200">
                <img src={p.preview} alt={p.name} className="aspect-square w-full object-cover" />
                <button type="button" onClick={() => removePending(p.key)} className="absolute right-1.5 top-1.5 rounded-md bg-white/90 p-1 text-slate-600 hover:text-red-600" aria-label="ამოღება">
                  <X className="h-4 w-4" />
                </button>
                <div className="p-2 text-[11px]">
                  <p className="truncate font-medium text-slate-700">{p.name}</p>
                  {p.error ? (
                    <p className="text-red-600">{p.error}</p>
                  ) : p.processed ? (
                    <p className="text-emerald-700">
                      {formatBytes(p.originalSize)} → <b>{formatBytes(p.processed.full.size)}</b>
                    </p>
                  ) : (
                    <p className="inline-flex items-center gap-1 text-slate-500">
                      <Loader2 className="h-3 w-3 animate-spin" aria-hidden /> შეკუმშვა…
                    </p>
                  )}
                </div>
              </li>
            ))}
          </ul>
          <div className="mt-3 flex justify-end gap-2">
            <button type="button" className="btn-ghost" onClick={() => pending.forEach((p) => removePending(p.key))}>
              გაუქმება
            </button>
            <button type="button" className="btn-primary" disabled={uploading || processing || !pending.some((p) => p.processed)} onClick={uploadAll}>
              {uploading ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden /> : <Upload className="h-4 w-4" aria-hidden />}
              ატვირთვა
            </button>
          </div>
        </div>
      )}

      {room > 0 && (
        <div
          onDragOver={(e) => {
            e.preventDefault();
            if (e.dataTransfer.types.includes('Files')) setDragOver(true);
          }}
          onDragLeave={() => setDragOver(false)}
          onDrop={onDrop}
          className={cn(
            'flex flex-col items-center justify-center rounded-xl border-2 border-dashed px-4 py-8 text-center transition',
            dragOver ? 'border-navy-500 bg-aqua-50' : 'border-slate-300 bg-slate-50',
          )}
        >
          <ImagePlus className="h-8 w-8 text-slate-400" aria-hidden />
          <p className="mt-2 text-sm font-medium text-slate-700">ჩააგდეთ სურათები აქ ან</p>
          <button type="button" className="btn-ghost mt-3" onClick={() => input.current?.click()}>
            აირჩიეთ ფაილები
          </button>
          <p className="mt-2 text-xs text-slate-500">
            JPG, PNG, WebP · ავტომატურად იკუმშება WebP-ში · დარჩენილია {room} ადგილი
          </p>
          <input
            ref={input}
            type="file"
            accept="image/*"
            multiple
            hidden
            onChange={(e) => {
              if (e.target.files) void addFiles(e.target.files);
              e.target.value = '';
            }}
          />
        </div>
      )}
    </div>
  );
}
