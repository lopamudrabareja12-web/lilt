# Lilt

Pre-order site for **Lilt**, hand-baked cookie coins and big cookies (by Lopamudra Bareja). Payments are **live** through Razorpay, so real money moves: be careful with anything touching checkout.

**Two sites, two Vercel projects** (team `lopa2`):
- https://lilt-checkout.vercel.app : the **original** one-page site (`~/Desktop/lilt-checkout`), project `lilt-checkout`. It holds the Razorpay and sheet env vars and runs every payment.
- https://lilt-preorder.vercel.app : **this redesign**, project `lilt-preorder` (public, no env vars). `vercel.json` forwards `/api/*` to lilt-checkout.vercel.app, and `.vercelignore` leaves `site/api/` out of the deploy. The two APIs are the same code (only CommonJS vs ES modules); if you change one, change the other.
- Both log to the same orders sheet; the Razorpay webhook points at lilt-checkout.vercel.app and covers payments from both.

## The idea (don't lose it)
**The coin.** The cookie is small and round like a coin, and the site counts in coins: the hero is "Lilt cookies" (was "cookie coins" until the founder asked to change it, 2026-11-16) with every **o** a real coin, prices sit on stacks of coins, the cart is a jar in the top-right corner that fills with coins, the 404 is a coin that rolled away. New work should come from the coin too.

**Direction: "The Lilt Mint"** (2026-11-13): one live coin you can play with, from ingredients to your jar. Built so far: coin physics (tap the hero and a coin drops and lands on the letters of "cookie coins"; the ingredients drop in as words and pile up; coins rain onto the footer wordmark; with a mouse you can grab and throw them). Planned: coins stacking into the price towers and tipping into the jar, a Flow video of ingredients combining into a coin, the snap with chocolate melt, the big cookie landing with a crumb burst, a coin rolling through the 4 steps. Brief: `brief/IDEA.md`, `brief/MESSAGE.md`.

