// usage: node capture.js <html> <outdir> <W> <H> <seconds>
const { chromium } = require('playwright'); const path=require('path'); const fs=require('fs');
const [,, html, outdir, W, H, secs, startF] = process.argv; const f0 = +(startF||0); fs.mkdirSync(outdir,{recursive:true});
(async () => {
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width:+W, height:+H }, deviceScaleFactor:1 });
  await p.goto('file://' + path.resolve(html));
  await p.evaluate(h => document.documentElement.style.setProperty('--H', h + 'px'), +H);
  await p.evaluate(() => document.fonts.ready);
  // preload all frames
  await p.evaluate(async () => { const dirs=[...new Set([...document.querySelectorAll('.ph img')].map(i=>i.src.replace(/\/\d+\.jpg$/,'')))];
    await Promise.all(dirs.flatMap(d => Array.from({length:150},(_,k)=>new Promise(r=>{const im=new Image();im.onload=r;im.onerror=r;im.src=`${d}/${String(k+1).padStart(3,'0')}.jpg`;})))); });
  const n = Math.round(+secs*30);
  for (let f=f0; f<n; f++) { await p.evaluate(t => new Promise(r => { window.setT(t); requestAnimationFrame(() => requestAnimationFrame(r)); }), f/30); await p.screenshot({ path: path.join(outdir, `f${String(f).padStart(4,'0')}.png`) }); }
  await b.close(); console.log('frames', n);
})();
