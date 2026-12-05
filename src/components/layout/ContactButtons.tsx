import { MessageCircle, Phone } from 'lucide-react';
import { useSettings } from '@/hooks';
import { cn, telHref, whatsappHref } from '@/utils';

/** WhatsApp + call buttons used on the service and contact pages. */
export function ContactButtons({ message, className }: { message: string; className?: string }) {
  const s = useSettings();
  return (
    <div className={cn('flex flex-wrap gap-3', className)}>
      <a href={whatsappHref(s.whatsapp, message)} target="_blank" rel="noopener noreferrer" className="btn-wa h-12 px-6">
        <MessageCircle className="h-5 w-5" aria-hidden />
        WhatsApp
      </a>
      <a href={telHref(s.phone)} className="btn-primary h-12 px-6">
        <Phone className="h-4 w-4" aria-hidden />
        {s.phone}
      </a>
    </div>
  );
}
