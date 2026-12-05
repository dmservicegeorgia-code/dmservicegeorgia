import { Link } from 'react-router-dom';
import { Clock, Facebook, Mail, MapPin, MessageCircle, Phone } from 'lucide-react';
import { ROUTES } from '@/config';
import { useCategories, useSettings } from '@/hooks';
import { telHref, whatsappHref } from '@/utils';
import { Logo } from './Logo';

export function Footer() {
  const s = useSettings();
  const { data: categories } = useCategories();
  const year = new Date().getFullYear();
  return (
    <footer className="relative overflow-hidden bg-navy-950 text-navy-200">
      <div className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-aqua-500/60 to-transparent" />
      <div className="container-x grid gap-10 py-14 sm:grid-cols-2 lg:grid-cols-[1.4fr_1fr_1fr_1.2fr]">
        <div>
          <Logo light />
          <p className="mt-4 max-w-sm text-sm leading-relaxed text-navy-300">
            წყლის ტუმბოები, ჭაბურღილის ძრავები, ელექტრო აღჭურვილობა და სარწყავი სისტემები — პროფესიონალური შერჩევა და სერვისი.
          </p>
          <div className="mt-5 flex gap-2">
            <a href={s.facebookUrl} target="_blank" rel="noopener noreferrer" aria-label="Facebook" className="grid h-10 w-10 place-items-center rounded-xl bg-white/5 hover:bg-white/10">
              <Facebook className="h-4 w-4" />
            </a>
            <a href={whatsappHref(s.whatsapp)} target="_blank" rel="noopener noreferrer" aria-label="WhatsApp" className="grid h-10 w-10 place-items-center rounded-xl bg-white/5 hover:bg-white/10">
              <MessageCircle className="h-4 w-4" />
            </a>
          </div>
        </div>

        <nav aria-labelledby="f-cat">
          <h2 id="f-cat" className="mb-4 text-sm font-bold uppercase tracking-wider text-white">
            კატეგორიები
          </h2>
          <ul className="space-y-2 text-sm">
            {categories?.map((c) => (
              <li key={c.id}>
                <Link to={ROUTES.category(c.slug)} className="hover:text-white">
                  {c.name}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <nav aria-labelledby="f-nav">
          <h2 id="f-nav" className="mb-4 text-sm font-bold uppercase tracking-wider text-white">
            ნავიგაცია
          </h2>
          <ul className="space-y-2 text-sm">
            <li><Link to={ROUTES.home} className="hover:text-white">მთავარი</Link></li>
            <li><Link to={ROUTES.products} className="hover:text-white">კატალოგი</Link></li>
            <li><Link to={ROUTES.about} className="hover:text-white">ჩვენ შესახებ</Link></li>
            <li><Link to={ROUTES.contact} className="hover:text-white">კონტაქტი</Link></li>
          </ul>
        </nav>

        <div>
          <h2 className="mb-4 text-sm font-bold uppercase tracking-wider text-white">კონტაქტი</h2>
          <ul className="space-y-3 text-sm">
            <li>
              <a href={telHref(s.phone)} className="flex items-start gap-2.5 font-semibold text-white">
                <Phone className="mt-0.5 h-4 w-4 shrink-0 text-aqua-400" aria-hidden />
                {s.phone}
              </a>
            </li>
            <li>
              <a href={`mailto:${s.email}`} className="flex items-start gap-2.5 hover:text-white">
                <Mail className="mt-0.5 h-4 w-4 shrink-0 text-aqua-400" aria-hidden />
                {s.email}
              </a>
            </li>
            <li className="flex items-start gap-2.5">
              <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-aqua-400" aria-hidden />
              {s.address}
            </li>
            <li className="flex items-start gap-2.5">
              <Clock className="mt-0.5 h-4 w-4 shrink-0 text-aqua-400" aria-hidden />
              {s.workingHours}
            </li>
          </ul>
        </div>
      </div>
      <div className="border-t border-white/5">
        <div className="container-x flex flex-col items-center justify-between gap-2 py-5 text-xs text-navy-300 sm:flex-row">
          <p>© {year} {s.companyName}. ყველა უფლება დაცულია.</p>
          <p>ფასები და მარაგი შეიძლება შეიცვალოს — დააზუსტეთ ტელეფონით.</p>
        </div>
      </div>
    </footer>
  );
}
