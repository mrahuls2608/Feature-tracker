// Records the end-to-end demo from the real running app via the Chrome screencast.
const { chromium } = require('playwright');
const { spawn, execSync } = require('child_process');
const http = require('http');
const fs = require('fs');
const path = require('path');
const OUT = path.join(__dirname, 'raw');
fs.rmSync(OUT, { recursive: true, force: true });
fs.mkdirSync(OUT, { recursive: true });
const B = 'http://localhost:3000';
const DEMO = path.join(__dirname, '../../../examples/demo-store');
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

const CURSOR = `
(() => {
  if (window.__ftCursor) return; window.__ftCursor = true;
  const add = () => {
    const c = document.createElement('div');
    c.id = '__cursor';
    c.innerHTML = '<svg width="26" height="26" viewBox="0 0 24 24"><path d="M4 2l15 10-6.5 1.2L16 21l-3 1.3-3.4-7.6L4 19z" fill="#111" stroke="#fff" stroke-width="1.4" stroke-linejoin="round"/></svg>';
    Object.assign(c.style, { position: 'fixed', left: '0px', top: '0px', zIndex: 2147483647, pointerEvents: 'none', transform: 'translate(-3px,-2px)', filter: 'drop-shadow(0 2px 3px rgba(0,0,0,.35))' });
    document.documentElement.appendChild(c);
    const pos = JSON.parse(sessionStorage.getItem('__cur') || '{"x":800,"y":450}');
    c.style.left = pos.x + 'px'; c.style.top = pos.y + 'px';
    document.addEventListener('mousemove', (e) => { c.style.left = e.clientX + 'px'; c.style.top = e.clientY + 'px'; sessionStorage.setItem('__cur', JSON.stringify({ x: e.clientX, y: e.clientY })); }, true);
    document.addEventListener('mousedown', (e) => {
      const r = document.createElement('div');
      Object.assign(r.style, { position: 'fixed', left: e.clientX - 18 + 'px', top: e.clientY - 18 + 'px', width: '36px', height: '36px', borderRadius: '50%', border: '3px solid rgba(42,120,214,.85)', zIndex: 2147483646, pointerEvents: 'none', transition: 'transform .45s ease-out, opacity .45s ease-out' });
      document.documentElement.appendChild(r);
      requestAnimationFrame(() => { r.style.transform = 'scale(1.9)'; r.style.opacity = '0'; });
      setTimeout(() => r.remove(), 500);
    }, true);
  };
  if (document.documentElement) add(); else document.addEventListener('DOMContentLoaded', add);
})();`;

