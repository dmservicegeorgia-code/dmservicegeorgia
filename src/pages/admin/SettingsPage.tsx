import { useEffect, useMemo, useState, type FormEvent } from 'react';
import { HardDrive, Loader2, RotateCcw, Save, Sparkles } from 'lucide-react';
import { DATA_SOURCE } from '@/config';
import { useQuery } from '@/hooks';
import { getApi, invalidate, type StorageUsage } from '@/services';
import type { SiteSettings } from '@/types';
import { cn, errorMessage, whatsappHref } from '@/utils';
import { formatBytes } from '@/utils/image';
import { Skeleton } from '@/components/ui';
import { PageHeader, Panel, TextArea, TextField } from '@/components/admin/fields';
import { useConfirm, useToast } from '@/components/admin/feedback';
import { AssetUpload } from '@/components/admin/AssetUpload';
import { mutate } from '@/components/admin/mutate';

type Tab = 'contact' | 'service' | 'branding';
const TABS: { id: Tab; label: string }[] = [
  { id: 'contact', label: 'კონტაქტები' },
  { id: 'service', label: 'სერვისი და შეკეთება' },
  { id: 'branding', label: 'ლოგო' },
];

function validate(s: SiteSettings): Record<string, string> {
  const e: Record<string, string> = {};
  if (!s.companyName.trim()) e.companyName = 'შეიყვანეთ კომპანიის სახელი';
  if (s.phone.replace(/\D/g, '').length < 9) e.phone = 'ტელეფონის ნომერი არასწორია';
  if (s.phone2?.trim() && s.phone2.replace(/\D/g, '').length < 9) e.phone2 = 'ტელეფონის ნომერი არასწორია';
  const wa = s.whatsapp.replace(/\D/g, '');
  if (wa.length < 11 || wa.length > 15) e.whatsapp = 'მიუთითეთ საერთაშორისო ფორმატით, მაგ. 995555123456';
  if (s.email && !/^\S+@\S+\.\S+$/.test(s.email)) e.email = 'ელ. ფოსტა არასწორია';
  if (!s.service.title.trim()) e.serviceTitle = 'შეიყვანეთ სათაური';
  return e;
}

/** Supabase Storage usage vs the free-plan quota, plus a one-click orphan cleanup. */
function StoragePanel() {
  const [usage, setUsage] = useState<StorageUsage | null>(null);
  const [busy, setBusy] = useState(false);
  const toast = useToast();
  const refresh = () => getApi().then((api) => api.storage.usage()).then(setUsage).catch(() => setUsage(null));
  useEffect(() => {
    refresh();
  }, []);

  const clean = async () => {
    setBusy(true);
    try {
      const api = await getApi();
      const r = await api.storage.cleanup();
      toast.success(r.removed ? `წაიშალა ${r.removed} ფაილი (${formatBytes(r.freedBytes)})` : 'ზედმეტი ფაილი არ მოიძებნა');
      await refresh();
    } catch (err) {
      toast.error(errorMessage(err));
    } finally {
      setBusy(false);
    }
  };

  const pct = usage ? Math.min(100, (usage.bytes / usage.quota) * 100) : 0;
  return (
    <div className="mt-10 rounded-2xl bg-white p-5 shadow-card ring-1 ring-slate-900/5">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-start gap-3">
          <HardDrive className="mt-0.5 h-5 w-5 text-navy-700" aria-hidden />
          <div>
            <p className="font-semibold text-navy-900">ფოტოების საცავი</p>
            <p className="text-sm text-slate-500">
              {usage ? `${formatBytes(usage.bytes)} / ${formatBytes(usage.quota)} · ${usage.files} ფაილი` : 'იტვირთება…'}
            </p>
          </div>
        </div>
        <button type="button" className="btn-ghost" onClick={clean} disabled={busy}>
          {busy ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden /> : <Sparkles className="h-4 w-4" aria-hidden />}
          გამოუყენებელი ფოტოების წაშლა
        </button>
      </div>
      <div className="mt-4 h-2 overflow-hidden rounded-full bg-slate-100" role="progressbar" aria-valuenow={Math.round(pct)} aria-valuemin={0} aria-valuemax={100}>
        <div className={cn('h-full rounded-full', pct > 85 ? 'bg-red-500' : pct > 60 ? 'bg-amber-500' : 'bg-aqua-500')} style={{ width: `${pct}%` }} />
      </div>
      <p className="mt-2 text-xs text-slate-500">ფოტოები ავტომატურად იკუმშება ≤200 KB-მდე. წაშლილი და შეცვლილი ფოტოები საცავიდან ავტომატურად იშლება.</p>
    </div>
  );
}

