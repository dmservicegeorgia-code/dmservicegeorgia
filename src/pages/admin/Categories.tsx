import { useEffect, useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import { ArrowDown, ArrowUp, ExternalLink, GripVertical, Loader2, Pencil, PlusCircle, Trash2 } from 'lucide-react';
import { ROUTES } from '@/config';
import { useCategories } from '@/hooks';
import type { CategoryWithCount } from '@/types';
import { cn, errorMessage, slugify } from '@/utils';
import { Skeleton } from '@/components/ui';
import { PageHeader, TextArea, TextField } from '@/components/admin/fields';
import { Modal, useConfirm, useToast } from '@/components/admin/feedback';
import { AssetUpload } from '@/components/admin/AssetUpload';
import { mutate } from '@/components/admin/mutate';

interface Draft {
  id?: string;
  name: string;
  slug: string;
  description: string;
  image: string;
}

function CategoryModal({ draft, onClose, taken }: { draft: Draft; onClose: () => void; taken: Set<string> }) {
  const [f, setF] = useState(draft);
  const [errors, setErrors] = useState<Partial<Record<keyof Draft, string>>>({});
  const [saving, setSaving] = useState(false);
  const toast = useToast();

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    const slug = slugify(f.slug || f.name);
    const errs: typeof errors = {};
    if (!f.name.trim()) errs.name = 'შეიყვანეთ დასახელება';
    if (!slug) errs.slug = 'URL ვერ შეიქმნა — შეიყვანეთ ლათინურად';
    else if (taken.has(slug) && slug !== draft.slug) errs.slug = 'ეს URL უკვე გამოყენებულია';
    setErrors(errs);
    if (Object.keys(errs).length) return;
    setSaving(true);
    try {
      const data = { name: f.name.trim(), slug, description: f.description.trim(), image: f.image };
      if (f.id) await mutate((api) => api.categories.update(f.id!, data), ['categories']);
      else await mutate((api) => api.categories.create(data), ['categories']);
      toast.success(f.id ? 'კატეგორია განახლდა' : 'კატეგორია დაემატა');
      onClose();
    } catch (err) {
      toast.error(errorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  return (
    <Modal title={f.id ? 'კატეგორიის რედაქტირება' : 'ახალი კატეგორია'} onClose={onClose}>
      <form onSubmit={submit} noValidate className="space-y-4">
        <TextField label="დასახელება" required value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} error={errors.name} autoFocus />
        <TextField
          label="URL მისამართი"
          value={f.slug}
          onChange={(e) => setF({ ...f, slug: e.target.value })}
          placeholder={slugify(f.name) || 'pumps'}
          error={errors.slug}
          hint={`/category/${slugify(f.slug || f.name) || '…'}`}
        />
        <TextArea label="მოკლე აღწერა" rows={3} value={f.description} onChange={(e) => setF({ ...f, description: e.target.value })} hint="გამოიყენება კატეგორიის გვერდზე და Google-ის აღწერაში" />
        <AssetUpload label="სურათი" value={f.image} onChange={(image) => setF({ ...f, image })} folder="categories" aspect="aspect-[4/3] max-w-[220px]" />
        <div className="flex justify-end gap-2 pt-2">
          <button type="button" className="btn-ghost" onClick={onClose}>გაუქმება</button>
          <button type="submit" className="btn-primary" disabled={saving}>
            {saving && <Loader2 className="h-4 w-4 animate-spin" aria-hidden />}
            შენახვა
          </button>
        </div>
      </form>
    </Modal>
  );
}

export default function Categories() {
  const { data, loading } = useCategories();
  const [list, setList] = useState<CategoryWithCount[]>([]);
  const [draft, setDraft] = useState<Draft | null>(null);
  const [dragId, setDragId] = useState<string | null>(null);
  const [savingOrder, setSavingOrder] = useState(false);
  const toast = useToast();
  const confirm = useConfirm();

  useEffect(() => {
    if (data) setList(data);
  }, [data]);

  const persistOrder = async (next: CategoryWithCount[]) => {
    setList(next);
    setSavingOrder(true);
    try {
      await mutate((api) => api.categories.reorder(next.map((c) => c.id)), ['categories']);
      toast.success('თანმიმდევრობა შენახულია');
    } catch (e) {
      toast.error(errorMessage(e));
      if (data) setList(data);
    } finally {
      setSavingOrder(false);
    }
  };

  const move = (from: number, to: number) => {
    if (to < 0 || to >= list.length || from === to) return;
    const next = [...list];
    const [it] = next.splice(from, 1);
    next.splice(to, 0, it);
    void persistOrder(next);
  };

  const remove = async (c: CategoryWithCount) => {
    const yes = await confirm({ title: 'კატეგორიის წაშლა', text: `ნამდვილად გსურთ „${c.name}“-ის წაშლა?`, confirmText: 'წაშლა', danger: true });
    if (!yes) return;
    try {
      await mutate((api) => api.categories.remove(c.id), ['categories']);
      toast.success('კატეგორია წაიშალა');
    } catch (e) {
      toast.error(errorMessage(e));
    }
  };

  return (
    <div>
      <PageHeader
        title="კატეგორიები"
        description="გადაათრიეთ ან გამოიყენეთ ისრები საიტზე გამოჩენის თანმიმდევრობის შესაცვლელად"
        actions={
          <button type="button" className="btn-primary" onClick={() => setDraft({ name: '', slug: '', description: '', image: '' })}>
            <PlusCircle className="h-4 w-4" aria-hidden /> დამატება
          </button>
        }
      />
      <div className={cn('card divide-y divide-slate-100 overflow-hidden', savingOrder && 'opacity-70')}>
        {loading && !data
          ? Array.from({ length: 6 }, (_, i) => (
              <div key={i} className="p-4">
                <Skeleton className="h-12 w-full" />
              </div>
            ))
          : list.map((c, i) => (
              <div
                key={c.id}
                draggable
                onDragStart={() => setDragId(c.id)}
                onDragOver={(e) => e.preventDefault()}
                onDrop={() => {
                  const from = list.findIndex((x) => x.id === dragId);
                  if (from >= 0) move(from, i);
                  setDragId(null);
                }}
                onDragEnd={() => setDragId(null)}
                className={cn('flex items-center gap-3 p-3 transition sm:gap-4 sm:p-4', dragId === c.id && 'bg-aqua-50 opacity-60')}
              >
                <GripVertical className="hidden h-5 w-5 shrink-0 cursor-grab text-slate-300 sm:block" aria-hidden />
                <span className="w-6 text-center text-sm font-bold text-slate-400">{i + 1}</span>
                {c.image ? (
                  <img src={c.image} alt="" width={56} height={56} className="h-14 w-14 shrink-0 rounded-xl bg-slate-100 object-cover" />
                ) : (
                  <span className="h-14 w-14 shrink-0 rounded-xl bg-slate-100" />
                )}
                <div className="min-w-0 flex-1">
                  <p className="font-semibold text-navy-900">{c.name}</p>
                  <p className="truncate text-xs text-slate-500">
                    /category/{c.slug} · {c.productCount} პროდუქტი
                  </p>
                </div>
                <div className="flex items-center gap-0.5">
                  <button type="button" onClick={() => move(i, i - 1)} disabled={i === 0} className="rounded-lg p-2 text-slate-500 hover:bg-slate-100 disabled:opacity-30" aria-label="ზემოთ">
                    <ArrowUp className="h-4 w-4" />
                  </button>
                  <button type="button" onClick={() => move(i, i + 1)} disabled={i === list.length - 1} className="rounded-lg p-2 text-slate-500 hover:bg-slate-100 disabled:opacity-30" aria-label="ქვემოთ">
                    <ArrowDown className="h-4 w-4" />
                  </button>
                  <Link to={ROUTES.category(c.slug)} target="_blank" className="hidden rounded-lg p-2 text-slate-500 hover:bg-slate-100 sm:block" aria-label="საიტზე ნახვა">
                    <ExternalLink className="h-4 w-4" />
                  </Link>
                  <button type="button" onClick={() => setDraft({ id: c.id, name: c.name, slug: c.slug, description: c.description, image: c.image })} className="rounded-lg p-2 text-slate-500 hover:bg-slate-100" aria-label="რედაქტირება">
                    <Pencil className="h-4 w-4" />
                  </button>
                  <button type="button" onClick={() => remove(c)} className="rounded-lg p-2 text-slate-500 hover:bg-red-50 hover:text-red-600" aria-label="წაშლა">
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            ))}
      </div>
      {draft && <CategoryModal draft={draft} onClose={() => setDraft(null)} taken={new Set(list.map((c) => c.slug))} />}
    </div>
  );
}
