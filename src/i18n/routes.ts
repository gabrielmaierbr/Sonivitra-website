export type Locale = 'pt' | 'en' | 'es';

export type PageKey =
  | 'home'
  | 'styles'
  | 'download'
  | 'changelog'
  | 'guide'
  | 'privacy'
  | 'about';

export const LOCALES: readonly Locale[] = ['pt', 'en', 'es'] as const;

export const HTML_LANG: Record<Locale, string> = {
  pt: 'pt-BR',
  en: 'en',
  es: 'es',
};

export const HREFLANG: Record<Locale, string> = {
  pt: 'pt-BR',
  en: 'en',
  es: 'es',
};

export const LOCALE_LABELS: Record<Locale, { short: string; name: string }> = {
  pt: { short: 'PT', name: 'Português (Brasil)' },
  en: { short: 'EN', name: 'English' },
  es: { short: 'ES', name: 'Español' },
};

export const ROUTE_MAP: Record<Locale, Record<PageKey, string>> = {
  pt: {
    home: '/pt/',
    styles: '/pt/estilos/',
    download: '/pt/download/',
    changelog: '/pt/novidades/',
    guide: '/pt/guia/',
    privacy: '/pt/privacidade/',
    about: '/pt/sobre/',
  },
  en: {
    home: '/en/',
    styles: '/en/styles/',
    download: '/en/download/',
    changelog: '/en/changelog/',
    guide: '/en/guide/',
    privacy: '/en/privacy/',
    about: '/en/about/',
  },
  es: {
    home: '/es/',
    styles: '/es/estilos/',
    download: '/es/descargar/',
    changelog: '/es/novedades/',
    guide: '/es/guia/',
    privacy: '/es/privacidad/',
    about: '/es/acerca/',
  },
};

export function routeFor(locale: Locale, page: PageKey): string {
  return ROUTE_MAP[locale][page];
}

export function alternateLinks(page: PageKey, siteOrigin: string): Array<{ hreflang: string; href: string }> {
  const base = siteOrigin.replace(/\/$/, '');
  const list = LOCALES.map((loc) => ({
    hreflang: HREFLANG[loc],
    href: `${base}${ROUTE_MAP[loc][page]}`,
  }));
  list.push({
    hreflang: 'x-default',
    href: `${base}/`,
  });
  return list;
}
