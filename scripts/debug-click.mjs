import { chromium } from 'playwright';

const browser = await chromium.launch({
  executablePath: 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',
  headless: true,
});
const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
const failures = [];

for (let i = 0; i < 4; i++) {
  await page.goto('http://127.0.0.1:4321/', { waitUntil: 'networkidle' });
  await page.evaluate(() => sessionStorage.setItem('cattale-entered', 'true'));
  await page.reload({ waitUntil: 'networkidle' });
  await page.waitForTimeout(1400);
  const target = await page.evaluate((idx) => {
    const hit = document.querySelectorAll('.table-hotspot .hotspot-hit')[idx];
    const r = hit.getBoundingClientRect();
    return { x: r.x + r.width / 2, y: r.y + r.height / 2, expected: document.querySelectorAll('.table-hotspot')[idx].getAttribute('href') };
  }, i);
  const [response] = await Promise.all([
    page.waitForNavigation({ timeout: 5000 }).catch(() => null),
    page.mouse.click(target.x, target.y),
  ]);
  const arrived = response ? new URL(response.url()).pathname : '(no navigation)';
  const ok = arrived === target.expected;
  console.log(`热点${i + 1}: 期望 ${target.expected} -> 实际 ${arrived} ${ok ? 'OK' : 'FAIL'}`);
  if (!ok) failures.push(i + 1);
}

// 点击文字本身也应跳转（以「关于我」的英文小字为测点）
await page.goto('http://127.0.0.1:4321/', { waitUntil: 'networkidle' });
await page.evaluate(() => sessionStorage.setItem('cattale-entered', 'true'));
await page.reload({ waitUntil: 'networkidle' });
await page.waitForTimeout(1400);
const labelPoint = await page.evaluate(() => {
  const text = document.querySelectorAll('.table-hotspot .hotspot-en')[3];
  const r = text.getBoundingClientRect();
  return { x: r.x + r.width / 2, y: r.y + r.height / 2 };
});
const [labelNav] = await Promise.all([
  page.waitForNavigation({ timeout: 5000 }).catch(() => null),
  page.mouse.click(labelPoint.x, labelPoint.y),
]);
const labelArrived = labelNav ? new URL(labelNav.url()).pathname : '(no navigation)';
console.log(`点文字: 期望 /about/ -> 实际 ${labelArrived} ${labelArrived === '/about/' ? 'OK' : 'FAIL'}`);
if (labelArrived !== '/about/') failures.push('label');

console.log(failures.length ? `FAILURES: ${failures}` : 'ALL CLICK TESTS PASSED');
await browser.close();
