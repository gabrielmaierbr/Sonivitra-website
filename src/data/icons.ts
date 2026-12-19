import downloadSvg from '@phosphor-icons/core/assets/regular/download-simple.svg?raw';
import paletteSvg from '@phosphor-icons/core/assets/duotone/palette-duotone.svg?raw';
import bookSvg from '@phosphor-icons/core/assets/duotone/book-open-text-duotone.svg?raw';
import shieldSvg from '@phosphor-icons/core/assets/duotone/shield-check-duotone.svg?raw';
import shieldOffSvg from '@phosphor-icons/core/assets/duotone/shield-slash-duotone.svg?raw';
import musicSvg from '@phosphor-icons/core/assets/duotone/music-notes-duotone.svg?raw';
import layersSvg from '@phosphor-icons/core/assets/duotone/stack-duotone.svg?raw';
import islandSvg from '@phosphor-icons/core/assets/duotone/picture-in-picture-duotone.svg?raw';
import desktopSvg from '@phosphor-icons/core/assets/duotone/monitor-duotone.svg?raw';
import taskbarSvg from '@phosphor-icons/core/assets/duotone/browser-duotone.svg?raw';
import cpuSvg from '@phosphor-icons/core/assets/duotone/cpu-duotone.svg?raw';
import codeSvg from '@phosphor-icons/core/assets/duotone/code-duotone.svg?raw';
import copySvg from '@phosphor-icons/core/assets/duotone/copy-duotone.svg?raw';
import checkSvg from '@phosphor-icons/core/assets/duotone/check-duotone.svg?raw';
import sunSvg from '@phosphor-icons/core/assets/duotone/sun-duotone.svg?raw';
import moonSvg from '@phosphor-icons/core/assets/duotone/moon-stars-duotone.svg?raw';
import githubSvg from '@phosphor-icons/core/assets/duotone/github-logo-duotone.svg?raw';
import externalSvg from '@phosphor-icons/core/assets/duotone/arrow-square-out-duotone.svg?raw';
import arrowRightSvg from '@phosphor-icons/core/assets/duotone/arrow-right-duotone.svg?raw';
import chevronDownSvg from '@phosphor-icons/core/assets/duotone/caret-down-duotone.svg?raw';
import infoSvg from '@phosphor-icons/core/assets/duotone/info-duotone.svg?raw';
import warningSvg from '@phosphor-icons/core/assets/duotone/warning-duotone.svg?raw';
import playSvg from '@phosphor-icons/core/assets/duotone/play-duotone.svg?raw';
import pauseSvg from '@phosphor-icons/core/assets/duotone/pause-duotone.svg?raw';
import prevSvg from '@phosphor-icons/core/assets/duotone/skip-back-duotone.svg?raw';
import nextSvg from '@phosphor-icons/core/assets/duotone/skip-forward-duotone.svg?raw';
import searchSvg from '@phosphor-icons/core/assets/duotone/magnifying-glass-duotone.svg?raw';
import menuSvg from '@phosphor-icons/core/assets/duotone/list-duotone.svg?raw';
import closeSvg from '@phosphor-icons/core/assets/duotone/x-duotone.svg?raw';
import eyeOffSvg from '@phosphor-icons/core/assets/duotone/eye-slash-duotone.svg?raw';
import wifiOffSvg from '@phosphor-icons/core/assets/duotone/wifi-slash-duotone.svg?raw';
import sparklesSvg from '@phosphor-icons/core/assets/duotone/sparkle-duotone.svg?raw';
import globeSvg from '@phosphor-icons/core/assets/duotone/globe-hemisphere-west-duotone.svg?raw';
import layoutSvg from '@phosphor-icons/core/assets/duotone/layout-duotone.svg?raw';
import gaugeSvg from '@phosphor-icons/core/assets/duotone/gauge-duotone.svg?raw';
import waveformSvg from '@phosphor-icons/core/assets/duotone/waveform-duotone.svg?raw';
import featherSvg from '@phosphor-icons/core/assets/duotone/feather-duotone.svg?raw';
import lockSvg from '@phosphor-icons/core/assets/duotone/lock-key-duotone.svg?raw';
import heartSvg from '@phosphor-icons/core/assets/duotone/heart-duotone.svg?raw';
import coffeeSvg from '@phosphor-icons/core/assets/duotone/coffee-duotone.svg?raw';
import paypalSvg from '@phosphor-icons/core/assets/duotone/paypal-logo-duotone.svg?raw';
import broadcastSvg from '@phosphor-icons/core/assets/duotone/broadcast-duotone.svg?raw';

