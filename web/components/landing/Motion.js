'use client';
import { useEffect, useRef, useState } from 'react';
import s from './landing.module.css';

/** Fades its children up once they scroll into view. */
export function Reveal({ children, className = '', delay = 0, as: Tag = 'div' }) {
  const ref = useRef(null);
  const [on, setOn] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el || !('IntersectionObserver' in window)) { setOn(true); return; }
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setOn(true); io.disconnect(); } }, { rootMargin: '0px 0px -10% 0px' });
    io.observe(el);
    return () => io.disconnect();
  }, []);
  return <Tag ref={ref} className={`${s.reveal} ${on ? s.revealIn : ''} ${className}`} style={{ transitionDelay: `${delay}ms` }}>{children}</Tag>;
}

/** Large tagline whose words light up one at a time as they cross the middle of the screen. */
export function Tagline({ lines }) {
  const words = lines.flatMap((line, li) => line.split(' ').map((w, wi) => ({ w, br: wi === 0 && li > 0 })));
  const refs = useRef([]);
  const [lit, setLit] = useState(() => new Set());
  useEffect(() => {
    if (!('IntersectionObserver' in window)) { setLit(new Set(words.map((_, k) => k))); return; }
    const io = new IntersectionObserver((entries) => {
      setLit((prev) => {
        const next = new Set(prev);
        for (const e of entries) {
          const k = Number(e.target.dataset.k);
          // A word lights when it rises above the trigger line and dims again if the visitor scrolls back.
          if (e.isIntersecting || e.boundingClientRect.top < 0) next.add(k); else next.delete(k);
        }
        return next;
      });
    }, { rootMargin: '0px 0px -45% 0px' });
    refs.current.forEach((el) => el && io.observe(el));
    return () => io.disconnect();
  }, []);
  return (
    <h2 className="m-0 max-w-[880px] text-4xl font-semibold leading-tight tracking-tight sm:text-6xl sm:leading-none" style={{ textWrap: 'balance' }}>
      {words.map(({ w, br }, k) => (
        <span key={k}>
          {br && <br />}
          <span ref={(el) => { refs.current[k] = el; }} data-k={k} className={`${s.word} ${lit.has(k) ? s.wordOn : ''}`}>{w}</span>{' '}
        </span>
      ))}
    </h2>
  );
}
