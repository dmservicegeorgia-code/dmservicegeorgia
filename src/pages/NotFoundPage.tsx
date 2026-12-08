import { Link } from 'react-router-dom';
import { ROUTES } from '@/config';
import { useSeo } from '@/hooks';
import { useI18n } from '@/i18n';

export default function NotFoundPage() {
  const { t, to } = useI18n();
  useSeo({ title: t('notFound'), noindex: true });
  return (
    <div className="container-x grid min-h-[60vh] place-items-center py-16 text-center">
      <div>
        <p className="bg-gradient-to-br from-aqua-400 to-navy-700 bg-clip-text text-8xl font-extrabold text-transparent">404</p>
        <h1 className="mt-4 text-2xl font-bold text-navy-900">{t('notFound')}</h1>
        <p className="mt-2 text-slate-600">{t('notFoundText')}</p>
        <div className="mt-6 flex justify-center gap-3">
          <Link to={to(ROUTES.products)} className="btn-primary">{t('allProducts')}</Link>
        </div>
      </div>
    </div>
  );
}
