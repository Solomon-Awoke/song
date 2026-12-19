import Link from 'next/link';
import { getTranslations } from 'next-intl/server';

export default async function NotFound() {
  const t = await getTranslations('NotFound');

  return (
    <main className="relative flex min-h-screen items-center justify-center overflow-hidden bg-bg-deep px-6 py-16">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_center,rgba(212,165,54,0.12),transparent_60%)]"
      />
      <div className="relative mx-auto w-full max-w-lg rounded-2xl border border-gold/20 bg-bg-mid/80 p-8 text-center shadow-2xl backdrop-blur-sm sm:p-10">
        <div className="mb-4 text-5xl text-gold">
          <span className="ethiopian-cross" aria-hidden="true" />
        </div>
        <p className="font-serif text-7xl font-bold tracking-widest text-gold/90">404</p>
        <h1 className="mt-4 text-2xl font-bold text-text-primary">{t('title')}</h1>
        <p className="mt-3 text-sm leading-relaxed text-text-primary/60">{t('description')}</p>

        <blockquote className="mx-auto mt-6 max-w-sm border-y border-gold/15 py-4">
          <p className="text-base italic text-gold-light">“{t('verse')}”</p>
          <cite className="mt-1 block text-xs not-italic text-text-primary/40">{t('verseRef')}</cite>
        </blockquote>

        <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
          <Link
            href="/"
            className="rounded-lg bg-gold px-5 py-2.5 text-sm font-medium text-bg-deep transition-colors hover:bg-gold-mid"
          >
            {t('backHome')}
          </Link>
          <Link
            href="/songs"
            className="rounded-lg border border-gold/30 px-5 py-2.5 text-sm font-medium text-gold transition-colors hover:border-gold/60 hover:bg-gold/10"
          >
            {t('browseSongs')}
          </Link>
        </div>
      </div>
    </main>
  );
}
