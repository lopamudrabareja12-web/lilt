# Lilt site: setup guide

Live site: https://lilt-checkout.vercel.app
Hosting: Vercel (team `lopa2`, project `lilt-checkout`)
Payments: Razorpay Standard Checkout

All secrets live in **Vercel → lilt-checkout → Settings → Environment Variables**.
Never put them in the code or this repo.

| Vercel variable | What it is | Where it comes from |
|---|---|---|
| `RAZORPAY_KEY_ID` | Razorpay key ID (`rzp_live_…` or `rzp_test_…`) | Razorpay → Account & Settings → API Keys |
| `RAZORPAY_KEY_SECRET` | Razorpay key secret | same place |
| `RAZORPAY_WEBHOOK_SECRET` | Password you make up for the webhook | you choose it (step B) |
| `ORDERS_SHEET_URL` | The Google Sheet's Web app link | Apps Script deploy (step A) |
| `ORDERS_SHEET_SECRET` | Password you make up for the sheet | you choose it (step A) |

After adding or changing any variable, **redeploy** (Deployments → ⋯ → Redeploy), or the site keeps the old values.

To make up a strong password, run this in Terminal and copy the result:

```bash
openssl rand -hex 24
```

---

## A. Order tracking sheet (about 5 minutes)

1. Create a Google Sheet, e.g. **Lilt Orders**. Share it with anyone who should see orders (Share → Editor).
2. In the sheet: **Extensions → Apps Script**. Delete what's there, paste everything from `google-sheet/Code.gs`, and click **Save**.
3. Make up a sheet password (see above). In Apps Script, click **Project Settings** (⚙️ on the left) → **Script properties** → **Add script property**:
   - Property: `SECRET`
   - Value: your sheet password
   - **Save script properties**
4. Back in the editor (`<>` on the left), choose **setupSheet** in the function dropdown at the top and click **Run**. Google asks for permission: click through and allow it (if you see "Google hasn't verified this app", click **Advanced → Go to … (unsafe)**; it's your own script). An **Orders** tab with headers appears in the sheet.
5. Click **Deploy → New deployment** → ⚙️ **Select type → Web app**:
   - Execute as: **Me**
   - Who has access: **Anyone**. This is required so the website can post to it. The secret from step 3 stops anyone else adding rows.
   - Click **Deploy**, then copy the **Web app URL** (ends in `/exec`).
6. In Vercel add:
   - `ORDERS_SHEET_URL` = the Web app URL
   - `ORDERS_SHEET_SECRET` = the same sheet password as step 3
7. Redeploy.

If you edit `Code.gs` later: **Deploy → Manage deployments → ✏️ → Version: New version → Deploy**. That keeps the same URL.

## B. Razorpay webhook (about 3 minutes)

This makes Razorpay tell the site about every successful payment directly, so an order is logged even if the buyer closes the tab before the page confirms.

1. Make up a webhook password (see above).
2. Razorpay Dashboard (**Live mode**) → **Account & Settings → Webhooks → Add New Webhook**:
   - Webhook URL: `https://lilt-checkout.vercel.app/api/razorpay-webhook`
   - Secret: your webhook password
   - Active events: tick **order.paid** and **payment.captured**
   - **Create Webhook**
3. In Vercel add `RAZORPAY_WEBHOOK_SECRET` = the same webhook password.
4. Redeploy.

Test mode and Live mode have separate webhooks. Set one up in whichever mode you're using.

## C. Check it works

Buy one big cookie (₹169) on the live site and refund it from the Razorpay dashboard afterwards. Within a few seconds a row should appear in the **Orders** tab. If it doesn't:
- Vercel → lilt-checkout → **Logs**: look for `Order logging failed`.
- Razorpay → Webhooks → your webhook → see if deliveries failed.
- Most common cause: the two passwords don't match exactly between Vercel and the sheet/Razorpay, or you forgot to redeploy.

## Deploying changes

- If the GitHub repo is connected to Vercel (Vercel → Settings → Git), every push to `main` goes live automatically.
- Otherwise, from the `site/` folder: `vercel deploy --prod`.
