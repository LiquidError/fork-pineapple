// Generate the app and site icons from one source image.
//
//   npm run icons
//
// Source: site/public/assets/fork-pineapple.png (transparent PNG).
// Outputs: electron/icon.png, public/fork-pineapple-icon.png,
//          site/public/assets/fork-pineapple-icon.png,
//          site/public/assets/apple-touch-icon.png,
//          site/public/assets/og.png
//
// The icon is a dark rounded square with the trimmed pineapple centred, so it
// reads on macOS, Windows and a browser tab. electron-builder turns the 1024px
// electron/icon.png into .icns and .ico at package time.
const fs = require('node:fs/promises');
const path = require('node:path');
const sharp = require('sharp');

const root = path.resolve(__dirname, '..');
const source = path.join(root, 'site', 'public', 'assets', 'fork-pineapple.png');
const electronIcon = path.join(root, 'electron', 'icon.png');
const appIcon = path.join(root, 'public', 'fork-pineapple-icon.png');
const siteIcon = path.join(root, 'site', 'public', 'assets', 'fork-pineapple-icon.png');
const touchIcon = path.join(root, 'site', 'public', 'assets', 'apple-touch-icon.png');
const ogImage = path.join(root, 'site', 'public', 'assets', 'og.png');

/** 1024px dark rounded square with the pineapple at 86% height. */
async function buildIcon() {
  const trimmed = await sharp(source)
    .trim({ background: { r: 0, g: 0, b: 0, alpha: 0 }, threshold: 1 })
    .toBuffer({ resolveWithObject: true });

  const pineapple = await sharp(trimmed.data)
    .resize({ height: 880, fit: 'inside', kernel: 'lanczos3' })
    .png()
    .toBuffer();

  const background = Buffer.from(`
    <svg width="1024" height="1024" viewBox="0 0 1024 1024" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stop-color="#1b2417"/>
          <stop offset="0.55" stop-color="#11150f"/>
          <stop offset="1" stop-color="#080908"/>
        </linearGradient>
        <radialGradient id="glow" cx="0.5" cy="0.38" r="0.65">
          <stop offset="0" stop-color="#f59e0b" stop-opacity="0.16"/>
          <stop offset="1" stop-color="#f59e0b" stop-opacity="0"/>
        </radialGradient>
      </defs>
      <rect width="1024" height="1024" rx="224" fill="url(#bg)"/>
      <rect width="1024" height="1024" rx="224" fill="url(#glow)"/>
      <rect x="10" y="10" width="1004" height="1004" rx="214" fill="none" stroke="#ffffff" stroke-opacity="0.07" stroke-width="2"/>
    </svg>
  `);

  const base = await sharp(background).png().toBuffer();
  return sharp(base)
    .composite([{ input: pineapple, gravity: 'center' }])
    .png()
    .toBuffer();
}

async function write(buf, file, size) {
  await fs.mkdir(path.dirname(file), { recursive: true });
  await sharp(buf).resize(size, size, { fit: 'cover', kernel: 'lanczos3' }).png().toFile(file);
}

async function buildOg(icon1024) {
  const icon = await sharp(icon1024).resize(360, 360, { fit: 'cover' }).png().toBuffer();
  const icon64 = icon.toString('base64');
  const svg = `
    <svg width="1200" height="630" viewBox="0 0 1200 630" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stop-color="#0d0f0c"/>
          <stop offset="1" stop-color="#080808"/>
        </linearGradient>
      </defs>
      <rect width="1200" height="630" fill="url(#bg)"/>
      <rect x="1" y="1" width="1198" height="628" fill="none" stroke="#ffffff" stroke-opacity="0.05" stroke-width="2"/>
      <image x="80" y="135" width="360" height="360" href="data:image/png;base64,${icon64}"/>
      <rect x="78" y="133" width="364" height="364" rx="80" fill="none" stroke="#ffffff" stroke-opacity="0.08" stroke-width="2"/>
      <text x="500" y="238" font-family="Segoe UI, Arial, Helvetica, sans-serif" font-size="66" font-weight="700" letter-spacing="-2" fill="#f5f5f5">FORK PINEAPPLE</text>
      <text x="500" y="300" font-family="Segoe UI, Arial, Helvetica, sans-serif" font-size="27" font-weight="400" fill="#a3a3a3">An experimental, open-source fork of Node Banana.</text>
      <text x="500" y="358" font-family="Segoe UI, Arial, Helvetica, sans-serif" font-size="22" font-weight="600" letter-spacing="1" fill="#f59e0b">FORKPINEAPPLE.APP</text>
      <text x="500" y="430" font-family="Segoe UI, Arial, Helvetica, sans-serif" font-size="19" font-weight="400" fill="#737373">Bring your own key. Build it from source. Make it yours.</text>
    </svg>
  `;
  await sharp(Buffer.from(svg)).png().toFile(ogImage);
}

async function main() {
  const icon1024 = await buildIcon();
  await fs.writeFile(electronIcon, icon1024);
  await write(icon1024, appIcon, 512);
  await write(icon1024, siteIcon, 512);
  await write(icon1024, touchIcon, 180);
  await buildOg(icon1024);
  console.log('Wrote electron/icon.png, public/fork-pineapple-icon.png, site icons and og.png');
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
