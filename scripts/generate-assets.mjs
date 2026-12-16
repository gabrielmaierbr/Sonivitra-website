import fs from 'node:fs/promises';
import path from 'node:path';
import sharp from 'sharp';

const ROOT = process.cwd();
const BRAND_DIR = path.resolve(ROOT, '..', 'Sonivitra-v4');
const PUBLIC_DIR = path.join(ROOT, 'public');
const IMAGES_DIR = path.join(PUBLIC_DIR, 'images');

await fs.mkdir(IMAGES_DIR, { recursive: true });

const symbolPath = path.join(BRAND_DIR, 'simbolo.png');
const icoPath = path.join(BRAND_DIR, 'Sonivitra.ico');

// 1. Build lightweight multi-size favicon.ico (16, 32, 48 PNG-in-ICO)
async function buildIco(srcPath, sizes) {
  const frames = await Promise.all(
    sizes.map(async (size) => ({
      size,
      data: await sharp(srcPath).resize(size, size, { kernel: sharp.kernel.lanczos3 }).png({ compressionLevel: 9 }).toBuffer(),
    }))
  );
  const headerSize = 6 + frames.length * 16;
  let offset = headerSize;
  const header = Buffer.alloc(headerSize);
  header.writeUInt16LE(0, 0); // reserved
  header.writeUInt16LE(1, 2); // ICO
  header.writeUInt16LE(frames.length, 4);
  frames.forEach((f, i) => {
    const pos = 6 + i * 16;
    header.writeUInt8(f.size === 256 ? 0 : f.size, pos);
    header.writeUInt8(f.size === 256 ? 0 : f.size, pos + 1);
    header.writeUInt8(0, pos + 2); // colors
    header.writeUInt8(0, pos + 3); // reserved
    header.writeUInt16LE(1, pos + 4); // planes
    header.writeUInt16LE(32, pos + 6); // bpp
    header.writeUInt32LE(f.data.length, pos + 8);
    header.writeUInt32LE(offset, pos + 12);
    offset += f.data.length;
  });
  return Buffer.concat([header, ...frames.map((f) => f.data)]);
}

const icoBuf = await buildIco(symbolPath, [16, 32, 48]);
await fs.writeFile(path.join(PUBLIC_DIR, 'favicon.ico'), icoBuf);

// 2. Generate crisp PNG icons from official v4 symbol
await sharp(symbolPath)
  .resize(192, 192, { kernel: sharp.kernel.lanczos3 })
  .png({ compressionLevel: 9 })
  .toFile(path.join(PUBLIC_DIR, 'icon-192.png'));

await sharp(symbolPath)
  .resize(512, 512, { kernel: sharp.kernel.lanczos3 })
  .png({ compressionLevel: 9 })
  .toFile(path.join(PUBLIC_DIR, 'icon-512.png'));

await sharp(symbolPath)
  .resize(256, 256, { kernel: sharp.kernel.lanczos3 })
  .png({ compressionLevel: 9 })
  .toFile(path.join(IMAGES_DIR, 'simbolo-v4.png'));

// Apple touch icon: 180x180 opaque indigo background, no transparency
const appleBg = Buffer.from(
  `<svg xmlns="http://www.w3.org/2000/svg" width="180" height="180">
    <defs>
      <linearGradient id="g" x1="0" y1="0" x2="180" y2="180" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stop-color="#3E74F2"/>
        <stop offset="50%" stop-color="#2224C9"/>
        <stop offset="100%" stop-color="#6112CF"/>
      </linearGradient>
    </defs>
    <rect width="180" height="180" fill="url(#g)"/>
  </svg>`
);
const appleSymbol = await sharp(symbolPath).resize(152, 152).png().toBuffer();
await sharp(appleBg)
  .composite([{ input: appleSymbol, left: 14, top: 14 }])
  .flatten({ background: '#161722' })
  .png({ compressionLevel: 9 })
  .toFile(path.join(PUBLIC_DIR, 'apple-touch-icon.png'));

// Maskable icon: 512x512 with 20% safe margin (inner symbol ~312x312)
const maskableBg = Buffer.from(
  `<svg xmlns="http://www.w3.org/2000/svg" width="512" height="512">
    <defs>
      <linearGradient id="g" x1="0" y1="0" x2="512" y2="512" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stop-color="#3A3562"/>
        <stop offset="50%" stop-color="#1D1E34"/>
        <stop offset="100%" stop-color="#161722"/>
      </linearGradient>
    </defs>
    <rect width="512" height="512" fill="url(#g)"/>
  </svg>`
);
const maskableSymbol = await sharp(symbolPath).resize(312, 312).png().toBuffer();
await sharp(maskableBg)
  .composite([{ input: maskableSymbol, left: 100, top: 100 }])
  .png({ compressionLevel: 9 })
  .toFile(path.join(PUBLIC_DIR, 'icon-maskable-512.png'));

