import fs from "node:fs";
import path from "node:path";
import sharp from "sharp";

const ROOT_DIR = process.cwd();

// Centered GaavConnect pin mark in a 256x256 square canvas
const gaavConnectPinSvg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 256 256" width="256" height="256">
  <defs>
    <linearGradient id="pinGrad" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="#7fa943"/>
      <stop offset="100%" stop-color="#174b35"/>
    </linearGradient>
    <linearGradient id="fieldGrad" x1="0" y1="0" x2="0" y2="1">
      <stop stop-color="#d8ed91"/>
      <stop offset="100%" stop-color="#76a84c"/>
    </linearGradient>
    <clipPath id="landClip">
      <circle cx="113" cy="103" r="75"/>
    </clipPath>
  </defs>
  <g transform="translate(15 9)">
    <path d="M113 232C92 203 24 142 24 94a89 89 0 1 1 178 0c0 48-68 109-89 138Z" fill="url(#pinGrad)"/>
    <circle cx="113" cy="96" r="78" fill="#fffdf4"/>
    <g clip-path="url(#landClip)">
      <rect x="30" y="20" width="166" height="160" fill="#fff0cc"/>
      <circle cx="146" cy="59" r="22" fill="#f39a35"/>
      <path d="M23 107 73 62l32 31 27-19 70 45v73H23Z" fill="#a6c86a"/>
      <path d="M22 124 67 91l35 24 34-20 67 41v54H22Z" fill="#54884b"/>
      <path d="M20 146Q70 116 104 143T205 130v63H20Z" fill="url(#fieldGrad)"/>
      <path d="M43 181Q79 148 113 153t79-22" fill="none" stroke="#f8edc8" stroke-width="11" stroke-linecap="round"/>
      <path d="M43 181Q79 148 113 153t79-22" fill="none" stroke="#fffaf0" stroke-width="5" stroke-linecap="round"/>
      <g fill="#fff8e8" stroke="#9a603a" stroke-width="2">
        <path d="M44 131h23v17H44Z"/><path d="m40 132 15-12 16 12Z" fill="#b9663b"/>
        <path d="M82 143h19v14H82Z"/><path d="m79 144 12-10 13 10Z" fill="#b9663b"/>
        <path d="M145 129h27v19h-27Z"/><path d="m141 130 17-13 18 13Z" fill="#b9663b"/>
      </g>
      <g stroke="#174b35" stroke-width="3" stroke-linecap="round">
        <path d="M57 124v-16m0 6-9-7m9 4 8-8"/>
        <path d="M129 129v-20m0 7-8-8m8 4 8-9"/>
      </g>
      <g fill="#174b35">
        <circle cx="48" cy="106" r="7"/>
        <circle cx="62" cy="103" r="8"/>
        <circle cx="135" cy="108" r="8"/>
        <circle cx="123" cy="112" r="6"/>
      </g>
      <path d="M154 80q8-12 17-2q-10 0-17 2Zm12 8q7-9 14-1q-8 0-14 1Z" fill="#174b35"/>
    </g>
    <path d="M55 198q21 5 35 27q-30-8-39-25q-2-5 4-2Zm88-4q-21 7-27 31q27-12 31-29q1-5-4-2Z" fill="#a8ca57"/>
  </g>
</svg>`;

// High-contrast app icon with rich forest background for Apple and PWA
const appleIconSvg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 256 256" width="256" height="256">
  <defs>
    <linearGradient id="appleBg" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="#0e2a1e"/>
      <stop offset="100%" stop-color="#081811"/>
    </linearGradient>
    <linearGradient id="pinGrad" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="#8bc34a"/>
      <stop offset="100%" stop-color="#1b5e20"/>
    </linearGradient>
    <linearGradient id="fieldGrad" x1="0" y1="0" x2="0" y2="1">
      <stop stop-color="#d8ed91"/>
      <stop offset="100%" stop-color="#76a84c"/>
    </linearGradient>
    <clipPath id="landClip">
      <circle cx="113" cy="103" r="75"/>
    </clipPath>
  </defs>
  <rect width="256" height="256" rx="56" fill="url(#appleBg)"/>
  <g transform="translate(15 9)">
    <path d="M113 232C92 203 24 142 24 94a89 89 0 1 1 178 0c0 48-68 109-89 138Z" fill="url(#pinGrad)"/>
    <circle cx="113" cy="96" r="78" fill="#fffdf4"/>
    <g clip-path="url(#landClip)">
      <rect x="30" y="20" width="166" height="160" fill="#fff0cc"/>
      <circle cx="146" cy="59" r="22" fill="#f39a35"/>
      <path d="M23 107 73 62l32 31 27-19 70 45v73H23Z" fill="#a6c86a"/>
      <path d="M22 124 67 91l35 24 34-20 67 41v54H22Z" fill="#54884b"/>
      <path d="M20 146Q70 116 104 143T205 130v63H20Z" fill="url(#fieldGrad)"/>
      <path d="M43 181Q79 148 113 153t79-22" fill="none" stroke="#f8edc8" stroke-width="11" stroke-linecap="round"/>
      <path d="M43 181Q79 148 113 153t79-22" fill="none" stroke="#fffaf0" stroke-width="5" stroke-linecap="round"/>
      <g fill="#fff8e8" stroke="#9a603a" stroke-width="2">
        <path d="M44 131h23v17H44Z"/><path d="m40 132 15-12 16 12Z" fill="#b9663b"/>
        <path d="M82 143h19v14H82Z"/><path d="m79 144 12-10 13 10Z" fill="#b9663b"/>
        <path d="M145 129h27v19h-27Z"/><path d="m141 130 17-13 18 13Z" fill="#b9663b"/>
      </g>
      <g stroke="#174b35" stroke-width="3" stroke-linecap="round">
        <path d="M57 124v-16m0 6-9-7m9 4 8-8"/>
        <path d="M129 129v-20m0 7-8-8m8 4 8-9"/>
      </g>
      <g fill="#174b35">
        <circle cx="48" cy="106" r="7"/>
        <circle cx="62" cy="103" r="8"/>
        <circle cx="135" cy="108" r="8"/>
        <circle cx="123" cy="112" r="6"/>
      </g>
      <path d="M154 80q8-12 17-2q-10 0-17 2Zm12 8q7-9 14-1q-8 0-14 1Z" fill="#174b35"/>
    </g>
    <path d="M55 198q21 5 35 27q-30-8-39-25q-2-5 4-2Zm88-4q-21 7-27 31q27-12 31-29q1-5-4-2Z" fill="#a8ca57"/>
  </g>
</svg>`;

