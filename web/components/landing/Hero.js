'use client';
import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import s from './landing.module.css';

// Every number here comes from the demo store in examples/demo-store.
const CARDS = [
  { src: '/landing/adoption.jpg', alt: 'A product manager reviews conversion on a laptop at her desk', pos: '50% 30%', label: 'Feature adoption', k: 'Adoption · New Checkout', v: '80.5%', delta: '+87.6% lift', dc: '#15803D', t: 'of exposed users paid, against 42.9% without it' },
  { src: '/landing/live.jpg', alt: 'A developer works from home at her laptop', pos: '50% 35%', label: 'Live events', k: 'Events today · Production', v: '233', delta: 'live', dc: '#0E7490', t: 'tracked from the demo store, seconds after each click' },
  { src: '/landing/funnels.jpg', alt: 'Teammates work on laptops around a table, seen from above', pos: '50% 50%', label: 'Funnels', k: 'Biggest drop off', v: '56.3%', delta: 'checkout', dc: '#C2410C', t: 'of shoppers who viewed a product never started checkout' },
  { src: '/landing/retention.jpg', alt: 'Two engineers pair on code at one laptop', pos: '50% 40%', label: 'Retention', k: 'Unique users · 7 days', v: '463', delta: '+187.6%', dc: '#15803D', t: '190 of them came back in the last seven days' },
];
const N = CARDS.length;

export const NAV_LINKS = [
  { href: '#features', label: 'Product' },
  { href: '#how', label: 'How it works' },
  { href: '#faq', label: 'FAQ' },
];

function Logo() {
  return (
    <span className="flex items-center gap-2 text-base font-semibold">
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M4 17l5-6 4 3 7-9" /></svg>
      FeatureTrack
    </span>
  );
}

