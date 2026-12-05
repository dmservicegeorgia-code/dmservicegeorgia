import {
  Award,
  BadgeCheck,
  Clock,
  Droplets,
  Factory,
  Gauge,
  Headset,
  ShieldCheck,
  Truck,
  Wrench,
  Zap,
  type LucideIcon,
} from 'lucide-react';

/**
 * Explicit, tree-shakeable icon registry for admin-editable content (importing
 * lucide's full icon map would add hundreds of KB to the bundle).
 */
export const ICONS: Record<string, LucideIcon> = {
  ShieldCheck,
  Wrench,
  Truck,
  Headset,
  Award,
  BadgeCheck,
  Clock,
  Droplets,
  Factory,
  Gauge,
  Zap,
};

export const ICON_LABELS: Record<string, string> = {
  ShieldCheck: 'ფარი / გარანტია',
  Wrench: 'ქანჩი / სერვისი',
  Truck: 'მიწოდება',
  Headset: 'მხარდაჭერა',
  Award: 'ჯილდო',
  BadgeCheck: 'ხარისხი',
  Clock: 'დრო',
  Droplets: 'წყალი',
  Factory: 'ქარხანა',
  Gauge: 'წნევა',
  Zap: 'ელექტროობა',
};

export function DynamicIcon({ name, className }: { name: string; className?: string }) {
  const I = ICONS[name] ?? ShieldCheck;
  return <I className={className} aria-hidden />;
}