// 3. Generate localized 1200x630 Open Graph PNGs (safe margin >= 60px, < 300 KB)
const ogConfigs = [
  {
    file: 'og-pt.png',
    kicker: 'WINDOWS 11 · RUST NATIVO · GPLv3',
    headline: 'Sua música viva',
    headline2: 'na área de trabalho',
    sub1: 'Widgets independentes, ilhas dinâmicas,',
    sub2: 'letra por sílaba e espectro em tempo real.',
    pillText: 'Deixa o dia amanhecer',
  },
  {
    file: 'og-en.png',
    kicker: 'WINDOWS 11 · NATIVE RUST · GPLv3',
    headline: 'Your music alive',
    headline2: 'on the desktop',
    sub1: 'Independent widgets, dynamic islands,',
    sub2: 'syllable-synced lyrics, and real-time spectrum.',
    pillText: 'Let the morning rise',
  },
  {
    file: 'og-es.png',
    kicker: 'WINDOWS 11 · RUST NATIVO · GPLv3',
    headline: 'Tu música viva',
    headline2: 'en el escritorio',
    sub1: 'Widgets independientes, islas dinámicas,',
    sub2: 'letra por sílaba y espectro en tiempo real.',
    pillText: 'Deja que amanezca el día',
  },
];

const ogLogo = await sharp(symbolPath).resize(88, 88).png().toBuffer();

