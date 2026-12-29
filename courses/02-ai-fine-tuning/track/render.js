// Renders track.html to track.pdf. Usage: node render.js [screenshot-dir]
const { chromium } = require('playwright');
const path = require('path');

(async () => {
  const dir = __dirname;
  const shots = process.argv[2];
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 794, height: 1123 } });
  await page.goto('file://' + path.join(dir, 'track.html'), { waitUntil: 'networkidle' });
  await page.evaluate(() => document.fonts.ready);
  await page.pdf({ path: path.join(dir, 'track.pdf'), format: 'A4', printBackground: true, preferCSSPageSize: true });

  // Report pages whose content runs into the footer.
  const over = await page.$$eval('.page', (pages) => pages.map((pg, i) => {
    const foot = pg.querySelector('.foot');
    if (!foot) return null;
    const kids = [...pg.children].filter((c) => !c.classList.contains('foot'));
    const bottom = Math.max(...kids.map((c) => c.getBoundingClientRect().bottom));
    return bottom > foot.getBoundingClientRect().top - 4 ? i + 1 : null;
  }).filter(Boolean));
  console.log('pages overflowing footer:', over.length ? over.join(',') : 'none');

  if (shots) {
    const els = await page.$$('.page');
    for (let i = 0; i < els.length; i++) {
      await els[i].screenshot({ path: path.join(shots, `p${String(i + 1).padStart(2, '0')}.png`) });
    }
  }
  await browser.close();
})();
