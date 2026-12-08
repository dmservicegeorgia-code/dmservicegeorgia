import { lazy, Suspense } from 'react';
import { BrowserRouter, Navigate, Route, Routes, useLocation } from 'react-router-dom';
import PublicLayout from '@/layouts/PublicLayout';
import CatalogPage from '@/pages/CatalogPage';
import { PageLoader } from '@/components/layout/PageLoader';
import { useI18n } from '@/i18n';

// The catalog is the homepage, so it ships in the main bundle. Every other page
// is its own chunk and the admin panel is never downloaded by site visitors.
const ProductPage = lazy(() => import('@/pages/ProductPage'));
const ServicePage = lazy(() => import('@/pages/ServicePage'));
const ContactPage = lazy(() => import('@/pages/ContactPage'));
const NotFoundPage = lazy(() => import('@/pages/NotFoundPage'));
const AdminApp = lazy(() => import('@/pages/admin/AdminApp'));

/** Old /products?q=… links keep working: the catalog now lives at "/". */
function ToHome() {
  const { search } = useLocation();
  const { to } = useI18n();
  return <Navigate to={{ pathname: to('/'), search }} replace />;
}

/** Public pages, once per language: Georgian at "/", Russian at "/ru", English at "/en". */
function publicRoutes(prefix: '' | 'ru' | 'en') {
  return (
    <Route key={prefix || 'ka'} path={prefix ? `/${prefix}` : '/'} element={<PublicLayout />}>
      <Route index element={<CatalogPage />} />
      <Route path="products" element={<ToHome />} />
      <Route path="category/:slug" element={<CatalogPage />} />
      <Route path="products/:slug" element={<ProductPage />} />
      <Route path="service" element={<ServicePage />} />
      <Route path="about" element={<Navigate to={prefix ? `/${prefix}` : '/'} replace />} />
      <Route path="contact" element={<ContactPage />} />
      <Route path="*" element={<NotFoundPage />} />
    </Route>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        {publicRoutes('')}
        {publicRoutes('ru')}
        {publicRoutes('en')}
        <Route
          path="admin/*"
          element={
            <Suspense fallback={<PageLoader />}>
              <AdminApp />
            </Suspense>
          }
        />
      </Routes>
    </BrowserRouter>
  );
}
