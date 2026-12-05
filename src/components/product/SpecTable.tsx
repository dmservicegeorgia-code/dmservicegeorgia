import type { ProductSpec } from '@/types';

export function SpecTable({ title, specs }: { title: string; specs: ProductSpec[] }) {
  if (!specs.length) return null;
  return (
    <section className="overflow-hidden rounded-2xl ring-1 ring-slate-200">
      <h3 className="bg-navy-900 px-5 py-3 text-sm font-semibold text-white">{title}</h3>
      <dl className="divide-y divide-slate-100 bg-white">
        {specs.map((s) => (
          <div key={s.id} className="grid grid-cols-[1fr_auto] gap-4 px-5 py-3 text-sm odd:bg-slate-50/60 sm:grid-cols-2">
            <dt className="text-slate-600">{s.name}</dt>
            <dd className="text-right font-semibold text-navy-900 sm:text-left">
              {s.value}
              {s.unit ? <span className="ml-1 font-medium text-slate-500">{s.unit}</span> : null}
            </dd>
          </div>
        ))}
      </dl>
    </section>
  );
}
