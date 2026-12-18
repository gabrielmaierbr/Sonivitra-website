import rawCatalog from './presets-catalog.json';

export type PresetGroup = 'generic' | 'os' | 'themes' | 'creative' | 'catppuccin' | 'oled';
export type PresetKind = 'widget' | 'island';

export interface IslandSpec {
  mode: string;
  position: string;
  color: string;
  anim: string;
  width: number;
  roundness: number;
  opacity: number;
  cover: boolean;
  spectrum: boolean;
  spectrumBars: number;
  spectrumStyle: string;
  lineText: boolean;
  lineCenter: boolean;
  textColor: string;
  highlightColor: string;
  bubbleSize: number;
  bubbleRing: boolean;
  motion: string;
}

export interface PresetSpec {
  version: number;
  size: [number, number];
  uiTheme: string;
  uiColors: string;
  uiControls: string;
  colors: {
    bg: string;
    text: string;
    title: string;
    artist: string;
    lyrics: string;
    highlight: string;
    spectrum: string;
    buttons: string;
  };
  bg: {
    opacity: number;
    radius: number;
    shape: string;
  };
  cover: {
    visible: boolean;
    rect: [number, number, number, number];
    shape: string;
    radius: number;
    ring: boolean;
    spin: boolean;
    glow: boolean;
    fx: string;
  };
  title: {
    visible: boolean;
    rect: [number, number, number, number];
    size: number;
    align: string;
    bold: boolean;
  };
  artist: {
    visible: boolean;
    rect: [number, number, number, number];
    size: number;
    align: string;
  };
  lyrics: {
    visible: boolean;
    rect: [number, number, number, number];
    size: number;
    align: string;
    single: boolean;
    fx: string;
  };
  spectrum: {
    visible: boolean;
    rect: [number, number, number, number];
    style: string;
    bands: number;
  };
  progress: {
    visible: boolean;
    rect: [number, number, number, number];
    style: string;
    times: boolean;
    fx: string;
  };
  buttons: {
    style: string;
    prev: [number, number, number, number] | null;
    play: [number, number, number, number] | null;
    next: [number, number, number, number] | null;
    fx: string;
  };
  fxAccentA: string;
  fxAccentB: string;
  island?: IslandSpec;
}

export interface PresetEntry {
  key: string;
  kind: PresetKind;
  group: PresetGroup;
  fileUrl: string;
  names: {
    pt: string;
    en: string;
    es: string;
  };
  spec: PresetSpec;
}

export const GROUPS: readonly PresetGroup[] = [
  'generic',
  'os',
  'themes',
  'creative',
  'catppuccin',
  'oled',
] as const;

export const WIDGET_PRESETS: PresetEntry[] = rawCatalog.widgets as PresetEntry[];
export const ISLAND_PRESETS: PresetEntry[] = rawCatalog.islands as PresetEntry[];
export const ALL_PRESETS: PresetEntry[] = [...WIDGET_PRESETS, ...ISLAND_PRESETS];

export function getShowcasePresets(): PresetEntry[] {
  const keys = ['padrao', 'aurora', 'vinil', 'letras', 'synthwave', 'papel'];
  return keys
    .map((k) => WIDGET_PRESETS.find((w) => w.key === k))
    .filter((w): w is PresetEntry => Boolean(w));
}

export function getFeaturedPresets(): PresetEntry[] {
  const featuredKeys = [
    'aurora',
    'aero',
    'synthwave',
    'totem',
    'papel',
    'oledesmeralda',
    'vinil',
    'ctplattepessego',
    'cassete',
    'minimo',
    'oledciano',
    'rosepine',
    'metrotile',
    'botanico',
    'materialpessego',
    'oledouro',
    'ctpmacchiatoamarelo',
    'dracula',
  ];
  return featuredKeys
    .map((k) => WIDGET_PRESETS.find((w) => w.key === k))
    .filter((w): w is PresetEntry => Boolean(w));
}

export function getFeaturedIslands(): PresetEntry[] {
  const islandKeys = [
    'iadaptativa',
    'isynthwave',
    'ivinil',
    'ifluentclaro',
    'ioledrubi',
    'ictpfrappeceu',
    'iaquavidro',
    'ictplatterosa',
    'ioledbolha',
    'iorigami',
    'ibolha',
    'izune',
    'ictpmochacereja',
    'imatcha',
  ];
  return islandKeys
    .map((k) => ISLAND_PRESETS.find((w) => w.key === k))
    .filter((w): w is PresetEntry => Boolean(w));
}
