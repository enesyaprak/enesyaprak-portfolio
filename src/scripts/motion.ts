import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';
import 'lenis/dist/lenis.css';

gsap.registerPlugin(ScrollTrigger);

const header = document.querySelector<HTMLElement>('.site-header');
const headerOffset = () => (header ? -(header.offsetHeight + 16) : 0);

/* ---------- smooth scroll ---------- */
const lenis = new Lenis({ lerp: 0.1 });
lenis.on('scroll', ScrollTrigger.update);
lenis.on('scroll', ({ scroll }) => header?.classList.toggle('is-scrolled', scroll > 40));
gsap.ticker.add((time) => lenis.raf(time * 1000));
gsap.ticker.lagSmoothing(0);

for (const link of document.querySelectorAll<HTMLAnchorElement>('a[href*="#"]')) {
  link.addEventListener('click', (event) => {
    const url = new URL(link.href, location.href);
    if (url.pathname !== location.pathname || !url.hash) return;
    const target = document.getElementById(decodeURIComponent(url.hash.slice(1)));
    if (!target) return;
    event.preventDefault();
    lenis.scrollTo(target, { offset: headerOffset() });
    history.pushState(null, '', url.hash);
  });
}

/* ---------- görününce .is-in alanlar: katkı takvimi dolar, iş akışında paket ilerler ---------- */
for (const el of document.querySelectorAll<HTMLElement>('[data-contrib], [data-in]')) {
  ScrollTrigger.create({
    trigger: el,
    start: 'top 85%',
    once: true,
    onEnter: () => el.classList.add('is-in'),
  });
}

/* ---------- motion (only when the visitor allows it) ---------- */
const mm = gsap.matchMedia();

mm.add('(prefers-reduced-motion: no-preference)', () => {
  const heroFades = gsap.utils.toArray<HTMLElement>('[data-hero]');
  if (heroFades.length) {
    gsap.from(heroFades, {
      y: 20,
      autoAlpha: 0,
      duration: 1,
      stagger: 0.12,
      ease: 'power3.out',
    });
  }

  for (const el of gsap.utils.toArray<HTMLElement>('[data-reveal]')) {
    gsap.from(el, {
      y: 24,
      autoAlpha: 0,
      duration: 0.7,
      ease: 'power2.out',
      scrollTrigger: { trigger: el, start: 'top 88%', once: true },
    });
  }

  const groupItems = gsap.utils.toArray<HTMLElement>('[data-reveal-group] > *');
  if (groupItems.length) {
    gsap.set(groupItems, { y: 24, autoAlpha: 0 });
    ScrollTrigger.batch(groupItems, {
      start: 'top 90%',
      once: true,
      onEnter: (batch) =>
        gsap.to(batch, { y: 0, autoAlpha: 1, duration: 0.7, stagger: 0.06, ease: 'power2.out', overwrite: true }),
    });
  }
});

/* ---------- 'is-in' fallback: if ScrollTrigger never fires (print, odd viewports), reveal after load ---------- */
window.addEventListener('load', () => {
  window.setTimeout(() => ScrollTrigger.refresh(), 200);
});
