import { Link } from 'react-router-dom';
import { ROUTES } from '@/config';
import { useSeo } from '@/hooks';

export default function NotFoundPage() {
  useSeo({ title: 'გვერდი ვერ მოიძებნა', noindex: true });
  return (
    <div className="container-x grid min-h-[60vh] place-items-center py-16 text-center">
      <div>
        <p className="bg-gradient-to-br from-aqua-400 to-navy-700 bg-clip-text text-8xl font-extrabold text-transparent">404</p>
        <h1 className="mt-4 text-2xl font-bold text-navy-900">გვერდი ვერ მოიძებნა</h1>
        <p className="mt-2 text-slate-600">შესაძლოა პროდუქტი წაიშალა ან ბმული არასწორია.</p>
        <div className="mt-6 flex justify-center gap-3">
          <Link to={ROUTES.home} className="btn-ghost">მთავარი</Link>
          <Link to={ROUTES.products} className="btn-primary">კატალოგი</Link>
        </div>
      </div>
    </div>
  );
}
