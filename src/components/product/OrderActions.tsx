import { MessageCircle, Phone, PhoneCall } from 'lucide-react';
import { useSettings } from '@/hooks';
import { phonesOf, telHref, whatsappHref } from '@/utils';
import { tx, useI18n } from '@/i18n';

export function OrderActions({ name, model, url }: { name: string; model: string; url: string }) {
  const s = useSettings();
  const { t, lang } = useI18n();
  const phones = phonesOf(s);
  const wa = whatsappHref(s.whatsapp, t('waProduct', { name, model, url }));
  return (
    <div className="space-y-3">
      <a href={wa} target="_blank" rel="noopener noreferrer" className="btn-wa w-full py-3.5 text-base shadow-lg shadow-emerald-600/20">
        <MessageCircle className="h-5 w-5" aria-hidden />
        {t('orderWhatsapp')}
      </a>
      {phones.length > 1 ? (
        // Two numbers: one call button per number.
        <div className="grid grid-cols-2 gap-3">
          {phones.map((p, i) => (
            <a key={p} href={telHref(p)} className={`${i === 0 ? 'btn-primary' : 'btn-ghost'} notranslate px-2 py-3`} translate="no" aria-label={`${t('call')} ${p}`}>
              <PhoneCall className={`h-4 w-4 shrink-0 ${i === 0 ? '' : 'text-navy-500'}`} aria-hidden />
              <span className="whitespace-nowrap">{p.replace(/^\+995\s*/, '')}</span>
            </a>
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-2 gap-3">
          <a href={telHref(s.phone)} className="btn-primary py-3">
            <PhoneCall className="h-4 w-4" aria-hidden />
            {t('call')}
          </a>
          <a href={telHref(s.phone)} className="btn-ghost py-3" aria-label={`${t('phone')} ${s.phone}`}>
            <Phone className="h-4 w-4 text-navy-500" aria-hidden />
            <span className="whitespace-nowrap">{s.phone}</span>
          </a>
        </div>
      )}
      <p className="text-center text-xs text-slate-500">{tx(s.workingHours, lang)}</p>
    </div>
  );
}
