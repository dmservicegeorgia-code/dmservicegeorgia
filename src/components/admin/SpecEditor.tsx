import { ArrowDown, ArrowUp, Plus, Trash2 } from 'lucide-react';
import type { ProductSpec, SpecGroup } from '@/types';
import { uid } from '@/utils';

const PRESETS: { name: string; unit: string; group: SpecGroup }[] = [
  { name: 'ნომინალური სიმძლავრე', unit: 'kW', group: 'rated' },
  { name: 'ნომინალური ძაბვა', unit: 'V', group: 'rated' },
  { name: 'ნომინალური დენი', unit: 'A', group: 'rated' },
  { name: 'ბრუნვის სიჩქარე', unit: 'RPM', group: 'rated' },
  { name: 'სიხშირე', unit: 'Hz', group: 'rated' },
  { name: 'მაქს. წარმადობა', unit: 'ლ/წთ', group: 'technical' },
  { name: 'მაქს. დაწნევა', unit: 'მ', group: 'technical' },
  { name: 'შემავალი / გამავალი დიამეტრი', unit: '', group: 'technical' },
  { name: 'დაცვის კლასი', unit: '', group: 'technical' },
];

const GROUPS: { id: SpecGroup; title: string; hint: string }[] = [
  { id: 'rated', title: 'ნომინალური პარამეტრები', hint: 'სიმძლავრე, ძაბვა, დენი, ბრუნვები… (პირველი 6 ჩანს პროდუქტის ზედა ნაწილში)' },
  { id: 'technical', title: 'ტექნიკური მახასიათებლები', hint: 'წარმადობა, დაწნევა, დიამეტრები, მასალა…' },
];

export function SpecEditor({ specs, onChange, errors }: { specs: ProductSpec[]; onChange: (s: ProductSpec[]) => void; errors?: Record<string, string> }) {
  const update = (id: string, patch: Partial<ProductSpec>) => onChange(specs.map((s) => (s.id === id ? { ...s, ...patch } : s)));
  const add = (group: SpecGroup, name = '', unit = '') => onChange([...specs, { id: uid('sp'), name, value: '', unit, group }]);
  const remove = (id: string) => onChange(specs.filter((s) => s.id !== id));
  const move = (id: string, dir: -1 | 1) => {
    const s = specs.find((x) => x.id === id)!;
    const sameGroup = specs.filter((x) => x.group === s.group);
    const gi = sameGroup.indexOf(s);
    const other = sameGroup[gi + dir];
    if (!other) return;
    const next = [...specs];
    const a = next.indexOf(s);
    const b = next.indexOf(other);
    [next[a], next[b]] = [next[b], next[a]];
    onChange(next);
  };
  const usedNames = new Set(specs.map((s) => s.name));

  return (
    <div className="space-y-6">
      {GROUPS.map((g) => {
        const rows = specs.filter((s) => s.group === g.id);
        const presets = PRESETS.filter((p) => p.group === g.id && !usedNames.has(p.name));
        return (
          <div key={g.id}>
            <div className="mb-2">
              <h3 className="text-sm font-bold text-navy-900">{g.title}</h3>
              <p className="text-xs text-slate-500">{g.hint}</p>
            </div>
            {rows.length > 0 && (
              <div className="mb-2 hidden grid-cols-[1fr_1fr_90px_auto] gap-2 px-1 text-xs font-semibold text-slate-500 sm:grid">
                <span>დასახელება</span>
                <span>მნიშვნელობა</span>
                <span>ერთეული</span>
                <span className="w-[100px]" />
              </div>
            )}
            <ul className="space-y-2">
              {rows.map((s, i) => (
                <li key={s.id} className="grid grid-cols-2 gap-2 rounded-xl bg-slate-50 p-2 sm:grid-cols-[1fr_1fr_90px_auto] sm:bg-transparent sm:p-0">
                  <input
                    value={s.name}
                    onChange={(e) => update(s.id, { name: e.target.value })}
                    placeholder="მაგ. ნომინალური სიმძლავრე"
                    aria-label="მახასიათებლის დასახელება"
                    className={`input col-span-2 sm:col-span-1 ${errors?.[s.id] && !s.name.trim() ? 'border-red-400' : ''}`}
                  />
                  <input
                    value={s.value}
                    onChange={(e) => update(s.id, { value: e.target.value })}
                    placeholder="მაგ. 1.1"
                    aria-label="მნიშვნელობა"
                    className={`input ${errors?.[s.id] && !s.value.trim() ? 'border-red-400' : ''}`}
                  />
                  <input value={s.unit ?? ''} onChange={(e) => update(s.id, { unit: e.target.value })} placeholder="kW" aria-label="ერთეული" className="input" />
                  <div className="col-span-2 flex justify-end gap-1 sm:col-span-1 sm:w-[100px]">
                    <button type="button" onClick={() => move(s.id, -1)} disabled={i === 0} className="rounded-lg p-2 text-slate-500 hover:bg-slate-100 disabled:opacity-30" aria-label="ზემოთ">
                      <ArrowUp className="h-4 w-4" />
                    </button>
                    <button type="button" onClick={() => move(s.id, 1)} disabled={i === rows.length - 1} className="rounded-lg p-2 text-slate-500 hover:bg-slate-100 disabled:opacity-30" aria-label="ქვემოთ">
                      <ArrowDown className="h-4 w-4" />
                    </button>
                    <button type="button" onClick={() => remove(s.id)} className="rounded-lg p-2 text-slate-500 hover:bg-red-50 hover:text-red-600" aria-label="წაშლა">
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </li>
              ))}
            </ul>
            <div className="mt-3 flex flex-wrap items-center gap-2">
              <button type="button" onClick={() => add(g.id)} className="btn-ghost py-2">
                <Plus className="h-4 w-4" aria-hidden /> ახალი ველი
              </button>
              {presets.map((p) => (
                <button
                  key={p.name}
                  type="button"
                  onClick={() => add(g.id, p.name, p.unit)}
                  className="rounded-full bg-slate-100 px-3 py-1.5 text-xs font-medium text-slate-600 hover:bg-aqua-50 hover:text-aqua-800"
                >
                  + {p.name}
                </button>
              ))}
            </div>
          </div>
        );
      })}
    </div>
  );
}
