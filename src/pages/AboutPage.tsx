import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { ROUTES } from '@/config';
import { useSeo, useSettings } from '@/hooks';
import { Breadcrumbs } from '@/components/ui';
import { DynamicIcon } from '@/components/ui/Icon';

const BRANDS = ['Pedrollo', 'Grundfos', 'DAB', 'Wilo', 'Calpeda', 'Franklin Electric', 'SKF', 'FAG', 'Schneider Electric'];

export default function AboutPage() {
  const s = useSettings();
  useSeo({
    title: 'ჩვენ შესახებ',
    description: `${s.companyName} — ${s.about.text.slice(0, 140)}…`,
  });
  return (
    <div className="pb-20">
      <section className="bg-navy-950 text-white">
        <div className="container-x py-12 sm:py-16">
          <Breadcrumbs items={[{ label: 'ჩვენ შესახებ' }]} className="[&_a]:text-navy-300 [&_span]:text-navy-200" />
          <h1 className="mt-4 max-w-3xl text-3xl font-extrabold tracking-tight sm:text-5xl">{s.about.title}</h1>
          <p className="mt-5 max-w-3xl text-lg leading-relaxed text-navy-200">{s.about.text}</p>
          <dl className="mt-10 grid grid-cols-2 gap-3 sm:grid-cols-4">
            {s.about.stats.map((st) => (
              <div key={st.label} className="rounded-2xl bg-white/5 p-5 ring-1 ring-inset ring-white/10">
                <dd className="text-3xl font-extrabold">{st.value}</dd>
                <dt className="mt-1 text-sm text-navy-300">{st.label}</dt>
              </div>
            ))}
          </dl>
        </div>
      </section>

      <section className="container-x py-14" aria-labelledby="adv">
        <h2 id="adv" className="text-2xl font-bold text-navy-900 sm:text-3xl">რას გთავაზობთ</h2>
        <ul className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {s.advantages.map((a, i) => (
            <li key={i} className="card p-6">
              <span className="grid h-12 w-12 place-items-center rounded-xl bg-aqua-50 text-aqua-700">
                <DynamicIcon name={a.icon} className="h-6 w-6" />
              </span>
              <h3 className="mt-4 font-bold text-navy-900">{a.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-slate-600">{a.text}</p>
            </li>
          ))}
        </ul>
      </section>

      <section className="container-x" aria-labelledby="brands">
        <div className="rounded-3xl bg-white p-6 shadow-card ring-1 ring-slate-900/5 sm:p-10">
          <h2 id="brands" className="text-xl font-bold text-navy-900">ბრენდები, რომლებთანაც ვმუშაობთ</h2>
          <ul className="mt-6 flex flex-wrap gap-3">
            {BRANDS.map((b) => (
              <li key={b} className="rounded-xl bg-slate-50 px-5 py-3 text-sm font-bold tracking-wide text-slate-700 ring-1 ring-slate-200">{b}</li>
            ))}
          </ul>
          <Link to={ROUTES.products} className="btn-primary mt-8">
            კატალოგის ნახვა <ArrowRight className="h-4 w-4" aria-hidden />
          </Link>
        </div>
      </section>
    </div>
  );
}
