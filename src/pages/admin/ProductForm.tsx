import { useEffect, useMemo, useState, type FormEvent } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, Copy, Eye, ExternalLink, Loader2, Save, Star, Trash2 } from 'lucide-react';
import { AVAILABILITY_LABELS, ROUTES } from '@/config';
import { useCategories, useQuery } from '@/hooks';
import { getApi } from '@/services';
import type { Availability, Product, ProductInput } from '@/types';
import { errorMessage, slugify } from '@/utils';
import { Skeleton } from '@/components/ui';
import { PageHeader, Panel, SelectField, TextArea, TextField, Toggle } from '@/components/admin/fields';
import { ImageManager } from '@/components/admin/ImageManager';
import { SpecEditor } from '@/components/admin/SpecEditor';
import { useConfirm, useToast } from '@/components/admin/feedback';
import { mutate } from '@/components/admin/mutate';

const EMPTY: ProductInput = {
  slug: '',
  name: '',
  model: '',
  brand: '',
  categoryId: '',
  description: '',
  images: [],
  specs: [],
  availability: 'in_stock',
  price: null,
  featured: false,
  published: true,
};

type Errors = Partial<Record<'name' | 'model' | 'brand' | 'categoryId' | 'price' | 'slug' | 'description', string>> & {
  specs?: Record<string, string>;
};

function toInput(p: Product): ProductInput {
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const { id, createdAt, updatedAt, ...rest } = p;
  return rest;
}

function validate(f: ProductInput, priceText: string): Errors {
  const e: Errors = {};
  if (!f.name.trim()) e.name = 'შეიყვანეთ პროდუქტის დასახელება';
  else if (f.name.trim().length < 3) e.name = 'დასახელება ძალიან მოკლეა';
  else if (f.name.length > 200) e.name = 'მაქსიმუმ 200 სიმბოლო';
  if (!f.model.trim()) e.model = 'შეიყვანეთ მოდელი';
  else if (f.model.length > 100) e.model = 'მაქსიმუმ 100 სიმბოლო';
  if (!f.brand.trim()) e.brand = 'შეიყვანეთ ბრენდი ან მწარმოებელი';
  else if (f.brand.length > 100) e.brand = 'მაქსიმუმ 100 სიმბოლო';
  if (f.description.length > 5000) e.description = `აღწერა ძალიან გრძელია (${f.description.length}/5000)`;
  if (!f.categoryId) e.categoryId = 'აირჩიეთ კატეგორია';
  if (priceText.trim() && (Number.isNaN(Number(priceText.replace(',', '.'))) || Number(priceText.replace(',', '.')) < 0))
    e.price = 'ფასი უნდა იყოს დადებითი რიცხვი';
  if (f.slug && slugify(f.slug) !== f.slug) e.slug = 'მხოლოდ ლათინური ასოები, ციფრები და ტირე';
  const specErr: Record<string, string> = {};
  f.specs.forEach((s) => {
    if (!s.name.trim() || !s.value.trim()) specErr[s.id] = 'შეავსეთ დასახელება და მნიშვნელობა';
  });
  if (Object.keys(specErr).length) e.specs = specErr;
  return e;
}