(async () => {
  const browser = await chromium.launch();
  const ctx = await browser.newContext({ viewport: { width: 1600, height: 900 } });
  await ctx.addInitScript(CURSOR);
  const page = await ctx.newPage();
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  let cur = { x: 800, y: 450 };
  const moveTo = async (x, y, steps = 28) => { await page.mouse.move(x, y, { steps }); cur = { x, y }; };
  const box = async (sel) => { const l = typeof sel === 'string' ? page.locator(sel).first() : sel; await l.scrollIntoViewIfNeeded(); return l.boundingBox(); };
  const click = async (sel, { pause = 250, steps } = {}) => {
    const b = await box(sel);
    const x = b.x + b.width / 2, y = b.y + b.height / 2;
    const d = Math.hypot(x - cur.x, y - cur.y);
    await moveTo(x, y, steps || Math.max(12, Math.min(40, Math.round(d / 22))));
    await sleep(pause);
    await page.mouse.down(); await sleep(70); await page.mouse.up();
  };
  const type = async (sel, text, delay = 42) => { await click(sel); await page.keyboard.type(text, { delay }); };
  const hover = async (sel, hold = 600) => { const b = await box(sel); await moveTo(b.x + b.width / 2, b.y + b.height / 2); await sleep(hold); };
  const wheel = async (dy, steps = 14) => { for (let i = 0; i < steps; i++) { await page.mouse.wheel(0, dy / steps); await sleep(28); } };

  // ── screencast ──
  const cdp = await ctx.newCDPSession(page);
  let n = 0;
  const index = [];
  cdp.on('Page.screencastFrame', async (f) => {
    const file = `f${String(n++).padStart(6, '0')}.jpg`;
    fs.writeFileSync(path.join(OUT, file), Buffer.from(f.data, 'base64'));
    index.push({ file, t: f.metadata.timestamp });
    cdp.send('Page.screencastFrameAck', { sessionId: f.sessionId }).catch(() => {});
  });
  const marks = [];
  let t0;
  const mark = (id, caption) => { marks.push({ id, caption, t: Date.now() / 1000 }); console.log('▸', id); };

  // Scrolls the page by dy pixels over ms milliseconds, in small steps so the recording stays smooth.
  const glide = async (dy, ms) => {
    const steps = Math.max(1, Math.round(ms / 33));
    for (let i = 0; i < steps; i++) { await page.mouse.wheel(0, dy / steps); await sleep(33); }
  };

  await page.goto(`${B}/`);
  await page.waitForLoadState('networkidle');
  await sleep(800);
  await cdp.send('Page.startScreencast', { format: 'jpeg', quality: 90, maxWidth: 1600, maxHeight: 900, everyNthFrame: 1 });
  t0 = Date.now() / 1000;

  // 0. Landing page
  mark('landing', 'Priya, a product manager, finds FeatureTrack. The photo deck shows live numbers from the demo store');
  await moveTo(1180, 620, 30);
  await sleep(4600);
  mark('zoom', 'As she scrolls, the front photo grows into the background');
  await glide(820, 3200);
  await sleep(1800);
  mark('features', 'Adoption, funnels, rollouts and live events: the four answers her team keeps asking for');
  const featuresTop = await page.evaluate(() => document.getElementById('features').getBoundingClientRect().top);
  await glide(featuresTop + 40, 3000);
  await sleep(2600);
  await glide(560, 1400);
  await sleep(1800);
  await page.evaluate(() => window.scrollTo({ top: 0, behavior: 'smooth' }));
  await sleep(1800);

  // 1. Sign up
  mark('signup', 'She creates her workspace');
  await click(page.getByRole('link', { name: 'Create your workspace' }).nth(1));
  await page.waitForURL('**/register');
  await sleep(900);
  await type('input[autocomplete=name]', 'Priya Sharma');
  await type('input[type=email]', `priya.${Date.now().toString(36)}@acme.io`);
  await type('input[type=password]', 'Sup3rSecurePass', 30);
  await sleep(300);
  await click('button[type=submit]');
  await page.waitForURL('**/onboarding');
  await sleep(900);

  // 2. Org + project
  mark('org', 'She creates an organization for her company…');
  await type('input', 'Acme Commerce');
  await sleep(300);
  await click('button[type=submit]');
  await page.waitForSelector('text=Create your first project');
  await sleep(700);
  mark('project', '…and a project. Development, Staging and Production environments are created automatically');
  await page.locator('input').first().fill('');
  await type('input', 'Commerce Platform');
  await type('textarea', 'Web storefront and checkout', 35);
  await sleep(300);
  await click('button[type=submit]');
  await page.waitForURL('**/docs**');
  await sleep(2200);

  // 3. API key in Production
  mark('key', 'A Production API key connects her storefront. The secret is shown once, then stored only as a hash');
  await click('[role=radio]:has-text("Production")');
  await sleep(500);
  await click('nav a[href="/api-keys"]');
  await page.waitForURL('**/api-keys');
  await sleep(900);
  await click('main button:has-text("Create key")');
  await sleep(500);
  await type('.fixed input', 'Storefront');
  await sleep(300);
  await click('.fixed button:has-text("Create key")');
  await page.waitForSelector('text=Copy your API key');
  const key = (await page.textContent('.fixed code')).trim();
  await sleep(1400);
  await hover('.fixed button:has-text("Copy")', 500);
  await click('.fixed button:has-text("Copy")');
  await sleep(900);
  await click("text=I've stored it safely");
  await sleep(900);

  // 4. Live events while the demo store integrates via the SDK
  mark('live', 'The storefront sends events through the SDK, and they stream in live, with no refresh');
  await click('nav a[href="/live"]');
  await page.waitForURL('**/live');
  await page.waitForSelector('text=Live', { timeout: 15000 });
  await sleep(1200);
  const live = spawn('node', ['simulate.js', '--live'], { cwd: DEMO, env: { ...process.env, FEATURETRACK_API_KEY: key }, stdio: 'ignore' });
  await sleep(3500);
  const backfill = spawn('node', ['simulate.js', '--users', '600', '--days', '60'], { cwd: DEMO, env: { ...process.env, FEATURETRACK_API_KEY: key }, stdio: 'ignore' });
  const backfillDone = new Promise((r) => backfill.on('exit', r));
  await sleep(3500);
  mark('inspect', 'She pauses the stream and inspects an event: user, timestamp, properties and its de-duplication ID');
  await click('main button:has-text("Pause")');
  await sleep(900);
  await click('main li >> nth=2');
  await sleep(3200);
  await page.keyboard.press('Escape');
  await sleep(600);
  await click('main button:has-text("Resume")');
  await backfillDone;
  await sleep(1500);

  // 5. Dashboard
  mark('dashboard', 'Two months of customer activity become a live dashboard, compared with the previous period');
  await click('nav a[href="/dashboard"]');
  await page.waitForURL('**/dashboard');
  await sleep(2600);
  await hover('main >> text=Unique users', 900);
  await click('main button:has-text("Users")');
  await sleep(1600);
  await click('main button:has-text("Events")');
  await sleep(800);
  await wheel(560);
  await sleep(2200);
  await wheel(-560);
  await sleep(600);

  // 6. Event detail
  mark('events', 'Events are discovered automatically, with volume, unique users and trends');
  await click('nav a[href="/events"]');
  await page.waitForURL('**/events');
  await sleep(2000);
  await click('main a:has-text("checkout_started")');
  await page.waitForURL('**/events/checkout_started');
  await sleep(2600);
  await wheel(480);
  await sleep(2000);

  // 7. Funnel
  mark('funnel', 'Priya builds a checkout funnel and the preview is calculated from real events');
  await click('nav a[href="/funnels"]');
  await page.waitForURL('**/funnels');
  await sleep(900);
  await click('main button:has-text("New funnel")');
  await sleep(600);
  await type('input[placeholder="Checkout conversion"]', 'Checkout conversion');
  const pick = async (i, ev) => { const s = page.locator('.fixed li').nth(i).locator('select'); await click(s); await sleep(250); await s.selectOption(ev); await sleep(350); };
  await pick(0, 'user_signed_up');
  await pick(1, 'product_viewed');
  await click('.fixed button:has-text("Add step")');
  await pick(2, 'checkout_started');
  await click('.fixed button:has-text("Add step")');
  await pick(3, 'payment_completed');
  await page.waitForSelector('text=Overall conversion', { timeout: 10000 });
  await sleep(2200);
  await click('.fixed button:has-text("Create funnel")');
  await page.waitForURL('**/funnels/*');
  await page.waitForSelector('text=Biggest drop-off');
  mark('dropoff', 'The answer: checkout is where customers walk away');
  await sleep(1200);
  await hover('main >> text=Biggest drop-off', 2600);
  await wheel(420);
  await sleep(2400);

  // 8. Feature
  mark('feature', 'The team ships a New Checkout. Priya defines it as a feature tied to payments');
  await click('nav a[href="/features"]');
  await page.waitForURL('**/features');
  await sleep(900);
  await click('main button:has-text("New feature")');
  await sleep(500);
  await type('input[placeholder="New Checkout Experience"]', 'New Checkout');
  const k = page.locator('.fixed input.font-mono').first();
  await k.fill('');
  await type(k, 'new-checkout', 45);
  await page.locator('.fixed select').first().selectOption('beta');
  await sleep(400);
  await click('.fixed select >> nth=-1');
  await page.locator('.fixed select').last().selectOption('payment_completed');
  await sleep(700);
  await click('.fixed button:has-text("Save")');
  await page.waitForURL('**/features/*');
  await page.waitForSelector('text=Adoption rate');
  mark('adoption', 'Exposure, adoption and conversion: measured from real events, not guesses');
  await sleep(2600);
  await wheel(640);
  await sleep(3400);
  mark('rollout', 'A 50% rollout in Production. Each user keeps the same variant every time');
  await wheel(620);
  await sleep(700);
  const slider = page.locator('input[type=range]').nth(2);
  await click('[aria-label="Enable in Production"]');
  await sleep(500);
  const sb = await box(slider);
  await moveTo(sb.x + sb.width * 0.99, sb.y + sb.height / 2);
  await page.mouse.down();
  await moveTo(sb.x + sb.width * 0.5, sb.y + sb.height / 2, 30);
  await page.mouse.up();
  await sleep(500);
  await click('main button:has-text("Save rollout")');
  await sleep(2200);

  // 9. Webhooks
  mark('webhook', 'Webhooks push events to other systems, signed and retried, with a full delivery log');
  const srv = http.createServer((req, res) => { req.resume(); req.on('end', () => res.end('ok')); }).listen(4569);
  await click('nav a[href="/webhooks"]');
  await page.waitForURL('**/webhooks');
  await sleep(800);
  await click('main button:has-text("Add endpoint")');
  await sleep(400);
  await type('input[placeholder^="https://example.com"]', 'http://127.0.0.1:4569/billing', 30);
  await type('input[placeholder="Notify billing service"]', 'Billing service', 35);
  await click('.fixed button:has-text("Save")');
  await page.waitForSelector('text=Signing secret');
  await sleep(1400);
  await click('button:has-text("Done")');
  await sleep(500);
  await click('text=http://127.0.0.1:4569/billing');
  await page.waitForURL('**/webhooks/*');
  await sleep(700);
  await click('main button:has-text("Send test")');
  await page.waitForSelector('td >> text=succeeded', { timeout: 20000 });
  await sleep(4200);

  // 10. Team + audit
  mark('team', 'She invites her team, and roles are enforced on every request');
  await click('nav a[href="/team"]');
  await page.waitForURL('**/team');
  await sleep(800);
  await click('main button:has-text("Invite member")');
  await sleep(400);
  await type('.fixed input[type=email]', 'dev@acme.io', 40);
  await page.locator('.fixed select').selectOption('developer');
  await sleep(400);
  await click('.fixed button:has-text("Send invitation")');
  await page.waitForSelector('text=Invitation created');
  await sleep(2000);
  await click('.fixed button:has-text("Done")');
  await sleep(500);
  mark('audit', 'Every change is in the audit log, and secrets are never recorded');
  await click('nav a[href="/audit"]');
  await page.waitForURL('**/audit');
  await sleep(3500);

  // 11. Back to live dashboard for the close
  mark('close', 'From the first event to a shipped decision, in one place');
  await click('nav a[href="/dashboard"]');
  await page.waitForURL('**/dashboard');
  await sleep(4000);

  const tEnd = Date.now() / 1000;
  await cdp.send('Page.stopScreencast');
  await sleep(400);
  live.kill('SIGINT');
  srv.close();
  fs.writeFileSync(path.join(__dirname, 'timeline.json'), JSON.stringify({ t0, tEnd, marks, index, errors }, null, 1));
  console.log('frames', index.length, 'duration', (tEnd - t0).toFixed(1), 's', 'errors', errors.length);
  await browser.close();
})().catch((e) => { console.error('FAILED', e); process.exit(1); });
