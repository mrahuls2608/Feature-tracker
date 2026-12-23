const { chromium } = require('playwright');
const fs = require('fs');
const cues = JSON.parse(fs.readFileSync(__dirname + '/cues.json'));
(async () => {
  const b = await chromium.launch();
  const p = await (await b.newContext({ viewport: { width: 1920, height: 1080 } })).newPage();
  p.on('pageerror', (e) => console.log('ERR', e.message));
  await p.addInitScript(`window.CUES = ${JSON.stringify(cues)}`);
  await p.goto('file://' + __dirname + '/ad.html');
  await p.evaluate(() => document.fonts.ready); await p.waitForTimeout(600);
  for (const t of (process.argv[2] || '1.5,3.8,5.6,7.5,12.6,16.5,18.6,23.5,28.5').split(',').map(Number)) {
    await p.evaluate((t) => window.render(t), t);
    await p.screenshot({ path: `${__dirname}/still_${t}.png` });
  }
  await b.close();
})();
