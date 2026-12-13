import { chromium } from 'playwright';

const browser = await chromium.launch({
  executablePath: 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',
  headless: true,
});
const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
const failures = [];

async function home() {
  await page.goto('http://127.0.0.1:4321/', { waitUntil: 'networkidle' });
  await page.evaluate(() => sessionStorage.setItem('cattale-entered', 'true'));
  await page.reload({ waitUntil: 'networkidle' });
  await page.waitForTimeout(1400);
}

const hitCenter = (selector) => page.evaluate((sel) => {
  const el = document.querySelector(sel);
  const r = el.getBoundingClientRect();
  return { x: r.x + r.width / 2, y: r.y + r.height / 2 };
}, selector);

// 1) 点「博客文章」进入分支态
await home();
await page.mouse.click(...Object.values(await hitCenter('.table-hotspot[data-branch-key="blog"] .hotspot-hit')));
await page.waitForTimeout(1400);
const state = await page.evaluate(() => ({
  branched: document.querySelector('[data-cafe-home]').classList.contains('is-branched'),
  active: document.querySelector('.branch-set.is-active')?.dataset.branchSet,
  backVisible: !document.querySelector('[data-branch-back]').hidden,
  navHidden: getComputedStyle(document.querySelector('.table-navigation')).visibility,
}));
console.log(`分支态: is-branched=${state.branched} active=${state.active} back=${state.backVisible} 首屏nav=${state.navHidden} ${state.branched && state.active === 'blog' && state.backVisible && state.navHidden === 'hidden' ? 'OK' : 'FAIL'}`);
if (!(state.branched && state.active === 'blog' && state.backVisible)) failures.push('open');
await page.screenshot({ path: 'tmp/branch-blog.png' });

// 2) 悬停「趣闻」提亮
const trivia = await hitCenter('.branch-set[data-branch-set="blog"] .branch-item .hotspot-hit');
await page.mouse.move(trivia.x, trivia.y);
await page.waitForTimeout(600);
await page.screenshot({ path: 'tmp/branch-hover.png' });

// 3) 点击「技术」分支 → /blog/?cat=技术
const tech = await hitCenter('.branch-set[data-branch-set="blog"] .branch-item:nth-of-type(3) .hotspot-hit');
const [nav] = await Promise.all([
  page.waitForNavigation({ timeout: 5000 }).catch(() => null),
  page.mouse.click(tech.x, tech.y),
]);
const url = nav ? nav.url() : '(no navigation)';
console.log(`分支跳转: 期望含 /blog/ 与 cat=技术 -> ${url} ${url.includes('/blog/') && decodeURIComponent(url).includes('cat=技术') ? 'OK' : 'FAIL'}`);
if (!(url.includes('/blog/') && decodeURIComponent(url).includes('cat=技术'))) failures.push('branch-nav');
await page.waitForTimeout(800);
await page.screenshot({ path: 'tmp/branch-cat-page.png' });

// 4) 返回博客首页，ESC 退出分支态；再验证作品集/关于我分支集
await home();
await page.mouse.click(...Object.values(await hitCenter('.table-hotspot[data-branch-key="blog"] .hotspot-hit')));
await page.waitForTimeout(900);
await page.keyboard.press('Escape');
await page.waitForTimeout(700);
const closed = await page.evaluate(() => !document.querySelector('[data-cafe-home]').classList.contains('is-branched'));
console.log(`ESC退出: ${closed ? 'OK' : 'FAIL'}`);
if (!closed) failures.push('esc');

for (const key of ['portfolio', 'about']) {
  await home();
  await page.mouse.click(...Object.values(await hitCenter(`.table-hotspot[data-branch-key="${key}"] .hotspot-hit`)));
  await page.waitForTimeout(1300);
  const active = await page.evaluate(() => document.querySelector('.branch-set.is-active')?.dataset.branchSet);
  console.log(`分支集 ${key}: active=${active} ${active === key ? 'OK' : 'FAIL'}`);
  if (active !== key) failures.push(key);
  await page.screenshot({ path: `tmp/branch-${key}.png` });
}

// 5) 相册无分支，仍应直接跳转
await home();
const gallery = await hitCenter('.table-hotspot:not([data-branch-key]) .hotspot-hit');
const [gNav] = await Promise.all([
  page.waitForNavigation({ timeout: 5000 }).catch(() => null),
  page.mouse.click(gallery.x, gallery.y),
]);
const gUrl = gNav ? new URL(gNav.url()).pathname : '(no navigation)';
console.log(`相册直跳: 期望 /gallery/ -> ${gUrl} ${gUrl === '/gallery/' ? 'OK' : 'FAIL'}`);
if (gUrl !== '/gallery/') failures.push('gallery');

console.log(failures.length ? `FAILURES: ${failures.join(',')}` : 'ALL BRANCH TESTS PASSED');
await browser.close();
