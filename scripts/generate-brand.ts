/**
 * Generates favicon set and the default OG image into /public.
 * Run: node scripts/generate-brand.ts   (Node ≥ 22.18, uses sharp + playwright for OG)
 */
import { writeFileSync, readFileSync } from 'node:fs';
import { densityPaths, MONOGRAM } from '../src/lib/curve.ts';
import sharp from 'sharp';

const pub = new URL('../public/', import.meta.url);
const g = densityPaths(MONOGRAM);

const icon = (bg: string, fg: string, accent: string, pad = 0) => {
  const s = 32 + pad * 2;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${-pad} ${-pad} ${s} ${s}">
  <rect x="${-pad}" y="${-pad}" width="${s}" height="${s}" rx="${pad ? 0 : 6}" fill="${bg}"/>
  <path d="${g.leftTail}" fill="${fg}" fill-opacity="0.16"/>
  <path d="${g.tail}" fill="${accent}"/>
  <path d="${g.line}" fill="none" stroke="${fg}" stroke-width="1.9" stroke-linejoin="round" stroke-linecap="round"/>
  <path d="M2 25.5 H30" stroke="${fg}" stroke-width="1.3" stroke-linecap="round"/>
</svg>`;
};

// SVG favicon adapts to the browser theme.
const favicon = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32">
  <style>
    .bg{fill:#F7F5F0}.fg{stroke:#1B2A4A}.lt{fill:#1B2A4A}.ac{fill:#C9A84C}
    @media (prefers-color-scheme: dark){.bg{fill:#1B2A4A}.fg{stroke:#F7F5F0}.lt{fill:#F7F5F0}}
  </style>
  <rect class="bg" width="32" height="32" rx="6"/>
  <path class="lt" d="${g.leftTail}" fill-opacity="0.16"/>
  <path class="ac" d="${g.tail}"/>
  <path class="fg" d="${g.line}" fill="none" stroke-width="1.9" stroke-linejoin="round" stroke-linecap="round"/>
  <path class="fg" d="M2 25.5 H30" stroke-width="1.3" stroke-linecap="round"/>
</svg>`;
writeFileSync(new URL('favicon.svg', pub), favicon);

const light = icon('#F7F5F0', '#1B2A4A', '#C9A84C');
const maskable = icon('#1B2A4A', '#F7F5F0', '#C9A84C', 6);
await sharp(Buffer.from(light), { density: 600 }).resize(32, 32).png().toFile(new URL('favicon-32.png', pub).pathname);
await sharp(Buffer.from(light), { density: 1200 }).resize(180, 180).flatten({ background: '#F7F5F0' }).png().toFile(new URL('apple-touch-icon.png', pub).pathname);
await sharp(Buffer.from(light), { density: 1200 }).resize(192, 192).png().toFile(new URL('icon-192.png', pub).pathname);
await sharp(Buffer.from(light), { density: 2400 }).resize(512, 512).png().toFile(new URL('icon-512.png', pub).pathname);
await sharp(Buffer.from(maskable), { density: 2400 }).resize(512, 512).png().toFile(new URL('icon-maskable-512.png', pub).pathname);
await sharp(Buffer.from(light), { density: 600 }).resize(48, 48).toFormat('png').toFile(new URL('../scripts/.favicon-48.png', import.meta.url).pathname);
// favicon.ico: PNG-in-ICO container (supported by all modern browsers)
const png48 = readFileSync(new URL('../scripts/.favicon-48.png', import.meta.url));
const header = Buffer.alloc(22);
header.writeUInt16LE(0, 0); header.writeUInt16LE(1, 2); header.writeUInt16LE(1, 4);
header.writeUInt8(48, 6); header.writeUInt8(48, 7); header.writeUInt8(0, 8); header.writeUInt8(0, 9);
header.writeUInt16LE(1, 10); header.writeUInt16LE(32, 12);
header.writeUInt32LE(png48.length, 14); header.writeUInt32LE(22, 18);
writeFileSync(new URL('favicon.ico', pub), Buffer.concat([header, png48]));

// OG image via Playwright so it uses the real brand fonts.
const { createRequire } = await import('node:module');
const { chromium } = createRequire(import.meta.url)('playwright');
const fontUrl = (f: string) =>
  'data:font/woff2;base64,' + readFileSync(new URL(`../src/assets/fonts/${f}.woff2`, import.meta.url)).toString('base64');
const q = 1.96; // 97.5% quantile: both 2.5% tails shaded, as on the book cover
const og = densityPaths({ width: 1200, height: 630, baseline: 470, top: 170, left: 680, right: 1150, zMin: -3.4, zMax: 3.4, tailFrom: q, leftTailTo: -q, pdf: 'normal', samples: 200 });
const html = `<!doctype html><html><head><style>
@font-face{font-family:S;src:url(${fontUrl('source-serif-4-latin-600-normal')})}
@font-face{font-family:P;src:url(${fontUrl('ibm-plex-sans-latin-400-normal')})}
@font-face{font-family:M;src:url(${fontUrl('ibm-plex-mono-latin-400-normal')})}
body{margin:0;width:1200px;height:630px;background:#F7F5F0;color:#1B2A4A;position:relative;overflow:hidden;
background-image:linear-gradient(rgba(27,42,74,.05) 1px,transparent 1px),linear-gradient(90deg,rgba(27,42,74,.05) 1px,transparent 1px);background-size:30px 30px}
.top{position:absolute;left:72px;top:64px;display:flex;align-items:center;gap:16px;font:600 34px S}
.top span{color:#3B4763;font-weight:400}
h1{position:absolute;left:72px;top:160px;width:590px;margin:0;font:600 46px/1.12 S;letter-spacing:-.01em}
.lab{position:absolute;left:72px;bottom:64px;font:500 18px M;letter-spacing:.14em;color:#7D6318;text-transform:uppercase}
.rule{position:absolute;left:72px;right:72px;bottom:110px;border-top:2px solid #C9A84C}
svg.c{position:absolute;left:0;top:0}
</style></head><body>
<div class="top">${icon('transparent', '#1B2A4A', '#C9A84C').replace('<svg ', '<svg width="56" height="56" ')}Tailwise<span>Risk</span></div>
<h1>Market risk, counterparty risk and regulatory capital. Modelled, validated and explained.</h1>
<svg class="c" width="1200" height="630"><path d="${og.leftTail}" fill="#1B2A4A" fill-opacity=".1"/><path d="${og.tail}" fill="#C9A84C" fill-opacity=".55"/><path d="${og.line}" fill="none" stroke="#1B2A4A" stroke-width="3"/>
<path d="M670 470.75H1160" stroke="#1B2A4A" stroke-width="1.5"/>
<path d="M${og.xOf(q)} 470V330" stroke="#1B2A4A" stroke-width="1.5" stroke-dasharray="5 5"/>
<text x="${og.xOf(q) + 10}" y="342" font-family="M" font-size="19" fill="#7D6318">97.5%</text></svg>
<div class="rule"></div>
<div class="lab">Analytics · Model validation · Advisory</div>
</body></html>`;
const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1200, height: 630 } });
await page.setContent(html, { waitUntil: 'load' });
await page.evaluate(() => document.fonts.ready);
await page.screenshot({ path: new URL('og-default.png', pub).pathname });
await browser.close();
console.log('brand assets written');
