import { useI18n } from '@/i18n';

export function PageLoader() {
  const { t } = useI18n();
  return (
    <div className="grid min-h-[50vh] place-items-center" role="status" aria-label={t('loading')}>
      <div className="h-1 w-40 overflow-hidden rounded-full bg-slate-200">
        <div className="h-full w-1/3 animate-[loader_1s_ease-in-out_infinite] rounded-full bg-aqua-500" />
      </div>
      <style>{'@keyframes loader{0%{transform:translateX(-100%)}100%{transform:translateX(300%)}}'}</style>
    </div>
  );
}
