'use client';

import { useTransition } from 'react';
import { useLocale, useTranslations } from 'next-intl';
import { useRouter } from 'next/navigation';

export default function LanguageSwitcher({ className = '' }: { className?: string }) {
  const locale = useLocale();
  const t = useTranslations('Nav');
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const next = locale === 'am' ? 'en' : 'am';

  function switchLocale() {
    document.cookie = `NEXT_LOCALE=${next}; path=/; max-age=31536000; samesite=lax`;
    startTransition(() => router.refresh());
  }

  return (
    <button
      type="button"
      onClick={switchLocale}
      disabled={pending}
      className={[
        'rounded-lg px-2.5 py-1.5 text-xs font-medium',
        'border border-gold/20 text-text-primary/60',
        'hover:text-gold hover:border-gold/50 transition-colors duration-150',
        'disabled:opacity-50',
        className,
      ].join(' ')}
      aria-label={t('switchLanguage')}
      title={t('switchLanguage')}
    >
      {next === 'am' ? 'አማ' : 'EN'}
    </button>
  );
}
