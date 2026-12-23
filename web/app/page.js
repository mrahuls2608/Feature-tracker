import Link from 'next/link';
import { Poppins } from 'next/font/google';
import { Hero } from '@/components/landing/Hero';
import { Reveal, Tagline } from '@/components/landing/Motion';
import s from '@/components/landing/landing.module.css';

const poppins = Poppins({ subsets: ['latin'], weight: ['400', '500', '600', '700'], display: 'swap' });

export const metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000'),
  title: { absolute: 'FeatureTrack · Know which features your users adopt' },
  description: 'Track events with one SDK and see funnels, feature adoption, rollout and lift for every release. Built for product and engineering teams.',
  openGraph: {
    title: 'FeatureTrack · Know which features your users adopt',
    description: 'Track events with one SDK and see funnels, feature adoption, rollout and lift for every release.',
    images: ['/landing/adoption.jpg'],
    type: 'website',
  },
};

const FACTS = [
  ['3', 'environments per project, each with its own data and keys'],
  ['100', 'events in one batch call'],
  ['0', 'double counts when your app retries'],
  ['4', 'roles, checked on every request'],
];

const FUNNEL = [['Signed up', 353], ['Viewed product', 332], ['Started checkout', 145], ['Paid', 92]];
const FEED = [['payment_completed', 'user_95548', '2s'], ['$feature_used', 'user_95548', '3s'], ['checkout_started', 'user_95412', '5s'], ['add_to_cart', 'user_95549', '9s']];

const STEPS = [
  ['Create a project', 'Make a workspace, add a project and copy the API key for Development, Staging or Production. Each environment keeps its own events.'],
  ['Send your first event', 'Install the SDK and call track where something happens. Batching, retries and duplicate protection are built in.'],
  ['Read what changed', 'Events show up live. Build a funnel, mark a feature and watch adoption and lift fill in from real activity.'],
];

const FAQ = [
  ['How does FeatureTrack collect events?', 'Your app sends them with the JavaScript SDK or straight to POST /v1/track and /v1/batch with an environment API key. Up to 100 events go in one batch call, and the SDK flushes them in the background.'],
  ['Will retries count an event twice?', 'No. Every message carries an id, and the API drops any id it has already stored for that environment, so a retry after a network error is counted once.'],
  ['What counts as adopting a feature?', 'A user is exposed when your app checks the feature flag or records an exposure. They adopt it when they send $feature_used for that feature, or any event you list as an adoption event. Adoption is adopted users divided by exposed users.'],
  ['Can I keep test traffic out of my numbers?', 'Yes. Every project has Development, Staging and Production environments with separate keys, so test events never mix with real ones.'],
  ['Who on my team can change things?', 'There are four roles: Owner, Admin, Developer and Viewer. The API checks the role on every request, so a Viewer cannot create keys or edit features even by calling the API directly.'],
  ['How long do you keep raw events?', 'Each organization sets its own retention period in Settings. The default is 365 days, and older raw events are removed on a schedule.'],
  ['Can other tools hear about events?', 'Yes. Webhooks send signed requests to your endpoints for the events you choose, keep a delivery history and let you retry a failed delivery.'],
  ['Can I run it on my own servers?', 'Yes. The repository includes a Docker Compose setup for the API, workers, dashboard, MongoDB and Redis, plus a deployment guide.'],
];

function Arrow() {
  return <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6" /></svg>;
}

function Card({ children, className = '', dark = false }) {
  return <div className={`rounded-[32px] border p-6 sm:p-8 ${dark ? 'border-[#0B1B2E] bg-[#0B1B2E] text-white' : 'border-[#C9D6E3] bg-white'} ${className}`}>{children}</div>;
}

