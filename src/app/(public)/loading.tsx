import { getTranslations } from 'next-intl/server';

export default async function Loading() {
  const t = await getTranslations('Common');
  return (
    <div className="flex min-h-[60vh] flex-col items-center justify-center gap-4" role="status" aria-live="polite">
      <span
        className="inline-block h-12 w-12 animate-spin rounded-full border-4 border-gold/20 border-t-gold border-r-gold"
        aria-hidden="true"
      />
      <p className="text-sm text-text-primary/60">{t('loading')}</p>
    </div>
  );
}
