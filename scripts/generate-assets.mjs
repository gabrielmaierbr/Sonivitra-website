import fs from 'node:fs/promises';
import path from 'node:path';
import sharp from 'sharp';

const ROOT = process.cwd();
const BRAND_DIR = path.resolve(ROOT, '..', 'Sonivitra-v4');
const PUBLIC_DIR = path.join(ROOT, 'public');
const IMAGES_DIR = path.join(PUBLIC_DIR, 'images');

await fs.mkdir(IMAGES_DIR, { recursive: true });

const symbolPath = path.join(BRAND_DIR, 'simbolo.png');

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

// 3. Generate minimalist 1200x630 Open Graph PNG (centered brand mark + Sonivitra wordmark)
const ogWidth = 1200;
const ogHeight = 630;
const logoSize = 236;
const logoLeft = Math.round((ogWidth - logoSize) / 2);
const logoTop = 122;

const ogLogo = await sharp(symbolPath)
  .resize(logoSize, logoSize, { kernel: sharp.kernel.lanczos3 })
  .png()
  .toBuffer();

const ogSvg = Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${ogWidth}" height="${ogHeight}" viewBox="0 0 ${ogWidth} ${ogHeight}">
  <defs>
    <radialGradient id="auroraGlow" cx="600" cy="240" r="340" gradientUnits="userSpaceOnUse">
      <stop offset="0%" stop-color="#5B45D6" stop-opacity="0.28"/>
      <stop offset="55%" stop-color="#3A3562" stop-opacity="0.10"/>
      <stop offset="100%" stop-color="#161722" stop-opacity="0"/>
    </radialGradient>
    <radialGradient id="iconShadow" cx="600" cy="248" r="150" gradientUnits="userSpaceOnUse">
      <stop offset="0%" stop-color="#0A0B14" stop-opacity="0.65"/>
      <stop offset="70%" stop-color="#0A0B14" stop-opacity="0.22"/>
      <stop offset="100%" stop-color="#0A0B14" stop-opacity="0"/>
    </radialGradient>
  </defs>

  <rect width="${ogWidth}" height="${ogHeight}" fill="#161722"/>
  <rect width="${ogWidth}" height="${ogHeight}" fill="url(#auroraGlow)"/>
  <circle cx="600" cy="248" r="150" fill="url(#iconShadow)"/>

  <text
    x="600"
    y="474"
    text-anchor="middle"
    fill="#F5F4FA"
    font-family="Segoe UI Variable Display, Segoe UI, Arial, sans-serif"
    font-size="88"
    font-weight="600"
    letter-spacing="-1.6"
  >Sonivitra</text>
</svg>`);

await sharp(ogSvg)
  .composite([{ input: ogLogo, left: logoLeft, top: logoTop }])
  .png({ compressionLevel: 9 })
  .toFile(path.join(PUBLIC_DIR, 'og-image.png'));

console.log('Generated brand icons and minimalist og-image.png successfully.');
