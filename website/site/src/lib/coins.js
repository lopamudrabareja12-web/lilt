// Coin physics: real cookie coins (our cutout) that fall, bounce off the page's own letters, pile up and can be thrown.
// One world per section. The section's text is turned into solid ground by drawing its glyphs and reading back the ink,
// so coins land on the actual letter shapes. The engine sleeps while its section is off screen.
import Matter from 'matter-js';
import { gsap } from 'gsap';

const { Engine, Bodies, Body, Composite, Query, Constraint, Sleeping } = Matter;
const COIN_SRC = '/img/coin-cut-360.png'; // sharp at 2x for the big coins; already loaded by the hero
const VIS = 1.18; // the cutout image is drawn this much larger than the coin's collision circle (transparent margin)
let coinImg;
const loadCoin = () => coinImg ||= Object.assign(new Image(), { src: COIN_SRC });

// Solid ground from real text: draw every glyph where the browser put it, sample the ink on a grid, merge into rectangles.
function glyphRects(els, origin, cell) {
  const W = Math.ceil(origin.width / cell), H = Math.ceil(origin.height / cell);
  const cv = document.createElement('canvas'); cv.width = W; cv.height = H;
  const ctx = cv.getContext('2d', { willReadFrequently: true });
  ctx.scale(1 / cell, 1 / cell);
  for (const el of els) {
    const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
    for (let n = walker.nextNode(); n; n = walker.nextNode()) {
      if (n.parentElement.closest('.sr')) continue;
      const cs = getComputedStyle(n.parentElement);
      ctx.font = `${cs.fontStyle} ${cs.fontWeight} ${cs.fontSize} ${cs.fontFamily}`;
      const range = document.createRange();
      for (let i = 0; i < n.length; i++) {
        const ch = n.data[i]; if (!ch.trim()) continue;
        range.setStart(n, i); range.setEnd(n, i + 1);
        const r = range.getBoundingClientRect(); if (!r.width) continue;
        const m = ctx.measureText(ch);
        ctx.fillText(ch, r.left - origin.left, r.top - origin.top + m.fontBoundingBoxAscent);
      }
    }
  }
  const px = ctx.getImageData(0, 0, W, H).data, rects = [], open = new Map();
  for (let y = 0; y < H; y++) {
    const runs = [];
    for (let x = 0; x < W; x++) {
      if (px[(y * W + x) * 4 + 3] > 110) { const s = x; while (x < W && px[(y * W + x) * 4 + 3] > 110) x++; runs.push([s, x]); }
    }
    const next = new Map();
    for (const [s, e] of runs) {
      const k = s + ':' + e, r = open.get(k);
      if (r) { r.h++; next.set(k, r); } else { const nr = { x: s, y, w: e - s, h: 1 }; rects.push(nr); next.set(k, nr); }
    }
    open.clear(); next.forEach((v, k) => open.set(k, v));
  }
  return rects.map((r) => ({ x: r.x * cell, y: r.y * cell, w: r.w * cell, h: r.h * cell }));
}