for (const cfg of ogConfigs) {
  const svg = Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630" viewBox="0 0 1200 630">
    <defs>
      <linearGradient id="bg" x1="0" y1="0" x2="1200" y2="630" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stop-color="#1E1C36"/>
        <stop offset="52%" stop-color="#161722"/>
        <stop offset="100%" stop-color="#1A1D35"/>
      </linearGradient>
      <radialGradient id="glow1" cx="160" cy="90" r="460" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stop-color="#4A428A" stop-opacity="0.72"/>
        <stop offset="100%" stop-color="#161722" stop-opacity="0"/>
      </radialGradient>
      <radialGradient id="glow2" cx="1020" cy="540" r="420" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stop-color="#5B45D6" stop-opacity="0.42"/>
        <stop offset="100%" stop-color="#161722" stop-opacity="0"/>
      </radialGradient>
      <linearGradient id="sceneSky" x1="0" y1="0" x2="0" y2="210" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stop-color="#151038"/>
        <stop offset="55%" stop-color="#462A78"/>
        <stop offset="100%" stop-color="#E07E9C"/>
      </linearGradient>
      <linearGradient id="sceneWater" x1="0" y1="210" x2="0" y2="300" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stop-color="#3B2866"/>
        <stop offset="100%" stop-color="#140F2E"/>
      </linearGradient>
      <clipPath id="cardClip">
        <rect x="690" y="138" width="430" height="354" rx="22"/>
      </clipPath>
    </defs>

    <rect width="1200" height="630" fill="url(#bg)"/>
    <rect width="1200" height="630" fill="url(#glow1)"/>
    <rect width="1200" height="630" fill="url(#glow2)"/>

    <!-- Brand label beside composited symbol -->
    <text x="192" y="136" fill="#FFFFFF" font-family="Segoe UI, Arial, sans-serif" font-size="38" font-weight="600" letter-spacing="-0.5">Sonivitra</text>
    <text x="192" y="164" fill="#C6B4FF" font-family="Segoe UI, Arial, sans-serif" font-size="14" font-weight="600" letter-spacing="1.6">${cfg.kicker}</text>

    <!-- Headline -->
    <text x="80" y="276" fill="#FFFFFF" font-family="Segoe UI, Arial, sans-serif" font-size="58" font-weight="700" letter-spacing="-1.2">${cfg.headline}</text>
    <text x="80" y="344" fill="#C6B4FF" font-family="Segoe UI, Arial, sans-serif" font-size="58" font-weight="700" letter-spacing="-1.2">${cfg.headline2}</text>

    <!-- Subtitle -->
    <text x="80" y="408" fill="#A9AABC" font-family="Segoe UI, Arial, sans-serif" font-size="22" font-weight="400">${cfg.sub1}</text>
    <text x="80" y="440" fill="#A9AABC" font-family="Segoe UI, Arial, sans-serif" font-size="22" font-weight="400">${cfg.sub2}</text>

    <!-- URL pill -->
    <rect x="80" y="490" width="290" height="44" rx="22" fill="#21222C" stroke="#373654" stroke-width="1.5"/>
    <text x="106" y="518" fill="#E6E1FF" font-family="Segoe UI, Arial, sans-serif" font-size="18" font-weight="500">sonivitra.gmaier.com.br</text>

    <!-- Right preview panel with Aurora scenery + Island + Widget -->
    <g clip-path="url(#cardClip)">
      <g transform="translate(690, 138)">
        <rect width="430" height="214" fill="url(#sceneSky)"/>
        <circle cx="294" cy="192" r="24" fill="#FFE1B8"/>
        <polygon fill="#5A3A7E" points="0,216 0,162 56,124 114,154 172,108 232,148 294,132 368,168 430,140 430,216"/>
        <polygon fill="#2E1F52" points="0,216 0,184 52,164 110,188 164,152 224,196 314,182 378,198 430,174 430,216"/>
        <rect y="210" width="430" height="144" fill="url(#sceneWater)"/>
        <rect x="234" y="226" width="120" height="3" rx="1.5" fill="#FFC28A" opacity="0.55"/>
        <rect x="258" y="242" width="72" height="3" rx="1.5" fill="#FFC28A" opacity="0.38"/>

        <!-- Collapsed Dynamic Island at top -->
        <rect x="75" y="18" width="280" height="36" rx="18" fill="#0D0E16" fill-opacity="0.94" stroke="#FFFFFF" stroke-opacity="0.14"/>
        <rect x="85" y="24" width="24" height="24" rx="12" fill="#E07E9C"/>
        <text x="120" y="41" fill="#F5F3FF" font-family="Segoe UI, Arial, sans-serif" font-size="13" font-weight="600">${cfg.pillText}</text>
        <g fill="#C6B4FF">
          <rect x="314" y="31" width="3" height="10" rx="1.5"/>
          <rect x="320" y="27" width="3" height="18" rx="1.5"/>
          <rect x="326" y="30" width="3" height="12" rx="1.5"/>
          <rect x="332" y="28" width="3" height="16" rx="1.5"/>
          <rect x="338" y="32" width="3" height="8" rx="1.5"/>
        </g>

        <!-- Main Widget mockup -->
        <rect x="28" y="102" width="374" height="156" rx="18" fill="#171824" fill-opacity="0.92" stroke="#FFFFFF" stroke-opacity="0.14"/>
        <rect x="46" y="120" width="108" height="108" rx="14" fill="url(#sceneSky)"/>
        <circle cx="118" cy="188" r="14" fill="#FFE1B8"/>
        <polygon fill="#2E1F52" points="46,228 46,200 76,184 106,204 134,186 154,202 154,228"/>
        <text x="172" y="148" fill="#FFFFFF" font-family="Segoe UI, Arial, sans-serif" font-size="20" font-weight="700">Horizonte</text>
        <text x="172" y="172" fill="#A9AABC" font-family="Segoe UI, Arial, sans-serif" font-size="14" font-weight="400">Lia Vértice</text>
        <!-- Spectrum bars -->
        <g fill="#C6B4FF">
          <rect x="172" y="206" width="6" height="18" rx="3"/>
          <rect x="182" y="196" width="6" height="28" rx="3"/>
          <rect x="192" y="188" width="6" height="36" rx="3"/>
          <rect x="202" y="200" width="6" height="24" rx="3"/>
          <rect x="212" y="184" width="6" height="40" rx="3"/>
          <rect x="222" y="192" width="6" height="32" rx="3"/>
          <rect x="232" y="204" width="6" height="20" rx="3"/>
          <rect x="242" y="190" width="6" height="34" rx="3"/>
          <rect x="252" y="198" width="6" height="26" rx="3"/>
          <rect x="262" y="208" width="6" height="16" rx="3"/>
          <rect x="272" y="194" width="6" height="30" rx="3"/>
          <rect x="282" y="202" width="6" height="22" rx="3"/>
          <rect x="292" y="210" width="6" height="14" rx="3"/>
        </g>
        <!-- Progress bar -->
        <rect x="46" y="240" width="338" height="4" rx="2" fill="#FFFFFF" fill-opacity="0.16"/>
        <rect x="46" y="240" width="210" height="4" rx="2" fill="#C6B4FF"/>
      </g>
    </g>
    <rect x="690" y="138" width="430" height="354" rx="22" fill="none" stroke="#FFFFFF" stroke-opacity="0.14" stroke-width="1.5"/>
  </svg>`);

  await sharp(svg)
    .composite([{ input: ogLogo, left: 80, top: 88 }])
    .png({ compressionLevel: 9, palette: true })
    .toFile(path.join(PUBLIC_DIR, cfg.file));
}

console.log('Generated brand icons and localized OG images successfully.');