function buildIco(pngBuffers, sizes) {
  const count = sizes.length;
  const headerLen = 6;
  const dirEntryLen = 16;
  let offset = headerLen + dirEntryLen * count;

  const header = Buffer.alloc(headerLen);
  header.writeUInt16LE(0, 0); // reserved
  header.writeUInt16LE(1, 2); // type 1 = icon
  header.writeUInt16LE(count, 4); // number of icons

  const entries = [];
  for (let i = 0; i < count; i++) {
    const size = sizes[i];
    const buf = pngBuffers[i];
    const entry = Buffer.alloc(dirEntryLen);
    entry.writeUInt8(size >= 256 ? 0 : size, 0); // width
    entry.writeUInt8(size >= 256 ? 0 : size, 1); // height
    entry.writeUInt8(0, 2); // colors
    entry.writeUInt8(0, 3); // reserved
    entry.writeUInt16LE(1, 4); // color planes
    entry.writeUInt16LE(32, 6); // bits per pixel
    entry.writeUInt32LE(buf.length, 8); // image size in bytes
    entry.writeUInt32LE(offset, 12); // image offset in file
    entries.push(entry);
    offset += buf.length;
  }

  return Buffer.concat([header, ...entries, ...pngBuffers]);
}

async function main() {
  console.log("🎨 Generating GaavConnect brand icons for Google & modern browsers...");

  const pinSvgBuffer = Buffer.from(gaavConnectPinSvg);
  const appleSvgBuffer = Buffer.from(appleIconSvg);

  // 1. Write vector SVGs
  fs.writeFileSync(path.join(ROOT_DIR, "app/icon.svg"), gaavConnectPinSvg);
  fs.writeFileSync(path.join(ROOT_DIR, "public/icon.svg"), gaavConnectPinSvg);
  console.log("✔ app/icon.svg & public/icon.svg created");

  // 2. Generate standard PNG icons
  const png48 = await sharp(pinSvgBuffer).resize(48, 48).png().toBuffer();
  fs.writeFileSync(path.join(ROOT_DIR, "public/favicon-48x48.png"), png48);
  console.log("✔ public/favicon-48x48.png created (Googlebot exact 48px)");

  const png96 = await sharp(pinSvgBuffer).resize(96, 96).png().toBuffer();
  fs.writeFileSync(path.join(ROOT_DIR, "public/favicon-96x96.png"), png96);
  console.log("✔ public/favicon-96x96.png created (96px)");

  const png192 = await sharp(pinSvgBuffer).resize(192, 192).png().toBuffer();
  fs.writeFileSync(path.join(ROOT_DIR, "public/favicon-192x192.png"), png192);
  console.log("✔ public/favicon-192x192.png created (192px Android/PWA)");

  const png512 = await sharp(pinSvgBuffer).resize(512, 512).png().toBuffer();
  fs.writeFileSync(path.join(ROOT_DIR, "public/logo-512x512.png"), png512);
  console.log("✔ public/logo-512x512.png created (512px Google Knowledge Graph / Schema)");

  // 3. Apple Touch Icon & app/apple-icon.png
  const apple180 = await sharp(appleSvgBuffer).resize(180, 180).png().toBuffer();
  fs.writeFileSync(path.join(ROOT_DIR, "public/apple-touch-icon.png"), apple180);
  fs.writeFileSync(path.join(ROOT_DIR, "app/apple-icon.png"), apple180);
  console.log("✔ public/apple-touch-icon.png & app/apple-icon.png created (180px Apple/iOS)");

  // 4. Generate multi-resolution .ico containing 16x16, 32x32, 48x48
  const ico16 = await sharp(pinSvgBuffer).resize(16, 16).png().toBuffer();
  const ico32 = await sharp(pinSvgBuffer).resize(32, 32).png().toBuffer();
  const ico48 = await sharp(pinSvgBuffer).resize(48, 48).png().toBuffer();
  const icoBuffer = buildIco([ico16, ico32, ico48], [16, 32, 48]);

  fs.writeFileSync(path.join(ROOT_DIR, "app/favicon.ico"), icoBuffer);
  fs.writeFileSync(path.join(ROOT_DIR, "public/favicon.ico"), icoBuffer);
  console.log("✔ app/favicon.ico & public/favicon.ico replaced with GaavConnect multi-res ICO!");

  console.log("\n🎉 All brand icons generated successfully!");
}

main().catch((err) => {
  console.error("Error generating brand icons:", err);
  process.exit(1);
});
