// The jar is the cart. Stored in this browser only; prices are re-checked on the server at payment.
const KEY = 'lilt-cart';
const MAX = 20;
const listeners = new Set();

export function getCart() {
  try {
    const c = JSON.parse(localStorage.getItem(KEY) || '{}');
    return { big: clamp(c.big), jar: clamp(c.jar) };
  } catch { return { big: 0, jar: 0 }; }
}
export function setCart(c) {
  const next = { big: clamp(c.big), jar: clamp(c.jar) };
  try { localStorage.setItem(KEY, JSON.stringify(next)); } catch {}
  render(next);
  listeners.forEach((fn) => fn(next));
  return next;
}
export function onCart(fn) { listeners.add(fn); fn(getCart()); return () => listeners.delete(fn); }
export const MAX_QTY = MAX;

function clamp(n) { n = Math.round(Number(n) || 0); return Math.max(0, Math.min(MAX, n)); }

function render(c) {
  const el = document.querySelector('[data-cart]');
  if (!el) return;
  const n = c.big + c.jar;
  el.classList.toggle('has', n > 0);
  el.querySelector('[data-cart-n]').textContent = n;
  el.setAttribute('aria-label', `Your order: ${n} item${n === 1 ? '' : 's'}`);
  // Coins in the jar: one per item, up to 9 visible, stacked from the bottom.
  const g = el.querySelector('.coins');
  const shown = Math.min(n, 9);
  const spots = [[16,48],[26,49],[34,47],[13,40],[23,40],[33,39],[18,32],[28,31],[23,24]];
  g.innerHTML = spots.slice(0, shown).map(([x, y]) => `<circle cx="${x}" cy="${y}" r="5.2"/>`).join('');
}

function fly(from) {
  const jar = document.querySelector('[data-cart]');
  if (!jar || !from || matchMedia('(prefers-reduced-motion: reduce)').matches) { jar?.classList.add('bump'); return; }
  const a = from.getBoundingClientRect();
  const b = jar.getBoundingClientRect();
  const img = document.createElement('img');
  img.src = '/img/coin-cut-120.png'; img.alt = ''; img.className = 'fly';
  document.body.appendChild(img);
  const x0 = a.left + a.width / 2 - 28, y0 = a.top + a.height / 2 - 28;
  const x1 = b.left + b.width / 2 - 28, y1 = b.top + b.height / 2 - 24;
  const anim = img.animate([
    { transform: `translate(${x0}px, ${y0}px) scale(.6) rotate(0deg)`, opacity: 0 },
    { transform: `translate(${(x0 + x1) / 2}px, ${Math.min(y0, y1) - 120}px) scale(1.1) rotate(200deg)`, opacity: 1, offset: .5 },
    { transform: `translate(${x1}px, ${y1}px) scale(.35) rotate(400deg)`, opacity: 1 },
  ], { duration: 820, easing: 'cubic-bezier(.5,0,.3,1)' });
  anim.onfinish = () => { img.remove(); jar.classList.remove('bump'); void jar.offsetWidth; jar.classList.add('bump'); };
}

let toastTimer;
function toast(text) {
  const t = document.querySelector('.toast');
  if (!t) return;
  t.querySelector('[data-toast-text]').textContent = text;
  t.hidden = false;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => (t.hidden = true), 5000);
}

export function initCart() {
  render(getCart());
  addEventListener('storage', (e) => { if (e.key === KEY) setCart(getCart()); });

  document.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-add]');
    if (!btn) return;
    e.preventDefault();
    const what = btn.dataset.add;
    const qtyEl = btn.dataset.qtyFrom ? document.querySelector(btn.dataset.qtyFrom) : null;
    const n = qtyEl ? Math.max(1, Number(qtyEl.dataset.value) || 1) : 1;
    const c = getCart();
    if (what === 'both') { c.big += n; c.jar += n; }
    else c[what] += n;
    const capped = c.big > MAX || c.jar > MAX;
    setCart(c);
    fly(btn);
    const names = { jar: n > 1 ? `${n} jars` : 'A jar', big: n > 1 ? `${n} big cookies` : 'A big cookie', both: 'A big cookie and a jar' };
    toast(capped ? `You can order up to ${MAX} of each.` : `${names[what]} added to your jar.`);
  });

  // Quantity steppers on product pages: <div data-qty data-value="1"> with [data-d] buttons and an <output>.
  document.querySelectorAll('[data-qty]').forEach((q) => {
    const out = q.querySelector('output');
    q.addEventListener('click', (e) => {
      const b = e.target.closest('[data-d]');
      if (!b) return;
      const v = Math.max(1, Math.min(MAX, (Number(q.dataset.value) || 1) + Number(b.dataset.d)));
      q.dataset.value = v; out.textContent = v;
    });
  });
}