export default function Landing() {
  return (
    <div className={`${poppins.className} ${s.page}`}>
      <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[70] focus:rounded-full focus:bg-white focus:px-4 focus:py-2">Skip to content</a>
      <Hero />

      <main id="main">
        <section aria-label="Key facts" className="mx-auto grid max-w-7xl grid-cols-2 gap-8 px-4 pb-24 pt-16 sm:px-8 lg:grid-cols-4">
          {FACTS.map(([n, t], k) => (
            <Reveal key={n} delay={k * 100} className="border-t border-[#C9D6E3] pt-4">
              <div className="text-4xl font-semibold">{n}</div>
              <p className={`${s.pretty} mt-2 text-sm text-[#3B4C60]`}>{t}</p>
            </Reveal>
          ))}
        </section>

        <section aria-label="Why FeatureTrack" className="mx-auto max-w-7xl px-4 py-24 sm:px-8">
          <Tagline lines={['Every release teaches you something.', 'FeatureTrack makes sure you hear it.']} />
        </section>

        <section id="features" className="mx-auto max-w-7xl scroll-mt-8 px-4 py-24 sm:px-8">
          <Reveal className="mb-12 max-w-[680px]">
            <p className="text-sm font-semibold text-[#0E7490]">What you get</p>
            <h2 className={`${s.grad} mt-3 text-4xl font-semibold tracking-tight sm:text-5xl`}>Four answers your team <br />keeps asking for</h2>
          </Reveal>
          <div className="grid gap-4 lg:grid-cols-2">
            <Reveal>
              <Card className="h-full">
                <h3 className="text-2xl font-semibold">See real adoption</h3>
                <p className={`${s.pretty} mt-2 text-base text-[#3B4C60]`}>Mark a feature, and FeatureTrack counts who saw it and who used it. Compare conversion for adopters against everyone else.</p>
                <div className="mt-8 flex items-end gap-4">
                  <div className="flex-1"><div className="text-sm text-[#4A5B70]">Without New Checkout</div><div className="mt-2 flex h-20 items-end rounded-2xl bg-[#E2EAF2] p-3 font-mono text-sm">42.9%</div></div>
                  <div className="flex-1"><div className="text-sm text-[#0E7490]">With New Checkout</div><div className="mt-2 flex h-36 items-end rounded-2xl bg-[#0B1B2E] p-3 font-mono text-sm text-white">80.5%</div></div>
                </div>
                <p className="mt-4 text-sm"><span className="font-semibold text-[#15803D]">+87.6%</span> paid conversion in the demo store</p>
              </Card>
            </Reveal>
            <Reveal delay={100}>
              <Card className="h-full">
                <h3 className="text-2xl font-semibold">Find the step that loses people</h3>
                <p className={`${s.pretty} mt-2 text-base text-[#3B4C60]`}>Pick the events in order and see how many users reach each step, where they leave and how that changes over time.</p>
                <div className="mt-8 flex flex-col gap-4">
                  {FUNNEL.map(([l, v], k) => (
                    <div key={l}>
                      <div className="flex justify-between text-sm"><span>{l}</span><span className="font-mono">{v}</span></div>
                      <div className="mt-2 h-2 rounded-full bg-[#E2EAF2]"><div className="h-2 rounded-full" style={{ width: `${(v / 353) * 100}%`, background: k >= 2 ? '#C2410C' : '#0B1B2E' }} /></div>
                    </div>
                  ))}
                </div>
                <p className="mt-4 text-sm"><span className="font-semibold text-[#C2410C]">56.3%</span> of viewers never start checkout</p>
              </Card>
            </Reveal>
            <Reveal>
              <Card className="h-full">
                <h3 className="text-2xl font-semibold">Roll out without guessing</h3>
                <p className={`${s.pretty} mt-2 text-base text-[#3B4C60]`}>Turn a feature on for part of an environment, target by user properties and widen it once the numbers hold. Each user keeps the same variant.</p>
                <div className="mt-8 rounded-2xl bg-[#F4F7FA] p-6">
                  <div className="flex items-center justify-between"><span className="font-mono text-sm">new-checkout</span><span className="rounded-full bg-[#0B1B2E] px-2 py-1 text-xs font-semibold text-white">Production</span></div>
                  <div className="mt-4 flex items-baseline gap-2"><span className="text-5xl font-semibold tracking-tight">50%</span><span className="text-sm text-[#3B4C60]">of users see it</span></div>
                  <div className="relative mt-4 h-2 rounded-full bg-[#E2EAF2]"><div className="h-2 w-1/2 rounded-full bg-[#0B1B2E]" /><div className="absolute -top-1.5 left-1/2 h-5 w-5 -translate-x-1/2 rounded-full border-[3px] border-[#0B1B2E] bg-white" /></div>
                </div>
              </Card>
            </Reveal>
            <Reveal delay={100}>
              <Card dark className="h-full">
                <h3 className="text-2xl font-semibold">Watch events land live</h3>
                <p className={`${s.pretty} mt-2 text-base text-[#C9D6E3]`}>The live view streams each event seconds after it happens, with its user, environment and properties. Pause it, filter it, open any event.</p>
                <div className="mt-8 rounded-2xl border border-[#1f3349] p-4 font-mono text-sm">
                  {FEED.map(([n, u, t]) => (
                    <div key={n} className="flex items-center gap-3 border-t border-[#1f3349] py-3 first:border-t-0">
                      <span className="h-2 w-2 rounded-full bg-[#86EFAC]" aria-hidden="true" />
                      <span className="min-w-0 flex-1 truncate">{n}</span>
                      <span className="hidden text-[#9FB0C3] sm:inline">{u}</span>
                      <span className="text-[#9FB0C3]">{t}</span>
                    </div>
                  ))}
                </div>
              </Card>
            </Reveal>
          </div>
        </section>

        <section aria-labelledby="people" className="mx-auto max-w-7xl px-4 py-24 sm:px-8">
          <Reveal className="mb-12 max-w-[680px]">
            <h2 id="people" className={`${s.grad} text-4xl font-semibold tracking-tight sm:text-5xl`}>Made for the people who <br />plan it and build it</h2>
          </Reveal>
          <div className="grid gap-4 md:grid-cols-2">
            {[
              ['/landing/team.jpg', 'A product team talks through results around a table of laptops', 'Product managers', 'Answer “did it work?” with the funnel and the adoption number, not a hunch from last sprint.'],
              ['/landing/engineers.jpg', 'Code fills two monitors and a laptop on a desk', 'Engineers', 'One SDK, typed events, environment keys and an API explorer that runs real requests.'],
            ].map(([src, alt, title, text], k) => (
              <Reveal key={src} delay={k * 100} className="overflow-hidden rounded-[32px] bg-white">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={src} alt={alt} loading="lazy" className="aspect-[4/3] w-full object-cover" />
                <div className="p-6 sm:p-8">
                  <h3 className="text-2xl font-semibold">{title}</h3>
                  <p className={`${s.pretty} mt-2 text-base text-[#3B4C60]`}>{text}</p>
                </div>
              </Reveal>
            ))}
          </div>
        </section>

        <section id="how" className="mx-auto max-w-7xl scroll-mt-8 px-4 py-24 sm:px-8">
          <Reveal className="mb-12 max-w-[680px]">
            <p className="text-sm font-semibold text-[#0E7490]">How it works</p>
            <h2 className={`${s.grad} mt-3 text-4xl font-semibold tracking-tight sm:text-5xl`}>From install to insight <br />in three steps</h2>
          </Reveal>
          <div className="grid gap-8 lg:grid-cols-2">
            <ol className="m-0 flex list-none flex-col gap-4 p-0">
              {STEPS.map(([t, d], k) => (
                <Reveal as="li" key={t} delay={k * 100} className="flex gap-4 rounded-[24px] border border-[#C9D6E3] bg-white p-6">
                  <span className="flex h-10 w-10 flex-none items-center justify-center rounded-full bg-[#0B1B2E] font-mono text-sm text-white">0{k + 1}</span>
                  <div><h3 className="text-xl font-semibold">{t}</h3><p className={`${s.pretty} mt-2 text-base text-[#3B4C60]`}>{d}</p></div>
                </Reveal>
              ))}
            </ol>
            <Reveal delay={200}>
              <pre className="m-0 h-full overflow-x-auto rounded-[24px] bg-[#0B1B2E] p-6 font-mono text-sm leading-6 text-[#D7E1EC]" aria-label="Example SDK code"><code>{`import { FeatureTrack } from '@featuretrack/sdk';

const ft = new FeatureTrack({ apiKey: 'ft_live_…' });

ft.identify('user_95548', { plan: 'pro' });
ft.track('checkout_started', { cart_value: 129 });

if (await ft.isEnabled('new-checkout')) {
  ft.featureUsed('new-checkout');
}`}</code></pre>
            </Reveal>
          </div>
        </section>

        <section id="faq" className="mx-auto max-w-4xl scroll-mt-8 px-4 py-24 sm:px-8">
          <Reveal className="mb-12"><h2 className={`${s.grad} text-4xl font-semibold tracking-tight sm:text-5xl`}>Questions teams ask first</h2></Reveal>
          <div className="flex flex-col gap-3">
            {FAQ.map(([q, a]) => (
              <details key={q} className={`${s.faq} rounded-[24px] border border-[#C9D6E3] bg-white px-6`}>
                <summary className="flex items-center justify-between gap-4 py-5 text-lg font-semibold">
                  {q}
                  <svg className={`${s.plus} flex-none`} width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" aria-hidden="true"><path d="M12 5v14M5 12h14" /></svg>
                </summary>
                <p className={`${s.pretty} m-0 pb-6 text-base text-[#3B4C60]`}>{a}</p>
              </details>
            ))}
          </div>
        </section>

        <section aria-labelledby="cta" className="px-4 pb-24 sm:px-8">
          <Reveal className="mx-auto flex max-w-7xl flex-col items-start gap-6 rounded-[32px] bg-[#0B1B2E] p-8 text-white sm:p-16">
            <h2 id="cta" className={`${s.hb} max-w-[680px] text-4xl font-semibold tracking-tight sm:text-5xl`} style={{ textWrap: 'balance' }}>Measure your next feature <br />from its first event</h2>
            <p className={`${s.pretty} max-w-[520px] text-lg text-[#C9D6E3]`}>Create a workspace, copy a key and send an event. Your dashboard fills in as it arrives.</p>
            <div className="flex flex-wrap items-center gap-4">
              <Link href="/register" className={`${s.btn} flex items-center gap-2 rounded-full bg-white px-6 py-3 text-base font-semibold text-[#0B1B2E] hover:bg-[#EEF3F8]`}>Create your workspace <Arrow /></Link>
              <span className="text-sm text-[#C9D6E3]">No credit card needed</span>
            </div>
          </Reveal>
        </section>
      </main>

      <footer className="mx-auto flex max-w-7xl flex-col gap-6 border-t border-[#C9D6E3] px-4 py-10 text-sm text-[#3B4C60] sm:flex-row sm:items-center sm:justify-between sm:px-8">
        <span className="flex items-center gap-2 font-semibold text-[#0B1B2E]">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M4 17l5-6 4 3 7-9" /></svg>FeatureTrack
        </span>
        <nav aria-label="Footer" className="flex flex-wrap gap-6">
          <a href="#features" className="hover:text-[#0B1B2E]">Product</a>
          <a href="#how" className="hover:text-[#0B1B2E]">How it works</a>
          <a href="#faq" className="hover:text-[#0B1B2E]">FAQ</a>
          <Link href="/login" className="hover:text-[#0B1B2E]">Sign in</Link>
          <Link href="/register" className="hover:text-[#0B1B2E]">Create your workspace</Link>
        </nav>
        <span>© 2026 M N Santhi Swarup. All rights reserved.</span>
      </footer>
    </div>
  );
}
