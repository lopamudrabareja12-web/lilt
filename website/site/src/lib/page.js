// Page-wide behaviour: smooth scroll, headline and content reveals, photo parallax, the footer clock, the phone menu.
import { wave } from './wave.js';
import { gsap, ScrollTrigger, SplitText, lenis, motion } from './motion.js';

const OUT = 'expo.out', IO = 'power3.inOut';

export function initPage() {
  if (motion) {
    // Headlines: each line rises out of its own mask as it arrives
    document.fonts.ready.then(() => {
      document.querySelectorAll('[data-lines]').forEach((h) => {
        const first = h.closest('[data-first]');
        SplitText.create(h, { type: 'lines', mask: 'lines', linesClass: 'ln', autoSplit: true,
          onSplit: (self) => gsap.from(self.lines, first
            ? { yPercent: 40, duration: 1.3, ease: OUT, stagger: 0.07 }
            : { yPercent: 110, duration: 1.15, ease: OUT, stagger: 0.07, scrollTrigger: { trigger: h, start: 'top 88%', once: true } }) });
      });
      ScrollTrigger.refresh();
    });

    // First-screen copy never hides (it is what the visitor reads first); it only glides into place
    gsap.from('[data-first] [data-reveal]', { y: 24, duration: 1.2, ease: OUT, stagger: 0.07, delay: 0.15 });

    // Copy, prices and buttons drift up in sequence: the ones already on screen at once, the rest as they arrive
    const show = (b, delay = 0) => gsap.to(b, { y: 0, opacity: 1, duration: 1.1, ease: OUT, stagger: 0.07, delay, overwrite: true });
    const reveals = gsap.utils.toArray('[data-reveal]').filter((el) => !el.closest('[data-first]'));
    const inView = reveals.filter((el) => el.getBoundingClientRect().top < innerHeight * 0.92);
    show(inView, 0.2);
    ScrollTrigger.batch(reveals.filter((el) => !inView.includes(el)), { start: 'top 92%', once: true, onEnter: (b) => show(b) });

    // Photos settle from a slight zoom and drift inside their frame while scrolling
    document.querySelectorAll('[data-par]').forEach((f) => {
      const img = f.querySelector('img, video'); if (!img) return;
      gsap.fromTo(img, { yPercent: -6 }, { yPercent: 0, ease: 'none', scrollTrigger: { trigger: f, start: 'top bottom', end: 'bottom top', scrub: true } });
      gsap.from(img, { scale: 1.12, duration: 1.8, ease: OUT, scrollTrigger: { trigger: f, start: 'top 90%', once: true } });
    });

    // Numbered coins roll in
    gsap.utils.toArray('[data-roll] img').forEach((c) => {
      gsap.from(c, { rotate: '-=240', x: -40, duration: 1.6, ease: OUT, scrollTrigger: { trigger: c, start: 'top 90%', once: true } });
    });

    // Same-page links glide
    document.querySelectorAll('a[href*="#"]').forEach((a) => a.addEventListener('click', (e) => {
      const u = new URL(a.href); if (u.pathname !== location.pathname) return;
      const el = document.getElementById(u.hash.slice(1)); if (!el) return;
      e.preventDefault(); lenis.scrollTo(el, { offset: -24, duration: 1.6 }); history.replaceState(null, '', u.hash);
    }));
    addEventListener('load', () => ScrollTrigger.refresh());
  }

  // Footer clock, India time
  const clock = document.querySelector('[data-clock]');
  if (clock) {
    const fmt = new Intl.DateTimeFormat('en-IN', { hour: '2-digit', minute: '2-digit', hour12: false, timeZone: 'Asia/Kolkata' });
    const tick = () => { clock.textContent = fmt.format(new Date()); };
    tick(); setInterval(tick, 15000);
  }

  // Phone menu: the panel wipes down, links rise in sequence, reverse on close
  const btn = document.querySelector('.menu-btn');
  const menu = document.getElementById('menu');
  if (btn && menu) {
    const links = [...menu.querySelectorAll('nav a')];
    let open = false;
    const set = (v) => {
      if (v === open) return; open = v;
      btn.setAttribute('aria-expanded', String(v));
      btn.innerHTML = wave(v ? 'Close' : 'Menu');
      document.documentElement.classList.toggle('menu-open', v);
      v ? lenis?.stop() : lenis?.start();
      document.body.style.overflow = v ? 'hidden' : '';
      gsap.killTweensOf([menu, links]);
      if (v) {
        menu.hidden = false; links[0]?.focus({ preventScroll: true });
        if (!motion) return;
        gsap.fromTo(menu, { clipPath: 'inset(0 0 100% 0)' }, { clipPath: 'inset(0 0 0% 0)', duration: 0.75, ease: IO });
        gsap.fromTo(links, { yPercent: 60, opacity: 0 }, { yPercent: 0, opacity: 1, duration: 0.9, ease: OUT, stagger: 0.05, delay: 0.25 });
      } else if (!motion) menu.hidden = true;
      else gsap.to(menu, { clipPath: 'inset(0 0 100% 0)', duration: 0.6, ease: IO, onComplete: () => { if (!open) menu.hidden = true; } });
    };
    btn.addEventListener('click', () => set(!open));
    links.forEach((a) => a.addEventListener('click', () => set(false)));
    addEventListener('keydown', (e) => { if (e.key === 'Escape' && open) { set(false); btn.focus(); } });
  }
}
