import { chromium } from 'playwright';
import { mkdirSync } from 'node:fs';

mkdirSync('tmp', { recursive: true });
const browser = await chromium.launch({
  executablePath: 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',
  headless: true,
});
const page = await browser.newPage({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1 });
const errors = [];
page.on('pageerror', (error) => errors.push(error.message));
page.on('requestfailed', (request) => errors.push(`${request.url()} ${request.failure()?.errorText}`));

await page.goto('http://127.0.0.1:4321/', { waitUntil: 'networkidle' });
await page.waitForTimeout(2800);
await page.screenshot({ path: 'tmp/home-welcome.png' });
await page.locator('[data-enter]').click();
await page.waitForTimeout(1600);
await page.screenshot({ path: 'tmp/home-tables.png' });
const hitCenter = await page.evaluate(() => {
  const hit = document.querySelectorAll('.table-hotspot .hotspot-hit')[2];
  const r = hit.getBoundingClientRect();
  return { x: r.x + r.width / 2, y: r.y + r.height / 2 };
});
await page.mouse.move(hitCenter.x, hitCenter.y, { steps: 6 });
await page.waitForTimeout(600);
await page.screenshot({ path: 'tmp/home-hover.png' });

const links = await page.locator('.table-hotspot').evaluateAll((nodes) => nodes.map((node) => node.getAttribute('href')));
const results = [];
for (const link of links) {
  const response = await page.goto(`http://127.0.0.1:4321${link}`, { waitUntil: 'networkidle' });
  results.push({ link, status: response?.status(), title: await page.locator('h1').first().textContent() });
}

await page.goto('http://127.0.0.1:4321/blog/', { waitUntil: 'networkidle' });
await page.screenshot({ path: 'tmp/blog.png', fullPage: true });
await page.goto('http://127.0.0.1:4321/en/', { waitUntil: 'networkidle' });
results.push({ link: '/en/', status: 200, title: await page.locator('h1').first().textContent() });
await page.setViewportSize({ width: 1280, height: 720 });
await page.goto('http://127.0.0.1:4321/', { waitUntil: 'networkidle' });
await page.evaluate(() => sessionStorage.setItem('cattale-entered', 'true'));
await page.reload({ waitUntil: 'networkidle' });
await page.waitForTimeout(900);
await page.screenshot({ path: 'tmp/home-1280.png' });

const contentPages = [
  ['/blog/welcome/', 'tmp/article.png'],
  ['/portfolio/', 'tmp/portfolio.png'],
  ['/gallery/', 'tmp/gallery.png'],
  ['/about/', 'tmp/about.png'],
];
for (const [route, file] of contentPages) {
  await page.goto(`http://127.0.0.1:4321${route}`, { waitUntil: 'networkidle' });
  await page.screenshot({ path: file, fullPage: true });
}
const englishArticle = await page.goto('http://127.0.0.1:4321/en/blog/welcome/', { waitUntil: 'networkidle' });
results.push({ link: '/en/blog/welcome/', status: englishArticle?.status(), title: await page.locator('h1').first().textContent() });

console.log(JSON.stringify({ results, errors }, null, 2));
await browser.close();