## Layout
- `site/`: the website (Astro 5, static) plus Vercel functions in `site/api/`. Deploy from `site/`.
  - `src/pages/`: `index` (home), `coin-jar`, `big-cookie`, `how-it-works`, `order` (cart + checkout), `help`, `404`.
  - `src/layouts/Base.astro`: head, nav, jar cart, phone menu, footer (place + IST clock, Disojo credit), toast.
  - `src/data/site.js`: every fact and price the visitor reads. Copy comes from the original pre-order page and the jar label only.
  - `src/lib/coins.js`: coin physics (matter-js). `coinWorld(section, {text, solids, circles, floor})` turns the section's real text into solid ground by tracing the glyphs, draws coins from `coin-cut-360.png`, tap to drop, mouse to grab and throw, labels (`pill()`) right themselves so they stay readable. Runs on GSAP's ticker, only while on screen. `?debug` in the URL exposes `window.__coins` with `step(ms)` for testing in a hidden browser.
  - `src/lib/cart.js`: cart in localStorage, `[data-add="jar|big|both"]` buttons, the coin that flies into the jar.
  - `src/lib/wave.js`: the letter roll every text button has (Disojo rule).
  - `src/styles/site.css`: tokens (one page colour `--surface`, type scale `--t-*`, spacing `--sec`), buttons, reveals, `.melt` edge fades. The browser scrollbar is hidden on purpose (the founder's call: nothing should show how long the page is).
  - `src/lib/motion.js`: Lenis smooth scroll on GSAP's ticker, plus GSAP, ScrollTrigger and SplitText. `src/lib/page.js` uses it for headline line reveals (`data-lines`), staggered reveals (`data-reveal`), photo parallax (`data-par`), coin rolls (`data-roll`) and the phone menu. Anything inside `data-first` (first screen) is never hidden, it only glides in.
  - `api/create-order.js` sets the amount from `api/_lib/config.js` (never trust the browser). `api/verify-payment.js` checks the signature and logs to the sheet. `api/razorpay-webhook.js` logs from Razorpay directly (raw body, body parser off). `api/_lib/orders-sheet.js` is the only place that knows about the Google Sheet.
- `google-sheet/Code.gs`: Apps Script that lives in the orders sheet; de-duplicates by Payment ID.
- `assets/`: originals (`original/`, the two real phone photos) and Google Flow images/videos (`flow/`, AI-made from the real coin; see `flow/SOURCES.md`).
- `brief/`: idea, message, Flow prompts, screenshots.
- `SETUP.md`: env vars, sheet and webhook setup.

## Rules
- **Prices (2026-11-16):** jar ₹299, big cookie ₹159, both ₹458. Deployed on both sites; lilt-checkout's `api/_lib/config.js` is what is charged.
- **Prices live in two places**: `site/api/_lib/config.js` (charged) and `site/src/data/site.js` (shown). Change both.
- **Never invent content.** No ingredients, city, delivery area, contact details or policy text until the founder supplies them (list under "Missing" in `brief/MESSAGE.md`). No fake reviews or counts.
- **AI photos** (Google Flow, see `assets/flow/SOURCES.md`) must look like the real cookie; if one stops looking like it, drop it. Replace with real photos when they exist. (The footer AI note was removed at the owner's request, 2026-11-13.)
- **Secrets only in Vercel env vars**: `RAZORPAY_KEY_ID`, `RAZORPAY_KEY_SECRET`, `RAZORPAY_WEBHOOK_SECRET`, `ORDERS_SHEET_URL`, `ORDERS_SHEET_SECRET`. Redeploy after changing them.
- **Colours: the founder's light theme (2026-11-16)**, as tokens in `site.css`:
  - Cream `#FBF3E6`: the page (`--surface`)
  - White: cards (`--card`)
  - Cocoa `#3B1F17`: text and dark panels (`--chip`)
  - Muted brown `#7A6258`: secondary text
  - Line `#E8D9C6`: borders
  - Soft cream `#F3E3CF`: soft panels
  - Berry pink `#B02A52`: buttons and headings (`--berry`)
  - Caramel `#C9812F`: highlights and dashed borders (`--caramel`)
  - Light cocoa `#D8BFAE`: text on dark (`--on-dark`)
  
  Every section still sits on the one page colour. The photos are graded so their backgrounds match it, and their edges fade out (`.melt`, masks):
  - first grade (to the old #EBDFD3): `assets/web-graded-ebdfd3/`
  - ungraded originals: `assets/web-ungraded/`
  - the current photos are those copies run through an ffmpeg `lutrgb`. It leaves every tone below about 170/160/145 (r/g/b) untouched, so the cookies keep their colour, and lifts only the light background to #FBF3E6. The founder asked that the cookies' colour never change. Re-grade any new photo the same way.
- Fonts: Bricolage Grotesque (hero wordmark, logo, body, buttons, prices; its round o is what the coin replaces) and Newsreader (all headings; italic `<em>` in dough brown is the accent, one word per heading). No third face, no Inter/Fraunces.
- Sizes come from the `--t-*` tokens in `site.css`; only the hero "cookie coins" is huge.
- Every text button gets `set:html={wave('Label')}`. One label per intent: "Pre-order", "Add a jar", "Add a big cookie", "Add both".
- `api/` is ES modules (the site's package.json has `"type": "module"`).
- Scroll-scrubbed videos must be all-intra (`-g 1`). The old jar-fill video (graded, 1920 and phone) is parked in `assets/web-video/`; the jar-fill section was dropped (the founder's call: "scrolling to just fill the jar is pointless").
- **What's not in it** is a calm static row of five (a list on phone), no physics: the falling pile was "not looking classy" (founder, 2026-11-16). It is in `src/data/site.js` (`INGREDIENTS`), word for word from the founder (2026-11-16): no maida, no refined sugar, no milk, no preservatives, low cal. It replaced the ingredient list at her request. Add no other health claims unless she states them. Allergen wording needs her confirmation.

## Run and check
- `cd site && npm install && npm run dev` (pages only, port 4710; `/api` needs Vercel).
- Build: `npm run build`.
- **Deploy this redesign:** from `site/` (linked to project `lilt-preorder`), `vercel deploy --prod`. It cannot touch the original. Check `site/.vercel/project.json` says `lilt-preorder` first.
- Test risky checkout changes with Razorpay **test** keys (UPI `success@razorpay`, card `4111 1111 1111 1111`).

## 2026-11-17: only site
This is now the only Lilt site. The old lilt-checkout.vercel.app pages redirect here; that project is kept only as the payment backend this site's `/api/*` forwards to.
