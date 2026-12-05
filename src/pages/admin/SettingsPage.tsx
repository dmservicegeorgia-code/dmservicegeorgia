import { useEffect, useMemo, useState, type FormEvent } from 'react';
import { Loader2, Plus, RotateCcw, Save, Trash2 } from 'lucide-react';
import { DATA_SOURCE } from '@/config';
import { useQuery } from '@/hooks';
import { invalidate } from '@/services';
import type { SiteSettings } from '@/types';
import { cn, errorMessage, whatsappHref } from '@/utils';
import { Skeleton } from '@/components/ui';
import { ICON_LABELS, ICONS } from '@/components/ui/Icon';
import { PageHeader, Panel, SelectField, TextArea, TextField } from '@/components/admin/fields';
import { useConfirm, useToast } from '@/components/admin/feedback';
import { AssetUpload } from '@/components/admin/AssetUpload';
import { mutate } from '@/components/admin/mutate';

type Tab = 'contact' | 'home' | 'branding';
const TABS: { id: Tab; label: string }[] = [
  { id: 'contact', label: 'კონტაქტები' },
  { id: 'home', label: 'მთავარი გვერდი' },
  { id: 'branding', label: 'ლოგო და ბანერი' },
];

function validate(s: SiteSettings): Record<string, string> {
  const e: Record<string, string> = {};
  if (!s.companyName.trim()) e.companyName = 'შეიყვანეთ კომპანიის სახელი';
  if (s.phone.replace(/\D/g, '').length < 9) e.phone = 'ტელეფონის ნომერი არასწორია';
  const wa = s.whatsapp.replace(/\D/g, '');
  if (wa.length < 11 || wa.length > 15) e.whatsapp = 'მიუთითეთ საერთაშორისო ფორმატით, მაგ. 995555123456';
  if (s.email && !/^\S+@\S+\.\S+$/.test(s.email)) e.email = 'ელ. ფოსტა არასწორია';
  if (!s.hero.title.trim()) e.heroTitle = 'შეიყვანეთ სათაური';
  return e;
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
  const setHero = (k: keyof SiteSettings['hero'], v: string) => setS({ ...s, hero: { ...s.hero, [k]: v } });
  const setAbout = (k: 'title' | 'text', v: string) => setS({ ...s, about: { ...s.about, [k]: v } });

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    const errs = validate(s);
    setErrors(errs);
    if (Object.keys(errs).length) {
      if (errs.heroTitle) setTab('home');
      else setTab('contact');
      toast.error('გთხოვთ შეასწოროთ მონიშნული ველები');
      return;
    }
    setSaving(true);
    try {
      const saved = await mutate((api) => api.settings.update({ ...s, whatsapp: s.whatsapp.replace(/\D/g, '') }), ['settings']);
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
        description="კომპანიის კონტაქტები, მთავარი გვერდის შინაარსი და ბრენდინგი"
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
                    <a href={whatsappHref(s.whatsapp, 'ტესტი')} target="_blank" rel="noopener noreferrer" className="font-semibold text-aqua-700 underline">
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

      {tab === 'home' && (
        <div className="space-y-6">
          <Panel title="მთავარი ბანერი (Hero)">
            <div className="grid gap-4 sm:grid-cols-2">
              <TextField label="ზედა წარწერა" value={s.hero.eyebrow} onChange={(e) => setHero('eyebrow', e.target.value)} />
              <TextField label="ღილაკის ტექსტი" value={s.hero.ctaText} onChange={(e) => setHero('ctaText', e.target.value)} />
              <TextField label="სათაური" required className="sm:col-span-2" value={s.hero.title} onChange={(e) => setHero('title', e.target.value)} error={errors.heroTitle} />
              <TextArea label="ქვესათაური" className="sm:col-span-2" rows={3} value={s.hero.subtitle} onChange={(e) => setHero('subtitle', e.target.value)} />
            </div>
          </Panel>

          <Panel title="ჩვენ შესახებ">
            <div className="space-y-4">
              <TextField label="სათაური" value={s.about.title} onChange={(e) => setAbout('title', e.target.value)} />
              <TextArea label="ტექსტი" rows={5} value={s.about.text} onChange={(e) => setAbout('text', e.target.value)} />
              <div>
                <p className="label">სტატისტიკა (4 ბლოკი)</p>
                <div className="grid gap-3 sm:grid-cols-2">
                  {s.about.stats.map((st, i) => (
                    <div key={i} className="grid grid-cols-[110px_1fr] gap-2">
                      <input
                        className="input font-bold"
                        value={st.value}
                        aria-label={`სტატისტიკა ${i + 1} — მნიშვნელობა`}
                        onChange={(e) => setS({ ...s, about: { ...s.about, stats: s.about.stats.map((x, j) => (j === i ? { ...x, value: e.target.value } : x)) } })}
                      />
                      <input
                        className="input"
                        value={st.label}
                        aria-label={`სტატისტიკა ${i + 1} — აღწერა`}
                        onChange={(e) => setS({ ...s, about: { ...s.about, stats: s.about.stats.map((x, j) => (j === i ? { ...x, label: e.target.value } : x)) } })}
                      />
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </Panel>

          <Panel
            title="უპირატესობები"
            actions={
              s.advantages.length < 8 && (
                <button type="button" className="btn-ghost py-2" onClick={() => set('advantages', [...s.advantages, { icon: 'BadgeCheck', title: '', text: '' }])}>
                  <Plus className="h-4 w-4" aria-hidden /> დამატება
                </button>
              )
            }
          >
            <ul className="space-y-3">
              {s.advantages.map((a, i) => {
                const upd = (patch: Partial<typeof a>) => set('advantages', s.advantages.map((x, j) => (j === i ? { ...x, ...patch } : x)));
                const Icon = ICONS[a.icon];
                return (
                  <li key={i} className="grid gap-3 rounded-xl bg-slate-50 p-3 sm:grid-cols-[180px_1fr_auto]">
                    <div className="flex items-end gap-2">
                      <span className="grid h-[42px] w-[42px] shrink-0 place-items-center rounded-lg bg-white text-navy-700 ring-1 ring-slate-200">{Icon && <Icon className="h-5 w-5" />}</span>
                      <SelectField label="იკონა" className="flex-1" value={a.icon} onChange={(e) => upd({ icon: e.target.value })}>
                        {Object.keys(ICONS).map((k) => (
                          <option key={k} value={k}>{ICON_LABELS[k]}</option>
                        ))}
                      </SelectField>
                    </div>
                    <div className="grid gap-2">
                      <TextField label="სათაური" value={a.title} onChange={(e) => upd({ title: e.target.value })} />
                      <TextField label="ტექსტი" value={a.text} onChange={(e) => upd({ text: e.target.value })} />
                    </div>
                    <button type="button" onClick={() => set('advantages', s.advantages.filter((_, j) => j !== i))} className="self-start rounded-lg p-2 text-slate-500 hover:bg-red-50 hover:text-red-600" aria-label="წაშლა">
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </li>
                );
              })}
            </ul>
          </Panel>
        </div>
      )}

      {tab === 'branding' && (
        <div className="grid gap-6 lg:grid-cols-2">
          <Panel title="ლოგო" description="თუ ლოგო არ არის ატვირთული, გამოიყენება სტანდარტული ნიშანი + კომპანიის სახელი">
            <AssetUpload label="ლოგო (ჰორიზონტალური, გამჭვირვალე ფონით)" value={s.logoUrl} onChange={(v) => set('logoUrl', v)} folder="branding" aspect="aspect-[4/1]" />
          </Panel>
          <Panel title="მთავარი ბანერის სურათი" description="ჩანს მთავარი გვერდის ზედა ნაწილში (დესკტოპზე)">
            <AssetUpload label="ბანერი (კვადრატული, მინ. 800×800)" value={s.hero.bannerUrl} onChange={(v) => setHero('bannerUrl', v)} folder="branding" aspect="aspect-square max-w-xs" allowEmpty={false} />
          </Panel>
        </div>
      )}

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
