// usage: node shot.js <html> <out.png> <W> <H> [transparent]
const { chromium } = require('playwright');
const [,, html, out, W, H, transparent] = process.argv;
(async () => {
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: +W, height: +H }, deviceScaleFactor: 1 });
  const [f,q]=html.split('?'); await p.goto('file://' + require('path').resolve(f) + (q?'?'+q:''));
  await p.evaluate(h => document.documentElement.style.setProperty('--H', h + 'px'), +H);
  await p.evaluate(() => document.fonts.ready); await p.waitForTimeout(300);
  await p.screenshot({ path: out, omitBackground: !!transparent });
  await b.close(); console.log('wrote', out);
})();
