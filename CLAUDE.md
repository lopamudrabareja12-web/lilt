# Lilt: website and payments (handover)

Everything for the Lilt pre-order site, as it stood on 2026-11-18. To pick it up in Claude, share this repo and ask it to read this file first, then `website/CLAUDE.md` and `payments/CLAUDE.md`.

## What is live
- **The site:** https://lilt-preorder.vercel.app (Vercel project `lilt-preorder`, team `lopa2`). This is the only Lilt site.
- **Payments:** https://lilt-checkout.vercel.app (Vercel project `lilt-checkout`, team `lopa2`). It used to be the original one-page site. Since 2026-11-17 every page there redirects to the site above, and the project only runs the payment backend:
  - `/api/create-order`, `/api/verify-payment` and `/api/razorpay-webhook`
  - it holds all the Razorpay and order-sheet secrets as Vercel env vars

  The site's `vercel.json` forwards `/api/*` to it. **Don't delete the `lilt-checkout` project**, or checkout breaks.
- Razorpay is in **live** mode, so real money moves.

## Folders
| Folder | Was on the Mac at | What it is |
|---|---|---|
| `website/` | `~/Desktop/lilt-site` | The Astro site. Deploy from `website/site/`. Also holds `assets/` (photos and videos), `brief/`, `google-sheet/` and `SETUP.md`. |
| `payments/` | `~/Desktop/lilt-checkout` | The payment backend (`api/`) plus the old `index.html`, which is no longer served. |

The notes inside each folder still use the old Mac paths. Read them as these folders.

## Not in the repo, on purpose
- **Secrets.** `RAZORPAY_KEY_ID`, `RAZORPAY_KEY_SECRET`, `RAZORPAY_WEBHOOK_SECRET`, `ORDERS_SHEET_URL` and `ORDERS_SHEET_SECRET` live only in Vercel (project `lilt-checkout` → Settings → Environment Variables). Never put them in code or in a chat.
- `node_modules`, `dist` and the `.vercel` link folders. Run `npm install`, then `vercel link` to the right project, before deploying.

## Current state (2026-11-18)
- **Prices:** jar ₹299, big cookie ₹159, both ₹458. The charged price is in `payments/api/_lib/config.js`; the price shown is in `website/site/src/data/site.js`.
- **Colours:** the founder's light theme (cream, berry, caramel, cocoa). The cookies in the photos must never change colour; only the backgrounds are graded.
- **"What's not in it"** reads, word for word: no maida, no refined sugar, no milk, no preservatives, low cal. Add no other health claims unless the founder gives them.

## Open items
1. **A failed UPI payment (2026-11-17).** A QR payment was debited from the buyer, but Razorpay marked it failed and the QR never updated. That's a bank or UPI timeout, not a site bug.
   - In the Razorpay dashboard (Transactions → Payments), check the payment's status.
   - Make sure automatic capture is on, so a late confirmation still completes the order.
   - The buyer's bank should reverse the money within about 1 to 5 working days. If it doesn't, they should raise a complaint in their UPI app with the UTR number.
2. **No test order at the new prices yet.** Make one small real order on a phone to confirm the full flow, then refund it from the Razorpay dashboard.
3. **Ask the founder** whether chocolate chips are an ingredient, and what the allergen wording should be.

## Rules
- Never invent content: no ingredients, health claims, city, contact details, policies, reviews or numbers.
- Change prices in both places (charged and shown).
- Test risky checkout changes with Razorpay test keys first.