export function coinWorld(section, o) {
  const opts = { max: 60, radius: () => 30, text: () => [], solids: () => [], circles: () => [], floor: () => null, ...o };
  loadCoin();
  const engine = Engine.create({ enableSleeping: true, gravity: { y: 1.1 } });
  const cv = document.createElement('canvas');
  cv.className = 'coin-canvas'; cv.setAttribute('aria-hidden', 'true');
  section.prepend(cv);
  const ctx = cv.getContext('2d');
  let box, statics = [], coins = [], pills = [], drag = null, running = false, acc = 0;

  function build() {
    box = section.getBoundingClientRect();
    const dpr = Math.min(devicePixelRatio || 1, 2);
    cv.width = Math.round(box.width * dpr); cv.height = Math.round(box.height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    Composite.remove(engine.world, statics); statics = [];
    const rel = (r) => ({ x: r.left - box.left, y: r.top - box.top, w: r.width, h: r.height });
    const add = (b) => { statics.push(b); };
    const floorEl = opts.floor();
    const floorY = floorEl ? rel(floorEl.getBoundingClientRect()).y : box.height;
    const T = 200;
    add(Bodies.rectangle(box.width / 2, floorY + T / 2, box.width * 3, T, { isStatic: true }));
    const inset = parseFloat(getComputedStyle(section).paddingLeft) || 0; // walls sit inside the page margin
    add(Bodies.rectangle(inset - T / 2, floorY / 2 - 2000, T, floorY + 4000, { isStatic: true }));
    add(Bodies.rectangle(box.width - inset + T / 2, floorY / 2 - 2000, T, floorY + 4000, { isStatic: true }));
    const cell = Math.max(5, Math.round(box.width / 220));
    for (const r of glyphRects(opts.text(), box, cell)) add(Bodies.rectangle(r.x + r.w / 2, r.y + r.h / 2, r.w, r.h, { isStatic: true }));
    for (const el of opts.solids()) { const r = rel(el.getBoundingClientRect()); if (r.w) add(Bodies.rectangle(r.x + r.w / 2, r.y + r.h / 2, r.w, r.h, { isStatic: true, chamfer: { radius: Math.min(r.h / 2, 24) } })); }
    for (const el of opts.circles()) { const r = rel(el.getBoundingClientRect()); if (r.w) add(Bodies.circle(r.x + r.w / 2, r.y + r.h / 2, r.w / 2, { isStatic: true })); }
    Composite.add(engine.world, statics);
    [...coins, ...pills].forEach((b) => Sleeping.set(b, false));
    floor = floorY;
  }
  let floor = 0;

  function coin(x, y, vx = 0, vy = 0, size = 1) {
    const r = opts.radius() * size * (0.92 + Math.random() * 0.16);
    const b = Bodies.circle(x, y, r, { restitution: 0.42, friction: 0.35, frictionAir: 0.008, density: 0.002 });
    Body.setAngle(b, Math.random() * Math.PI * 2);
    Body.setVelocity(b, { x: vx, y: vy });
    Body.setAngularVelocity(b, (Math.random() - 0.5) * 0.3);
    b.r = r; coins.push(b); Composite.add(engine.world, b);
    if (coins.length > opts.max) Composite.remove(engine.world, coins.shift());
    wake();
    return b;
  }

  // DOM elements as bodies (the ingredient labels): the element follows its body every frame
  function pill(el, x, y) {
    const w = el.offsetWidth, h = el.offsetHeight;
    const b = Bodies.rectangle(x, y, w, h, { chamfer: { radius: h / 2 }, restitution: 0.3, friction: 0.5, density: 0.0016 });
    Body.setAngle(b, (Math.random() - 0.5) * 0.5);
    b.el = el; b.w = w; b.h = h; pills.push(b); Composite.add(engine.world, b);
    wake();
    return b;
  }

  function draw() {
    ctx.clearRect(0, 0, box.width, box.height);
    if (coinImg.complete) for (const b of coins) {
      const s = b.r * 2 * VIS;
      ctx.save(); ctx.translate(b.position.x, b.position.y); ctx.rotate(b.angle);
      ctx.drawImage(coinImg, -s / 2, -s / 2, s, s); ctx.restore();
    }
    for (const b of pills) b.el.style.transform = `translate(${b.position.x - b.w / 2}px, ${b.position.y - b.h / 2}px) rotate(${b.angle}rad)`;
  }

  // Words want to be read: a label that ends up tilted or upside down slowly rights itself (unless it is being held)
  function upright() {
    for (const b of pills) {
      if (drag?.bodyB === b) continue;
      const a = Math.atan2(Math.sin(b.angle), Math.cos(b.angle));
      if (Math.abs(a) < 0.02 && Math.abs(b.angularVelocity) < 0.002) continue;
      Sleeping.set(b, false);
      Body.setAngularVelocity(b, b.angularVelocity * 0.92 - a * 0.012);
    }
  }
  function step() { upright(); Engine.update(engine, 1000 / 60); }

  // Runs on GSAP's ticker (the same clock as Lenis and every scroll tween), only while the section is on screen
  function frame(_t, dtMs) {
    acc += Math.min(48, dtMs);
    while (acc >= 1000 / 60) { step(); acc -= 1000 / 60; }
    draw();
  }
  function wake() { if (!running && visible) { running = true; acc = 0; gsap.ticker.add(frame); } }
  function sleep() { if (running) { running = false; gsap.ticker.remove(frame); } }

  let visible = false;
  new IntersectionObserver(([e]) => { visible = e.isIntersecting; visible ? wake() : sleep(); }).observe(section);

  // Tap or click empty space: a coin drops from there. With a mouse, grab a coin (or label) and throw it.
  const local = (e) => ({ x: e.clientX - box.left, y: e.clientY - box.top });
  let down = null;
  section.addEventListener('pointerdown', (e) => {
    if (e.button || e.target.closest('a, button, input, label')) return;
    box = section.getBoundingClientRect();
    const p = local(e);
    if (e.pointerType === 'mouse') {
      const hit = Query.point([...coins, ...pills], p)[0];
      if (hit) {
        Sleeping.set(hit, false);
        drag = Constraint.create({ pointA: p, bodyB: hit, pointB: { x: p.x - hit.position.x, y: p.y - hit.position.y }, stiffness: 0.12, damping: 0.08, length: 0 });
        Composite.add(engine.world, drag); section.classList.add('grabbing'); wake();
        e.preventDefault(); return;
      }
      coin(p.x, p.y, (Math.random() - 0.5) * 4, -2);
    } else down = { ...p, t: performance.now() };
  });
  section.addEventListener('pointermove', (e) => {
    if (e.pointerType !== 'mouse') return;
    box = section.getBoundingClientRect();
    const p = local(e);
    if (drag) { drag.pointA = p; return; }
    section.classList.toggle('can-grab', Query.point([...coins, ...pills], p).length > 0);
  });
  addEventListener('pointerup', (e) => {
    if (drag) { Composite.remove(engine.world, drag); drag = null; section.classList.remove('grabbing'); }
    if (down && e.pointerType !== 'mouse') {
      const p = local(e);
      if (Math.hypot(p.x - down.x, p.y - down.y) < 10 && performance.now() - down.t < 350 && !e.target.closest('a, button')) coin(p.x, p.y, (Math.random() - 0.5) * 3, -1);
      down = null;
    }
  });

  let rt;
  const rebuild = () => { clearTimeout(rt); rt = setTimeout(build, 150); };
  addEventListener('resize', rebuild);
  document.fonts.ready.then(build);
  build();

  const api = {
    coin, pill, rebuild,
    get bodies() { return { coins, pills, statics }; },
    step(ms) { for (let t = 0; t < ms; t += 1000 / 60) step(); draw(); },
    get floor() { return floor; },
    get width() { return box.width; },
    rain(n, { every = 70, from = () => ({ x: Math.random() * box.width, y: -60 }) } = {}) {
      for (let i = 0; i < n; i++) setTimeout(() => { const p = from(i); coin(p.x, p.y, (Math.random() - 0.5) * 2, 2); }, i * every);
    },
  };
  if (location.search.includes('debug')) (window.__coins ||= []).push(api); // test hook: step the physics by hand
  return api;
}
