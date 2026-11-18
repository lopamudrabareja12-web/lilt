# Lilt pre-order site

Pre-order landing page + checkout for **Lilt**, a hand-baked cookie brand. Live at https://lilt-checkout.vercel.app (Vercel team `lopa2`, project `lilt-checkout`). Payments are **live** via Razorpay. Real money moves, so be careful with anything touching checkout.

## Layout
- `index.html`: the whole page (HTML + CSS + JS in one file; product photos are inlined base64, so the file is large: edit it with targeted find/replace, don't rewrite it).
- `api/create-order.js`: creates a Razorpay order. **The server decides the amount** from `api/_lib/config.js`; never trust a price sent by the browser.
- `api/verify-payment.js`: checks Razorpay's payment signature after checkout, then logs the order to the sheet (best effort, never blocks the buyer).
- `api/razorpay-webhook.js`: Razorpay calls this on `order.paid` / `payment.captured`; verifies `X-Razorpay-Signature` against the raw body (body parser is disabled on purpose) and logs the order. Returns 500 if logging fails so Razorpay retries.
- `api/_lib/config.js`: prices, item names, max quantity.
- `api/_lib/orders-sheet.js`: sends one order row to the Google Sheet. Swap this file to track orders somewhere else.
- `api/_lib/razorpay.js`: reads keys from env, GET helper.
- `google-sheet/Code.gs`: Apps Script that lives in the Google Sheet (not deployed by Vercel). De-duplicates by Payment ID, so the site and the webhook can both report the same payment safely.
- `SETUP.md`: human setup steps (env vars, sheet, webhook).

## Rules
- **Prices exist in two places**: `api/_lib/config.js` (what's charged) and `index.html` (what's shown: the `ITEMS` list in the bottom `<script>`, the card prices, the "Want both?" price, and the meta description). Change them together.
- **Secrets only in Vercel env vars**: `RAZORPAY_KEY_ID`, `RAZORPAY_KEY_SECRET`, `RAZORPAY_WEBHOOK_SECRET`, `ORDERS_SHEET_URL`, `ORDERS_SHEET_SECRET`. Never commit keys; `.env*` is gitignored. After changing env vars, redeploy.
- Order details (name, phone, email, item counts) are stored in the Razorpay **order notes** at creation; the sheet row is built from Razorpay's records, not from the browser.
- If you change the sheet's columns, update `WEBSITE_COLUMNS` and the `appendRow` in `Code.gs` together, and `rowFrom()` in `api/_lib/orders-sheet.js` if new data is needed. Then redeploy the Apps Script as a **new version** of the same deployment.
- Functions are plain CommonJS Node (no dependencies, no build step). Keep it that way unless there's a real reason.

## Testing
- Use Razorpay **test** keys (`rzp_test_…`) for anything risky; test UPI `success@razorpay`, test card `4111 1111 1111 1111`.
- Quick API check: `curl -X POST https://lilt-checkout.vercel.app/api/create-order -H 'Content-Type: application/json' -d '{"big":1,"jar":0,"name":"Test","phone":"9876543210","email":"t@example.com"}'` should return an orderId and `amount: 16900`. (On live keys this creates an unpaid order; harmless.)
- Logs: `vercel logs --environment production --since 30m --no-follow`.

## Deploy
`vercel deploy --prod` from this folder, or push to `main` if the GitHub repo is connected to Vercel.

## 2026-11-17: the old page is retired
The owner asked for lilt-preorder.vercel.app to be the only site. `vercel.json` now redirects every non-`/api/` path here to https://lilt-preorder.vercel.app/. This project stays live only as the payment backend (create-order, verify-payment, razorpay-webhook, all env vars), because lilt-preorder forwards `/api/*` here. Don't delete this project. `index.html` is kept but is no longer served.
