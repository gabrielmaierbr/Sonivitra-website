import fs from 'node:fs/promises';
import path from 'node:path';

const ROOT = process.cwd();
const PROG_DIR = path.resolve(ROOT, '..', 'Sonivitra Programa');
const CATALOG_RS = path.join(PROG_DIR, 'crates', 'storage', 'src', 'portable', 'catalog.rs');
const PRESETS_SRC = path.join(PROG_DIR, 'crates', 'storage', 'presets');
const I18N_SRC = path.join(PROG_DIR, 'app', 'i18n');

const PUBLIC_PRESETS = path.join(ROOT, 'public', 'presets');
const OUT_JSON = path.join(ROOT, 'src', 'data', 'presets-catalog.json');

function parseI18nToml(content) {
  const map = {};
  const re = /^"([^"]+)"\s*=\s*"((?:[^"\\]|\\.)*)"\s*$/gm;
  let m;
  while ((m = re.exec(content)) !== null) {
    map[m[1]] = m[2].replace(/\\"/g, '"').replace(/\\\\/g, '\\');
  }
  return map;
}

function extractArray(source, constName) {
  const startIdx = source.indexOf(`const ${constName}:`);
  if (startIdx === -1) throw new Error(`Could not find ${constName} in catalog.rs`);
  const bracketStart = source.indexOf('= [', startIdx);
  const bracketEnd = source.indexOf('];', bracketStart);
  const block = source.slice(bracketStart, bracketEnd + 2);

  const items = [];
  const tupleRe = /\(\s*"([^"]+)"\s*,\s*"([^"]+)"\s*,\s*include_str!\("([^"]+)"\)\s*,?\s*\)/g;
  let m;
  while ((m = tupleRe.exec(block)) !== null) {
    items.push({
      key: m[1],
      group: m[2],
      relPath: m[3],
    });
  }
  return items;
}

function parseRsPreset(text) {
  const out = {};
  const lines = text.split(/\r?\n/);
  for (const raw of lines) {
    const line = raw.trim();
    if (!line.startsWith('pub const ')) continue;
    const m = /^pub const ([A-Z0-9_]+)\s*:\s*([^=]+?)\s*=\s*(.+?);$/.exec(line);
    if (!m) continue;
    const [, name, type, rawVal] = m;
    const t = type.trim();
    const v = rawVal.trim();

    if (t === 'bool') {
      out[name] = v === 'true';
    } else if (t === 'u32' || t === 'f32') {
      out[name] = Number(v);
    } else if (t === '&str') {
      out[name] = v.replace(/^"/, '').replace(/"$/, '');
    } else if (t.startsWith('[f32;')) {
      const nums = v
        .replace(/^\[/, '')
        .replace(/\]$/, '')
        .split(',')
        .map((n) => Number(n.trim()));
      out[name] = nums;
    }
  }
  return out;
}

function pickSummary(parsed, kind) {
  const num = (k, def) => (typeof parsed[k] === 'number' && !Number.isNaN(parsed[k]) ? parsed[k] : def);
  const bool = (k, def) => (typeof parsed[k] === 'boolean' ? parsed[k] : def);
  const str = (k, def) => (typeof parsed[k] === 'string' ? parsed[k] : def);
  const arr = (k, def) => (Array.isArray(parsed[k]) ? parsed[k] : def);

  const base = {
    version: num('SONIVITRA', 1),
    size: arr('SIZE', [392, 142]),
    uiTheme: str('UI_THEME', 'dark'),
    uiColors: str('UI_COLORS', 'cover'),
    uiControls: str('UI_CONTROLS', 'cover'),
    colors: {
      bg: str('COLOR_BACKGROUND', ''),
      text: str('COLOR_TEXT', ''),
      title: str('COLOR_TITLE', ''),
      artist: str('COLOR_ARTIST', ''),
      lyrics: str('COLOR_LYRICS', ''),
      highlight: str('COLOR_HIGHLIGHT', ''),
      spectrum: str('COLOR_SPECTRUM', ''),
      buttons: str('COLOR_BUTTONS', ''),
    },
    bg: {
      opacity: num('BG_OPACITY', 0.85),
      radius: num('BG_RADIUS', 16),
      shape: str('BG_SHAPE', 'rounded'),
    },
    cover: {
      visible: bool('COVER_VISIBLE', true),
      rect: arr('COVER_RECT', [14, 15, 112, 112]),
      shape: str('COVER_SHAPE', 'rounded'),
      radius: num('COVER_RADIUS', 12),
      ring: bool('COVER_RING', false),
      spin: bool('COVER_SPIN', false),
      glow: bool('COVER_GLOW', false),
      fx: str('FX_COVER', ''),
    },
    title: {
      visible: bool('TITLE_VISIBLE', true),
      rect: arr('TITLE_RECT', [140, 14, 238, 24]),
      size: num('TITLE_SIZE', 18),
      align: str('TITLE_ALIGN', 'left'),
      bold: bool('TITLE_BOLD', true),
    },
    artist: {
      visible: bool('ARTIST_VISIBLE', true),
      rect: arr('ARTIST_RECT', [140, 38, 238, 18]),
      size: num('ARTIST_SIZE', 13),
      align: str('ARTIST_ALIGN', 'left'),
    },
    lyrics: {
      visible: bool('LYRICS_VISIBLE', false),
      rect: arr('LYRICS_RECT', [140, 62, 238, 34]),
      size: num('LYRICS_SIZE', 16),
      align: str('LYRICS_ALIGN', 'left'),
      single: bool('LYRICS_SINGLE', true),
      fx: str('FX_LYRICS', ''),
    },
    spectrum: {
      visible: bool('SPECTRUM_VISIBLE', true),
      rect: arr('SPECTRUM_RECT', [140, 62, 238, 36]),
      style: str('SPECTRUM_STYLE', 'bars'),
      bands: num('SPECTRUM_BANDS', 24),
    },
    progress: {
      visible: bool('PROGRESS_VISIBLE', true),
      rect: arr('PROGRESS_RECT', [140, 102, 238, 28]),
      style: str('PROGRESS_STYLE', 'line'),
      times: bool('PROGRESS_TIMES', false),
      fx: str('FX_PROGRESS', ''),
    },
    buttons: {
      style: str('BUTTONS_STYLE', 'fluent'),
      prev: bool('PREVIOUS_VISIBLE', true) ? arr('PREVIOUS_RECT', [0, 0, 0, 0]) : null,
      play: bool('PLAY_VISIBLE', true) ? arr('PLAY_RECT', [0, 0, 0, 0]) : null,
      next: bool('NEXT_VISIBLE', true) ? arr('NEXT_RECT', [0, 0, 0, 0]) : null,
      fx: str('FX_BUTTONS', ''),
    },
    fxAccentA: str('FX_PROGRESS_A', '') || str('FX_LYRICS_A', '') || str('FX_COVER_A', '') || str('FX_BUTTONS_A', ''),
    fxAccentB: str('FX_PROGRESS_B', '') || str('FX_LYRICS_B', '') || str('FX_COVER_B', '') || str('FX_BUTTONS_B', ''),
  };

  if (kind === 'island') {
    base.island = {
      mode: str('ISLAND_MODE', 'line'),
      position: str('ISLAND_POSITION', 'top'),
      color: str('ISLAND_COLOR', 'black'),
      anim: str('ISLAND_ANIM', 'spring'),
      width: num('ISLAND_WIDTH', 1.15),
      roundness: num('ISLAND_ROUNDNESS', 1.0),
      opacity: num('ISLAND_COLLAPSED_OPACITY', 0.96),
      cover: bool('ISLAND_COVER', true),
      spectrum: bool('ISLAND_SPECTRUM', true),
      spectrumBars: num('ISLAND_SPECTRUM_BARS', 6),
      spectrumStyle: str('ISLAND_SPECTRUM_STYLE', 'pill'),
      lineText: bool('ISLAND_LINE_TEXT', true),
      lineCenter: bool('ISLAND_LINE_CENTER', true),
      textColor: str('ISLAND_TEXT_COLOR', ''),
      highlightColor: str('ISLAND_HIGHLIGHT_COLOR', ''),
      bubbleSize: num('ISLAND_BUBBLE_SIZE', 64),
      bubbleRing: bool('ISLAND_BUBBLE_RING', false),
      motion: str('FX_MOTION', ''),
    };
  }

  return base;
}

const [catalogSource, ptToml, enToml, esToml] = await Promise.all([
  fs.readFile(CATALOG_RS, 'utf8'),
  fs.readFile(path.join(I18N_SRC, 'pt-BR.toml'), 'utf8'),
  fs.readFile(path.join(I18N_SRC, 'en.toml'), 'utf8'),
  fs.readFile(path.join(I18N_SRC, 'es.toml'), 'utf8'),
]);

const i18nPt = parseI18nToml(ptToml);
const i18nEn = parseI18nToml(enToml);
const i18nEs = parseI18nToml(esToml);

const widgetEntries = extractArray(catalogSource, 'WIDGETS');
const islandEntries = extractArray(catalogSource, 'ISLANDS');

await fs.mkdir(path.join(PUBLIC_PRESETS, 'widgets'), { recursive: true });
await fs.mkdir(path.join(PUBLIC_PRESETS, 'islands'), { recursive: true });
await fs.mkdir(path.dirname(OUT_JSON), { recursive: true });

async function buildList(entries, kind) {
  const list = [];
  const subdir = kind === 'widget' ? 'widgets' : 'islands';

  for (const entry of entries) {
    const srcFile = path.resolve(PRESETS_SRC, entry.relPath.replace(/^\.\.\/\.\.\/presets\//, ''));
    const rsText = await fs.readFile(srcFile, 'utf8');
    const outFile = path.join(PUBLIC_PRESETS, subdir, `${entry.key}.rs`);
    await fs.writeFile(outFile, rsText, 'utf8');

    const parsed = parseRsPreset(rsText);
    const i18nKey = `catalog.${entry.key}`;

    list.push({
      key: entry.key,
      kind,
      group: entry.group,
      fileUrl: `/presets/${subdir}/${entry.key}.rs`,
      names: {
        pt: i18nPt[i18nKey] ?? parsed.NAME ?? entry.key,
        en: i18nEn[i18nKey] ?? parsed.NAME ?? entry.key,
        es: i18nEs[i18nKey] ?? parsed.NAME ?? entry.key,
      },
      spec: pickSummary(parsed, kind),
    });
  }
  return list;
}

const widgets = await buildList(widgetEntries, 'widget');
const islands = await buildList(islandEntries, 'island');

await fs.writeFile(OUT_JSON, JSON.stringify({ widgets, islands }, null, 2) + '\n', 'utf8');
console.log(`Synced ${widgets.length} widgets and ${islands.length} islands into public/presets/ and src/data/presets-catalog.json.`);