function Nav() {
  const [open, setOpen] = useState(false);
  useEffect(() => {
    if (!open) return;
    const onKey = (e) => e.key === 'Escape' && setOpen(false);
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [open]);
  return (
    <>
      <nav aria-label="Main" className="relative z-[60] mx-auto mt-6 flex w-max items-center gap-6 rounded-full border border-[#C9D6E3] bg-white/85 py-2 pl-5 pr-2 backdrop-blur-xl">
        <Link href="/" className="text-[#0B1B2E] no-underline"><Logo /></Link>
        <div className={`${s.navLinks} flex items-center gap-6`}>
          {NAV_LINKS.map((l) => <a key={l.href} href={l.href} className="text-sm text-[#3B4C60] hover:text-[#0B1B2E]">{l.label}</a>)}
          <Link href="/login" className="text-sm text-[#3B4C60] hover:text-[#0B1B2E]">Sign in</Link>
          <Link href="/register" className={`${s.btn} rounded-full bg-[#0B1B2E] px-4 py-2 text-sm font-semibold text-white hover:bg-[#1c3350]`}>Create your workspace</Link>
        </div>
        <button type="button" className={`${s.burger} relative h-11 w-11 text-[#0B1B2E]`} aria-label={open ? 'Close menu' : 'Open menu'} aria-expanded={open} onClick={() => setOpen(!open)}>
          <span className={s.line} style={open ? { top: 21, transform: 'rotate(45deg)' } : { top: 16 }} />
          <span className={s.line} style={open ? { top: 21, transform: 'rotate(-45deg)' } : { top: 26 }} />
        </button>
      </nav>
      {open && (
        <div className={`${s.menu} ${s.menuOpen} flex flex-col justify-center gap-6 p-8`}>
          {[...NAV_LINKS, { href: '/login', label: 'Sign in' }].map((l, i) => (
            <a key={l.href} href={l.href} onClick={() => setOpen(false)} className={`${s.menuItem} text-4xl font-semibold text-[#0B1B2E]`} style={{ transitionDelay: `${100 + i * 50}ms` }}>{l.label}</a>
          ))}
          <Link href="/register" className={`${s.menuItem} self-start rounded-full bg-[#0B1B2E] px-6 py-3 text-base font-semibold text-white`} style={{ transitionDelay: '300ms' }}>Create your workspace</Link>
        </div>
      )}
    </>
  );
}

export function Hero() {
  const [i, setI] = useState(0);
  const [p, setP] = useState(0);
  const sentinel = useRef(null);
  const timer = useRef(null);

  // The deck shuffles by itself unless the visitor asked for less motion.
  const restart = () => {
    clearInterval(timer.current);
    if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      timer.current = setInterval(() => setI((x) => (x + 1) % N), 4200);
    }
  };
  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    restart();
    mq.addEventListener('change', restart);
    return () => { clearInterval(timer.current); mq.removeEventListener('change', restart); };
  }, []);

  // Scroll progress through the first 800px, read with an IntersectionObserver instead of a scroll listener.
  useEffect(() => {
    const el = sentinel.current;
    if (!el || !('IntersectionObserver' in window)) return;
    const thresholds = Array.from({ length: 101 }, (_, k) => k / 100);
    const io = new IntersectionObserver((entries) => {
      for (const e of entries) {
        const h = e.boundingClientRect.height || 1;
        setP(Math.round(Math.max(0, Math.min(1, -e.boundingClientRect.top / h)) * 100) / 100);
      }
    }, { threshold: thresholds });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  const go = (d) => { setI((x) => (x + d + N) % N); restart(); };
  const cur = CARDS[i];

  return (
    <section className={s.run} aria-label="Introduction">
      <div ref={sentinel} className={s.sentinel} aria-hidden="true" />
      <div className={s.stage} style={{ '--p': p }}>
        {[2, 1].map((r) => {
          const c = CARDS[(i + r) % N];
          return (
            <div key={r} className={s.back} aria-hidden="true" style={{ transform: r === 1 ? 'translate(24px, 14px) rotate(4deg) scale(0.97)' : 'translate(44px, 26px) rotate(8deg) scale(0.94)' }}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={c.src} alt="" style={{ objectPosition: c.pos }} />
            </div>
          );
        })}
        <div className={s.zoom}>
          <div className={s.shift}>
            {CARDS.map((c, n) => (
              // eslint-disable-next-line @next/next/no-img-element
              <img key={c.src} src={c.src} alt={n === i ? c.alt : ''} aria-hidden={n !== i} className={s.photo} fetchPriority={n === 0 ? 'high' : 'auto'}
                style={{ objectPosition: c.pos, opacity: n === i ? 1 : 0, transform: `scale(${n === i ? 1 : 1.08})` }} />
            ))}
          </div>
        </div>

        <div className="relative z-20 px-4"><Nav /></div>

        <div className="relative z-10 mx-auto max-w-7xl px-4 pt-8 sm:px-8 sm:pt-14">
          <div className={`${s.glass} flex max-w-[600px] flex-col gap-6 rounded-[32px] p-6 sm:p-8`}>
            <span className="flex items-center gap-2 self-start rounded-full bg-[#D7F0F5] px-3 py-2 text-sm font-medium text-[#0E7490]" aria-live="polite">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M4 17l5-6 4 3 7-9" /></svg>
              {cur.label}
            </span>
            <h1 className={`${s.grad} ${s.hb} m-0 max-w-[680px] text-4xl font-semibold leading-[1.05] tracking-tight sm:text-6xl`}>
              Know what your users <br />actually do, then <br />build more of it
            </h1>
            <p className={`${s.pretty} m-0 max-w-[500px] text-lg text-[#3B4C60]`}>
              Install one SDK and FeatureTrack shows adoption, drop off and lift for every feature, from your first event.
            </p>
            <div className="flex flex-wrap items-center gap-4">
              <Link href="/register" className={`${s.btn} rounded-full bg-[#0B1B2E] px-6 py-3 text-base font-semibold text-white hover:bg-[#1c3350]`}>Create your workspace</Link>
              <span className="text-sm text-[#3B4C60]">No credit card needed</span>
            </div>
            <div className={`${s.ctrls} flex items-center gap-3`}>
              <button type="button" onClick={() => go(-1)} aria-label="Previous photo" className={`${s.btn} flex h-11 w-11 items-center justify-center rounded-full border border-[#C9D6E3] bg-[#F7FAFC] hover:bg-white`}>
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M15 6l-6 6 6 6" /></svg>
              </button>
              <button type="button" onClick={() => go(1)} aria-label="Next photo" className={`${s.btn} flex h-11 w-11 items-center justify-center rounded-full border border-[#C9D6E3] bg-[#F7FAFC] hover:bg-white`}>
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M9 6l6 6-6 6" /></svg>
              </button>
              <div className="ml-2 flex gap-1.5" aria-hidden="true">
                {CARDS.map((c, n) => <span key={c.src} className={`${s.dot} h-2 rounded-full`} style={{ width: n === i ? 28 : 8, background: n === i ? '#0B1B2E' : '#B7C6D6' }} />)}
              </div>
              <span className={`${s.hint} ml-auto flex items-center gap-1.5 text-sm text-[#4A5B70]`}>
                Scroll
                <svg className={s.nudge} width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M12 5v14M6 13l6 6 6-6" /></svg>
              </span>
            </div>
          </div>
        </div>

        <div className={s.chip} aria-live="polite">
          <div className="rounded-[20px] bg-white/90 p-4 shadow-[0_16px_48px_rgba(11,27,46,0.2)] backdrop-blur-xl sm:p-5">
            <div className="flex justify-between gap-3 text-sm text-[#4A5B70]"><span>{cur.k}</span><span className="font-semibold" style={{ color: cur.dc }}>{cur.delta}</span></div>
            <div className="mt-2 text-4xl font-semibold tracking-tight">{cur.v}</div>
            <div className={`${s.chipText} mt-2 text-sm text-[#3B4C60]`}>{cur.t}</div>
          </div>
        </div>
      </div>
    </section>
  );
}
