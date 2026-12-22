const { chromium } = require('playwright');
const fs = require('fs'); const path = require('path');
const CARDS = {
  title: { dur: 5, title: 'An end-to-end product demo', sub: 'A real organization, a real integration and real events: from the first API key to a shipped, measured feature.', kicker: 'Recorded live from the running app' },
  end: { dur: 6, title: 'From the first event to a shipped decision.', sub: 'MongoDB · Express · Next.js · Node.js · Redis · Socket.IO', kicker: 'Track · Understand · Ship' },
};
(async () => {
  const b = await chromium.launch();
  const p = await (await b.newContext({ viewport: { width: 1920, height: 1080 } })).newPage();
  await p.goto('file://' + __dirname + '/card.html');
  for (const [name, o] of Object.entries(CARDS)) {
    const dir = path.join(__dirname, name); fs.rmSync(dir, { recursive: true, force: true }); fs.mkdirSync(dir);
    await p.evaluate((o) => window.setup(o), o);
    for (let i = 0; i < o.dur * 30; i++) { await p.evaluate((x) => window.render(x), i / 30); await p.screenshot({ path: `${dir}/${String(i).padStart(4, '0')}.png` }); }
  }
  await b.close();
})();
