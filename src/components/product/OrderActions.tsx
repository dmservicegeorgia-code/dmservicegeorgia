import { MessageCircle, Phone, PhoneCall } from 'lucide-react';
import { useSettings } from '@/hooks';
import { productWhatsappMessage, telHref, whatsappHref } from '@/utils';

export function OrderActions({ name, model, url }: { name: string; model: string; url: string }) {
  const s = useSettings();
  const wa = whatsappHref(s.whatsapp, productWhatsappMessage(name, model, url));
  return (
    <div className="space-y-3">
      <a href={wa} target="_blank" rel="noopener noreferrer" className="btn-wa w-full py-3.5 text-base shadow-lg shadow-emerald-600/20">
        <MessageCircle className="h-5 w-5" aria-hidden />
        შეკვეთა WhatsApp-ით
      </a>
      <div className="grid grid-cols-2 gap-3">
        <a href={telHref(s.phone)} className="btn-primary py-3">
          <PhoneCall className="h-4 w-4" aria-hidden />
          დარეკვა
        </a>
        <a href={telHref(s.phone)} className="btn-ghost py-3" aria-label={`ტელეფონი ${s.phone}`}>
          <Phone className="h-4 w-4 text-aqua-600" aria-hidden />
          <span className="whitespace-nowrap">{s.phone}</span>
        </a>
      </div>
      <p className="text-center text-xs text-slate-500">{s.workingHours}</p>
    </div>
  );
}