export type IconName =
  | 'download'
  | 'palette'
  | 'book'
  | 'shield'
  | 'shield-off'
  | 'music'
  | 'layers'
  | 'island'
  | 'desktop'
  | 'taskbar'
  | 'cpu'
  | 'code'
  | 'copy'
  | 'check'
  | 'sun'
  | 'moon'
  | 'github'
  | 'external'
  | 'arrow-right'
  | 'chevron-down'
  | 'info'
  | 'warning'
  | 'play'
  | 'pause'
  | 'prev'
  | 'next'
  | 'search'
  | 'menu'
  | 'close'
  | 'eye-off'
  | 'wifi-off'
  | 'sparkles'
  | 'globe'
  | 'layout'
  | 'gauge'
  | 'waveform'
  | 'feather'
  | 'lock'
  | 'heart'
  | 'coffee'
  | 'paypal'
  | 'broadcast'
  | 'windows';

function inner(svg: string): string {
  return svg
    .replace(/^<svg[^>]*>/i, '')
    .replace(/<\/svg>\s*$/i, '')
    .trim();
}

export interface IconEntry {
  viewBox: string;
  body: string;
}

const ph = (svg: string): IconEntry => ({ viewBox: '0 0 256 256', body: inner(svg) });

export const ICONS: Record<IconName, IconEntry> = {
  download: ph(downloadSvg),
  palette: ph(paletteSvg),
  book: ph(bookSvg),
  shield: ph(shieldSvg),
  'shield-off': ph(shieldOffSvg),
  music: ph(musicSvg),
  layers: ph(layersSvg),
  island: ph(islandSvg),
  desktop: ph(desktopSvg),
  taskbar: ph(taskbarSvg),
  cpu: ph(cpuSvg),
  code: ph(codeSvg),
  copy: ph(copySvg),
  check: ph(checkSvg),
  sun: ph(sunSvg),
  moon: ph(moonSvg),
  github: ph(githubSvg),
  external: ph(externalSvg),
  'arrow-right': ph(arrowRightSvg),
  'chevron-down': ph(chevronDownSvg),
  info: ph(infoSvg),
  warning: ph(warningSvg),
  play: ph(playSvg),
  pause: ph(pauseSvg),
  prev: ph(prevSvg),
  next: ph(nextSvg),
  search: ph(searchSvg),
  menu: ph(menuSvg),
  close: ph(closeSvg),
  'eye-off': ph(eyeOffSvg),
  'wifi-off': ph(wifiOffSvg),
  sparkles: ph(sparklesSvg),
  globe: ph(globeSvg),
  layout: ph(layoutSvg),
  gauge: ph(gaugeSvg),
  waveform: ph(waveformSvg),
  feather: ph(featherSvg),
  lock: ph(lockSvg),
  heart: ph(heartSvg),
  coffee: ph(coffeeSvg),
  paypal: ph(paypalSvg),
  broadcast: ph(broadcastSvg),
  // Crisp Windows 11 4-pane grid mark
  windows: {
    viewBox: '0 0 24 24',
    body: '<path d="M3 3.75A.75.75 0 0 1 3.75 3h7.5v8.25H3V3.75Zm9.75-.75h7.5a.75.75 0 0 1 .75.75v7.5h-8.25V3ZM3 12.75h8.25V21h-7.5a.75.75 0 0 1-.75-.75v-7.5Zm9.75 0H21v7.5a.75.75 0 0 1-.75.75h-7.5v-8.25Z"/>',
  },
};
