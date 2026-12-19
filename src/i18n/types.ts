import type { Locale, PageKey } from './routes';

export interface SiteDictionary {
  locale: Locale;
  siteName: string;
  tagline: string;
  skipToContent: string;
  ogImage: string;
  ogImageAlt: string;
  nav: {
    styles: string;
    guide: string;
    donate: string;
    donateMenuLabel: string;
    donateKofiDesc: string;
    donatePaypalDesc: string;
    download: string;
    changelog: string;
    privacy: string;
    about: string;
    menuOpen: string;
    menuClose: string;
    themeToggle: string;
    languageLabel: string;
  };
  footer: {
    blurb: string;
    productTitle: string;
    resourcesTitle: string;
    projectTitle: string;
    sourceCode: string;
    issues: string;
    license: string;
    rights: string;
  };
  islandDemo: {
    trackTitle: string;
    trackArtist: string;
    lyricPrev: string;
    lyricLead: string;
    lyricActive: string;
    lyricNext: string;
    collapsedLyric: string;
    prevLabel: string;
    playLabel: string;
    nextLabel: string;
  };
  pages: Record<PageKey, { title: string; description: string }>;
  home: {
    heroBadge: string;
    heroTitle: string;
    heroTitleAccent: string;
    heroLead: string;
    heroCtaDownload: string;
    heroCtaStyles: string;
    heroMeta: string;
    highlightsTitle: string;
    highlightsLead: string;
    highlights: Array<{
      icon:
        | 'desktop'
        | 'sparkles'
        | 'layout'
        | 'gauge'
        | 'waveform'
        | 'feather'
        | 'eye-off'
        | 'lock'
        | 'wifi-off';
      title: string;
      text: string;
    }>;
    privacyLink: string;
    lyricsTitle: string;
    lyricsPoints: Array<{ title: string; text: string }>;
    lyricsProvidersLabel: string;
    lyricsDemoSyllableLabel: string;
    lyricsDemoRomanLabel: string;
    lyricsShowcaseIsland: string;
    lyricsShowcaseDesktop: string;
    lyricsShowcaseTaskbar: string;
    stylesTitle: string;
    stylesLead: string;
    stylesEditorTitle: string;
    stylesEditorText: string;
    stylesRsTitle: string;
    stylesRsText: string;
    stylesCta: string;
    obsTitle: string;
    obsLead: string;
    obsPoints: Array<{ title: string; text: string }>;
    obsPreviewTag: string;
    obsPreviewWindow: string;
    obsPreviewStep1: string;
    obsPreviewStep2: string;
    obsGuideCta: string;
    faqTitle: string;
    faq: Array<{ q: string; a: string }>;
    ctaTitle: string;
    ctaDownload: string;
    ctaReleases: string;
    ctaDownloadsTooltip: string;
    ctaSmartScreenTitle: string;
    ctaSmartScreenText: string;
    ctaVerifyLabel: string;
    ctaShaLabel: string;
    copySha: string;
    copiedSha: string;
  };
  stylesPage: {
    kicker: string;
    title: string;
    lead: string;
    tabWidgets: string;
    tabIslands: string;
    filterAll: string;
    searchPlaceholder: string;
    searchLabel: string;
    downloadRs: string;
    hoverHint: string;
    countLabel: string;
    emptyState: string;
    groups: Record<'generic' | 'os' | 'themes' | 'creative' | 'catppuccin' | 'oled', string>;
    howToImportTitle: string;
    howToImportText: string;
    howToImportLink: string;
  };
  changelogPage: {
    kicker: string;
    title: string;
    lead: string;
    latestBadge: string;
    downloadAsset: string;
    viewRelease: string;
    publishedOn: string;
    emptyNotes: string;
  };
  guidePage: {
    kicker: string;
    title: string;
    lead: string;
    tocTitle: string;
    sections: Array<{
      id: string;
      title: string;
      intro: string;
      items: Array<{ label: string; text: string }>;
      tip?: string;
      code?: string;
    }>;
  };
  privacyPage: {
    kicker: string;
    title: string;
    lead: string;
    summaryNotice: string;
    sections: Array<{
      title: string;
      badge: string;
      text: string;
      details: string[];
    }>;
    siteTitle: string;
    siteText: string;
  };
  aboutPage: {
    kicker: string;
    title: string;
    lead: string;
    licenseTitle: string;
    licenseText: string;
    licenseLink: string;
    creditsTitle: string;
    credits: Array<{
      name: string;
      role: string;
      license: string;
      url: string;
    }>;
    reposTitle: string;
    repos: Array<{
      name: string;
      desc: string;
      url: string;
    }>;
    contactTitle: string;
    contactText: string;
    donateTitle: string;
    donateText: string;
  };
  notFound: {
    title: string;
    heading: string;
    lead: string;
    backHome: string;
  };
}
