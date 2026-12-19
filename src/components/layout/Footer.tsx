import { getTranslations } from 'next-intl/server';

export default async function Footer() {
  const t = await getTranslations('Footer');
  return (
    <footer className="border-t border-gold/20 bg-bg-deep">
      <div className="mx-auto flex max-w-7xl flex-col items-center gap-2 px-4 py-8 text-center sm:flex-row sm:justify-between sm:text-left">
        <p className="text-sm text-text-primary/60">{t('churchName')}</p>
        <p className="text-sm text-text-primary/40">
          {t('madeWith')}{' '}
          <span aria-label={t('prayer')} role="img">
            🙏
          </span>
        </p>
        <p className="text-xs text-text-primary/30">v0.1.0</p>
      </div>
    </footer>
  );
}
