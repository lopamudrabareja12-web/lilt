// One motion engine for every page: Lenis smooth scroll on GSAP's ticker, so scroll and scrubbed tweens move in the same frame.
// Two easings (expo.out for arrivals, power3.inOut for state changes), 60 ms staggers.
import Lenis from 'lenis';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { SplitText } from 'gsap/SplitText';
gsap.registerPlugin(ScrollTrigger, SplitText);

export const motion = !matchMedia('(prefers-reduced-motion: reduce)').matches;
export const lenis = motion ? new Lenis({ lerp: 0.09, smoothWheel: true }) : null;
if (lenis) {
  lenis.on('scroll', ScrollTrigger.update);
  gsap.ticker.add((t) => lenis.raf(t * 1000));
  gsap.ticker.lagSmoothing(0);
}
export { gsap, ScrollTrigger, SplitText };
