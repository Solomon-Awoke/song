import {getRequestConfig} from 'next-intl/server';
import {hasLocale} from 'next-intl';
import {cookies, headers} from 'next/headers';
import {locales, defaultLocale, LOCALE_COOKIE} from './config';

export default getRequestConfig(async () => {
  // No [locale] segment: the locale comes from the NEXT_LOCALE cookie,
  // then the browser's Accept-Language, then Amharic.
  const cookieLocale = (await cookies()).get(LOCALE_COOKIE)?.value;
  let locale: string = defaultLocale;

  if (hasLocale(locales, cookieLocale)) {
    locale = cookieLocale;
  } else {
    const accept = (await headers()).get('accept-language') ?? '';
    const preferred = accept
      .split(',')
      .map((l) => l.split(';')[0].trim().split('-')[0])
      .find((l) => hasLocale(locales, l));
    if (preferred) locale = preferred;
  }

  return {
    locale,
    messages: (await import(`../../messages/${locale}.json`)).default
  };
});
