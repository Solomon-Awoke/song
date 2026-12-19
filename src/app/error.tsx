'use client';

import { useEffect } from 'react';
import Link from 'next/link';
import { useTranslations } from 'next-intl';

export default function Error({
  error,
  unstable_retry,
}: {
  error: Error & { digest?: string };
  unstable_retry: () => void;
}) {
  const t = useTranslations('ErrorPage');

  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <main className="flex min-h-screen items-center justify-center bg-bg-deep px-6 py-16">
      <div className="mx-auto w-full max-w-md rounded-2xl border border-gold/20 bg-bg-mid/80 p-8 text-center shadow-2xl">
        <div className="mb-4 text-4xl text-gold">
          <span className="ethiopian-cross" aria-hidden="true" />
        </div>
        <h1 className="text-2xl font-bold text-text-primary">{t('title')}</h1>
        <p className="mt-3 text-sm leading-relaxed text-text-primary/60">{t('description')}</p>
        {error.digest && (
          <p className="mt-2 font-mono text-xs text-text-primary/30">{error.digest}</p>
        )}
        <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
          <button
            type="button"
            onClick={() => unstable_retry()}
            className="rounded-lg bg-gold px-5 py-2.5 text-sm font-medium text-bg-deep transition-colors hover:bg-gold-mid"
          >
            {t('tryAgain')}
          </button>
          <Link
            href="/"
            className="rounded-lg border border-gold/30 px-5 py-2.5 text-sm font-medium text-gold transition-colors hover:border-gold/60 hover:bg-gold/10"
          >
            {t('backHome')}
          </Link>
        </div>
      </div>
    </main>
  );
}