export default function ProductForm() {
  const { id } = useParams();
  const isNew = !id;
  const navigate = useNavigate();
  const toast = useToast();
  const confirm = useConfirm();
  const { data: categories } = useCategories();
  const { data: existing, loading, error } = useQuery<Product | null>(id ? `admin:product:${id}` : null, (api) => api.products.getById(id!));

  const [form, setForm] = useState<ProductInput>(EMPTY);
  const [priceText, setPriceText] = useState('');
  const [initial, setInitial] = useState('');
  const [errors, setErrors] = useState<Errors>({});
  const [saving, setSaving] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  useEffect(() => {
    if (isNew) {
      setForm(EMPTY);
      setPriceText('');
      setInitial(JSON.stringify(EMPTY));
    } else if (existing) {
      const inp = toInput(existing);
      setForm(inp);
      setPriceText(existing.price === null ? '' : String(existing.price));
      setInitial(JSON.stringify(inp));
    }
    setErrors({});
    setSubmitted(false);
  }, [existing, isNew]);

  const dirty = useMemo(() => initial !== '' && JSON.stringify(form) !== initial, [form, initial]);

  useEffect(() => {
    if (!dirty) return;
    const h = (e: BeforeUnloadEvent) => {
      e.preventDefault();
      e.returnValue = '';
    };
    window.addEventListener('beforeunload', h);
    return () => window.removeEventListener('beforeunload', h);
  }, [dirty]);

  const set = <K extends keyof ProductInput>(k: K, v: ProductInput[K]) => {
    setForm((f) => {
      const next = { ...f, [k]: v };
      if (submitted) setErrors(validate(next, priceText));
      return next;
    });
  };

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setSubmitted(true);
    const priceNum = priceText.trim() ? Number(priceText.replace(',', '.')) : null;
    const data: ProductInput = {
      ...form,
      name: form.name.trim(),
      model: form.model.trim(),
      brand: form.brand.trim(),
      description: form.description.trim(),
      price: priceNum,
      images: form.images.map((i) => ({ ...i, alt: i.alt || `${form.name} ${form.model}`.trim() })),
    };
    const errs = validate(data, priceText);
    setErrors(errs);
    if (Object.keys(errs).length) {
      toast.error('გთხოვთ შეასწოროთ მონიშნული ველები');
      document.querySelector('[aria-invalid="true"], .border-red-400')?.scrollIntoView({ behavior: 'smooth', block: 'center' });
      return;
    }
    setSaving(true);
    try {
      if (data.slug) {
        const api = await getApi();
        if (await api.products.slugExists(data.slug, id)) {
          setErrors({ slug: 'ეს URL უკვე გამოყენებულია' });
          toast.error('URL უკვე დაკავებულია');
          return;
        }
      }
      if (isNew) {
        const created = await mutate((api) => api.products.create(data), ['products']);
        setInitial(JSON.stringify(data));
        toast.success('პროდუქტი წარმატებით დაემატა');
        navigate(`/admin/products/${created.id}`, { replace: true });
      } else {
        const updated = await mutate((api) => api.products.update(id, data), ['products']);
        const inp = toInput(updated);
        setForm(inp);
        setInitial(JSON.stringify(inp));
        toast.success('ცვლილებები შენახულია');
      }
    } catch (err) {
      toast.error(errorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  const remove = async () => {
    if (!id) return;
    const yes = await confirm({ title: 'პროდუქტის წაშლა', text: `„${form.name}“ სამუდამოდ წაიშლება.`, confirmText: 'წაშლა', danger: true });
    if (!yes) return;
    try {
      await mutate((api) => api.products.remove(id), ['products']);
      setInitial(JSON.stringify(form));
      toast.success('პროდუქტი წაიშალა');
      navigate('/admin/products');
    } catch (err) {
      toast.error(errorMessage(err));
    }
  };

  const duplicate = async () => {
    if (!id) return;
    if (dirty && !(await confirm({ title: 'შეუნახავი ცვლილებები', text: 'დუბლირდება ბოლოს შენახული ვერსია. გავაგრძელოთ?' }))) return;
    try {
      const copy = await mutate((api) => api.products.duplicate(id), ['products']);
      toast.success('ასლი შეიქმნა');
      navigate(`/admin/products/${copy.id}`);
    } catch (err) {
      toast.error(errorMessage(err));
    }
  };

  const back = async () => {
    if (dirty && !(await confirm({ title: 'შეუნახავი ცვლილებები', text: 'ცვლილებები დაიკარგება. გსურთ გასვლა?', confirmText: 'გასვლა', danger: true }))) return;
    navigate('/admin/products');
  };

  if (!isNew && loading && !existing) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-10 w-72" />
        <Skeleton className="h-64 w-full rounded-2xl" />
        <Skeleton className="h-64 w-full rounded-2xl" />
      </div>
    );
  }
  if (!isNew && (error || existing === null)) {
    return (
      <div className="card p-8 text-center">
        <p className="font-semibold text-navy-900">პროდუქტი ვერ მოიძებნა</p>
        <Link to="/admin/products" className="btn-primary mt-4">სიაში დაბრუნება</Link>
      </div>
    );
  }

  const autoSlug = slugify(`${form.brand} ${form.model}`);

  return (
    <form onSubmit={submit} noValidate>
      <button type="button" onClick={back} className="mb-3 inline-flex items-center gap-1.5 text-sm font-medium text-slate-500 hover:text-navy-800">
        <ArrowLeft className="h-4 w-4" aria-hidden /> პროდუქტები
      </button>
      <PageHeader
        title={isNew ? 'ახალი პროდუქტი' : form.name || 'რედაქტირება'}
        description={isNew ? 'შეავსეთ ინფორმაცია და დააჭირეთ „შენახვა“' : `მოდელი: ${form.model}`}
        actions={
          !isNew && (
            <>
              {existing?.published && (
                <a href={ROUTES.product(existing.slug)} target="_blank" rel="noopener noreferrer" className="btn-ghost">
                  <ExternalLink className="h-4 w-4" aria-hidden /> საიტზე
                </a>
              )}
              <button type="button" onClick={duplicate} className="btn-ghost">
                <Copy className="h-4 w-4" aria-hidden /> დუბლირება
              </button>
              <button type="button" onClick={remove} className="btn-ghost text-red-600">
                <Trash2 className="h-4 w-4" aria-hidden /> წაშლა
              </button>
            </>
          )
        }
      />

      <div className="grid gap-6 xl:grid-cols-[1fr_340px]">
        <div className="space-y-6">
          <Panel title="ძირითადი ინფორმაცია">
            <div className="grid gap-4 sm:grid-cols-2">
              <TextField
                label="დასახელება"
                required
                className="sm:col-span-2"
                value={form.name}
                onChange={(e) => set('name', e.target.value)}
                error={errors.name}
                placeholder="მაგ. ვერტიკალური მრავალსაფეხურიანი ტუმბო Grundfos"
                maxLength={140}
              />
              <TextField label="მოდელი" required value={form.model} onChange={(e) => set('model', e.target.value)} error={errors.model} placeholder="მაგ. CR 5-10" />
              <TextField
                label="ბრენდი / მწარმოებელი"
                required
                value={form.brand}
                onChange={(e) => set('brand', e.target.value)}
                error={errors.brand}
                placeholder="მაგ. Grundfos"
                list="brand-list"
              />
              <datalist id="brand-list">
                {['Pedrollo', 'Grundfos', 'DAB', 'Wilo', 'Calpeda', 'Leo', 'Franklin Electric', 'SKF', 'FAG', 'NSK', 'Italtecnica'].map((b) => (
                  <option key={b} value={b} />
                ))}
              </datalist>
              <SelectField label="კატეგორია" required value={form.categoryId} onChange={(e) => set('categoryId', e.target.value)} error={errors.categoryId}>
                <option value="">— აირჩიეთ —</option>
                {categories?.map((c) => (
                  <option key={c.id} value={c.id}>{c.name}</option>
                ))}
              </SelectField>
              <TextField
                label="URL მისამართი"
                value={form.slug}
                onChange={(e) => set('slug', e.target.value.toLowerCase())}
                onBlur={(e) => e.target.value && set('slug', slugify(e.target.value))}
                error={errors.slug}
                placeholder={autoSlug || 'ავტომატურად'}
                hint={<>ცარიელი დატოვებისას შეიქმნება ავტომატურად: /products/{form.slug || autoSlug || '…'}</>}
              />
              <TextArea
                label="აღწერა"
                className="sm:col-span-2"
                rows={6}
                value={form.description}
                onChange={(e) => set('description', e.target.value)}
                placeholder="პროდუქტის დანიშნულება, უპირატესობები, გამოყენების სფერო…"
                maxLength={5000}
                error={errors.description}
                hint={`${form.description.length}/5000 სიმბოლო · Google-ში ჩანს პირველი ~160 სიმბოლო`}
              />
            </div>
          </Panel>

          <Panel title="სურათები" description="პირველი სურათი არის მთავარი. გადაათრიეთ ან გამოიყენეთ ისრები თანმიმდევრობის შესაცვლელად.">
            <ImageManager images={form.images} onChange={(imgs) => set('images', imgs)} alt={`${form.name} ${form.model}`.trim()} />
          </Panel>

          <Panel title="ტექნიკური მახასიათებლები" description="დაამატეთ ნებისმიერი პარამეტრი — სახელი, მნიშვნელობა და ერთეული.">
            <SpecEditor specs={form.specs} onChange={(s) => set('specs', s)} errors={errors.specs} />
          </Panel>
        </div>

        <div className="space-y-6">
          <div className="space-y-6 xl:sticky xl:top-6">
            <Panel title="სტატუსი და ფასი">
              <div className="space-y-4">
                <SelectField label="მარაგის სტატუსი" value={form.availability} onChange={(e) => set('availability', e.target.value as Availability)}>
                  {(Object.keys(AVAILABILITY_LABELS) as Availability[]).map((a) => (
                    <option key={a} value={a}>{AVAILABILITY_LABELS[a]}</option>
                  ))}
                </SelectField>
                <TextField
                  label="ფასი (₾)"
                  inputMode="decimal"
                  value={priceText}
                  onChange={(e) => {
                    setPriceText(e.target.value);
                    if (submitted) setErrors(validate(form, e.target.value));
                  }}
                  error={errors.price}
                  placeholder="ცარიელი = „ფასი მოთხოვნით“"
                />
                <div className="space-y-2.5 border-t border-slate-100 pt-4">
                  <Toggle icon={<Eye />} checked={form.published} onChange={(v) => set('published', v)} label="საიტზე გამოქვეყნება" description="გამორთვისას პროდუქტი დაიმალება" />
                  <Toggle icon={<Star />} checked={form.featured} onChange={(v) => set('featured', v)} label="რჩეული პროდუქტი" description="გამოჩნდება მთავარ გვერდზე" />
                </div>
              </div>
            </Panel>

            <div className="card flex flex-col gap-2 p-4">
              <button type="submit" disabled={saving} className="btn-primary h-12 text-base">
                {saving ? <Loader2 className="h-5 w-5 animate-spin" aria-hidden /> : <Save className="h-5 w-5" aria-hidden />}
                {isNew ? 'პროდუქტის დამატება' : 'შენახვა'}
              </button>
              <p className="text-center text-xs text-slate-500">{dirty ? 'გაქვთ შეუნახავი ცვლილებები' : 'ყველა ცვლილება შენახულია'}</p>
            </div>
          </div>
        </div>
      </div>

      {/* Mobile sticky save */}
      {dirty && (
        <div className="fixed inset-x-0 bottom-0 z-30 border-t border-slate-200 bg-white/95 p-3 backdrop-blur xl:hidden">
          <button type="submit" disabled={saving} className="btn-primary h-12 w-full text-base">
            {saving ? <Loader2 className="h-5 w-5 animate-spin" aria-hidden /> : <Save className="h-5 w-5" aria-hidden />}
            შენახვა
          </button>
        </div>
      )}
    </form>
  );
}
