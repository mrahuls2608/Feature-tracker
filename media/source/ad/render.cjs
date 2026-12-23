const { chromium } = require('playwright');
const fs = require('fs');
const path = require('path');
const cues = JSON.parse(fs.readFileSync(__dirname + '/cues.json'));
const OUT = path.join(__dirname, 'frames');
fs.rmSync(OUT, { recursive: true, force: true }); fs.mkdirSync(OUT);
(async () => {
  const b = await chromium.launch();
  const p = await (await b.newContext({ viewport: { width: 1920, height: 1080 } })).newPage();
  p.on('pageerror', (e) => console.log('ERR', e.message));
  await p.addInitScript(`window.CUES = ${JSON.stringify(cues)}`);
  await p.goto('file://' + __dirname + '/ad.html');
  await p.evaluate(() => document.fonts.ready); await p.waitForTimeout(600);
  const n = Math.round(cues.duration * cues.fps);
  for (let i = 0; i < n; i++) {
    await p.evaluate((t) => window.render(t), i / cues.fps);
    await p.screenshot({ path: `${OUT}/${String(i).padStart(5, '0')}.png` });
    if (i % 150 === 0) console.log('frame', i, '/', n);
  }
  await b.close();
})();