export default function SettingsPage() {
  const { data, loading } = useQuery<SiteSettings>('settings', (api) => api.settings.get());
  const [s, setS] = useState<SiteSettings | null>(null);
  const [initial, setInitial] = useState('');
  const [tab, setTab] = useState<Tab>('contact');
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [saving, setSaving] = useState(false);
  const toast = useToast();
  const confirm = useConfirm();

  useEffect(() => {
    if (data && !s) {
      setS(data);
      setInitial(JSON.stringify(data));
    }
  }, [data, s]);

  const dirty = useMemo(() => !!s && JSON.stringify(s) !== initial, [s, initial]);

  if (!s) {
    return loading ? <Skeleton className="h-96 w-full rounded-2xl" /> : null;
  }

  const set = <K extends keyof SiteSettings>(k: K, v: SiteSettings[K]) => setS({ ...s, [k]: v });
  const setService = (patch: Partial<SiteSettings['service']>) => setS({ ...s, service: { ...s.service, ...patch } });

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    const errs = validate(s);
    setErrors(errs);
    if (Object.keys(errs).length) {
      if (errs.serviceTitle) setTab('service');
      else setTab('contact');
      toast.error('გთხოვთ შეასწოროთ მონიშნული ველები');
      return;
    }
    setSaving(true);
    try {
      const clean: SiteSettings = {
        ...s,
        whatsapp: s.whatsapp.replace(/\D/g, ''),
        service: { ...s.service, items: s.service.items.map((i) => i.trim()).filter(Boolean) },
      };
      const saved = await mutate((api) => api.settings.update(clean), ['settings']);
      setS(saved);
      setInitial(JSON.stringify(saved));
      toast.success('პარამეტრები შენახულია — საიტზე უკვე განახლდა');
    } catch (err) {
      toast.error(errorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  const resetDemo = async () => {
    const yes = await confirm({
      title: 'დემო მონაცემების აღდგენა',
      text: 'ყველა ცვლილება (პროდუქტები, კატეგორიები, პარამეტრები) წაიშლება და აღდგება საწყისი მონაცემები.',
      confirmText: 'აღდგენა',
      danger: true,
    });
    if (!yes) return;
    const m = await import('@/services/mock');
    m.resetMockDb();
    invalidate();
    toast.success('დემო მონაცემები აღდგა');
    setTimeout(() => window.location.reload(), 600);
  };

  return (
    <form onSubmit={submit} noValidate>
      <PageHeader
        title="პარამეტრები"
        description="კომპანიის კონტაქტები, სერვისის გვერდი და ლოგო"
        actions={
          <button type="submit" className="btn-primary" disabled={saving || !dirty}>
            {saving ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden /> : <Save className="h-4 w-4" aria-hidden />}
            შენახვა
          </button>
        }
      />

      <div role="tablist" className="mb-6 inline-flex rounded-xl bg-white p-1 shadow-card ring-1 ring-slate-900/5">
        {TABS.map((t) => (
          <button
            key={t.id}
            type="button"
            role="tab"
            aria-selected={tab === t.id}
            onClick={() => setTab(t.id)}
            className={cn('rounded-lg px-4 py-2 text-sm font-semibold transition', tab === t.id ? 'bg-navy-900 text-white' : 'text-slate-600 hover:text-navy-900')}
          >
            {t.label}
          </button>
        ))}
      </div>

      {tab === 'contact' && (
        <div className="grid gap-6 lg:grid-cols-2">
          <Panel title="კომპანია">
            <div className="space-y-4">
              <TextField label="კომპანიის სახელი" required value={s.companyName} onChange={(e) => set('companyName', e.target.value)} error={errors.companyName} />
              <TextField label="სლოგანი" value={s.companyTagline} onChange={(e) => set('companyTagline', e.target.value)} />
              <TextField label="მისამართი" value={s.address} onChange={(e) => set('address', e.target.value)} />
              <TextField label="სამუშაო საათები" value={s.workingHours} onChange={(e) => set('workingHours', e.target.value)} />
            </div>
          </Panel>
          <Panel title="საკონტაქტო არხები" description="გამოიყენება საიტის ყველა ღილაკში (დარეკვა, WhatsApp)">
            <div className="space-y-4">
              <TextField label="ტელეფონი" required type="tel" value={s.phone} onChange={(e) => set('phone', e.target.value)} error={errors.phone} placeholder="+995 555 12 34 56" />
              <TextField label="მეორე ტელეფონი" type="tel" value={s.phone2 ?? ''} onChange={(e) => set('phone2', e.target.value)} error={errors.phone2} placeholder="არასავალდებულო" />
              <TextField
                label="WhatsApp ნომერი"
                required
                type="tel"
                value={s.whatsapp}
                onChange={(e) => set('whatsapp', e.target.value)}
                error={errors.whatsapp}
                placeholder="995555123456"
                hint={
                  <>
                    ქვეყნის კოდით, „+“-ის გარეშე.{' '}
                    <a href={whatsappHref(s.whatsapp, 'ტესტი')} target="_blank" rel="noopener noreferrer" className="font-semibold text-navy-600 underline">
                      შეამოწმეთ ბმული
                    </a>
                  </>
                }
              />
              <TextField label="ელ. ფოსტა" type="email" value={s.email} onChange={(e) => set('email', e.target.value)} error={errors.email} />
              <TextField label="Google Maps ბმული" type="url" value={s.mapUrl} onChange={(e) => set('mapUrl', e.target.value)} />
              <TextField label="Facebook ბმული" type="url" value={s.facebookUrl} onChange={(e) => set('facebookUrl', e.target.value)} />
            </div>
          </Panel>
        </div>
      )}

      {tab === 'service' && (
        <Panel title="სერვისი და შეკეთება" description="ეს ტექსტი ჩანს საიტის „სერვისი და შეკეთება“ გვერდზე">
          <div className="space-y-4">
            <TextField label="სათაური" required value={s.service.title} onChange={(e) => setService({ title: e.target.value })} error={errors.serviceTitle} />
            <TextArea label="ტექსტი" rows={4} value={s.service.text} onChange={(e) => setService({ text: e.target.value })} />
            <TextArea
              label="სერვისების სია"
              rows={8}
              hint="თითო სერვისი — თითო ხაზზე"
              value={s.service.items.join('\n')}
              onChange={(e) => setService({ items: e.target.value.split('\n') })}
            />
          </div>
        </Panel>
      )}

      {tab === 'branding' && (
        <Panel title="ლოგო" description="თუ ლოგო არ არის ატვირთული, გამოიყენება DM ნიშანი + კომპანიის სახელი">
          <AssetUpload label="ლოგო (ჰორიზონტალური, გამჭვირვალე ფონით)" value={s.logoUrl} onChange={(v) => set('logoUrl', v)} folder="branding" aspect="aspect-[4/1]" />
        </Panel>
      )}

      {DATA_SOURCE === 'supabase' && <StoragePanel />}

      {DATA_SOURCE === 'mock' && (
        <div className="mt-10 flex flex-col items-start justify-between gap-3 rounded-2xl border border-dashed border-slate-300 p-5 sm:flex-row sm:items-center">
          <div>
            <p className="font-semibold text-navy-900">დემო მონაცემები</p>
            <p className="text-sm text-slate-500">პროტოტიპში მონაცემები ინახება ბრაუზერში (localStorage). შეგიძლიათ აღადგინოთ საწყისი მდგომარეობა.</p>
          </div>
          <button type="button" className="btn-ghost text-red-600" onClick={resetDemo}>
            <RotateCcw className="h-4 w-4" aria-hidden /> აღდგენა
          </button>
        </div>
      )}

      {dirty && (
        <div className="fixed inset-x-0 bottom-0 z-30 border-t border-slate-200 bg-white/95 p-3 backdrop-blur lg:left-64">
          <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 px-1 sm:px-4">
            <p className="text-sm font-medium text-slate-600">გაქვთ შეუნახავი ცვლილებები</p>
            <button type="submit" className="btn-primary" disabled={saving}>
              {saving ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden /> : <Save className="h-4 w-4" aria-hidden />}
              შენახვა
            </button>
          </div>
        </div>
      )}
    </form>
  );
}
