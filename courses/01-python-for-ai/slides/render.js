// Render a chapter's slide decks to PDF. Usage: node render.js <chapter-slug> [screenshot-dir]
const { chromium } = require('playwright');
const fs = require('fs');
const path = require('path');

(async () => {
  const [chapter, shots] = process.argv.slice(2);
  const manifest = JSON.parse(fs.readFileSync(path.join(__dirname, 'build', chapter, 'manifest.json'), 'utf8'));
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 1920, height: 1080 } });
  const jobs = manifest.decks.map((d) => [d.html, d.pdf, d.code]).concat([[manifest.all_html, manifest.all_pdf, 'all']]);
  for (const [html, pdf, code] of jobs) {
    await page.goto('file://' + html, { waitUntil: 'networkidle' });
    await page.evaluate(() => document.fonts.ready);
    // Report slides whose content does not fit.
    const over = await page.$$eval('.slide', (ss) => ss.map((s, i) => {
      const m = s.querySelector('main');
      return m.scrollHeight > m.clientHeight + 2 || m.scrollWidth > m.clientWidth + 2 ? i + 1 : null;
    }).filter(Boolean));
    if (over.length) console.log(`${code}: overflow on slides ${over.join(',')}`);
    fs.mkdirSync(path.dirname(pdf), { recursive: true });
    await page.pdf({ path: pdf, width: '1920px', height: '1080px', printBackground: true });
    if (shots && code !== 'all') {
      const els = await page.$$('.slide');
      for (let i = 0; i < els.length; i++) {
        await els[i].screenshot({ path: path.join(shots, `${code}-${String(i + 1).padStart(2, '0')}.png`) });
      }
    }
  }
  await browser.close();
  console.log('done');
})();
