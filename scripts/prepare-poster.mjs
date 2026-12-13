import sharp from 'sharp';

const source = 'public/media/cattale-cafe-poster.jpg';
const output = 'public/media/cattale-cafe-cover.jpg';

const overlay = Buffer.from(`
<svg width="1600" height="896" viewBox="0 0 1600 896" xmlns="http://www.w3.org/2000/svg">
  <polygon points="783,235 1008,303 991,413 794,364" fill="#091217" stroke="#283133" stroke-opacity="0.6" stroke-width="3"/>
  <text x="800" y="344" fill="#f4efe1" font-family="Arial Narrow, Arial, sans-serif" font-size="64" font-style="italic" letter-spacing="2" textLength="110" lengthAdjust="spacingAndGlyphs" transform="rotate(14 813 344)">Cat Tale</text>
</svg>`);

await sharp(source)
  .composite([{ input: overlay }])
  .jpeg({ quality: 88, mozjpeg: true })
  .toFile(output);

console.log(output);
