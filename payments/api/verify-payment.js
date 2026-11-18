// Checks Razorpay's signature so a payment can't be faked from the browser,
// then adds the order to the tracking sheet (the webhook does too; the sheet skips duplicates).
const crypto = require("crypto");
const { keys, razorpayGet } = require("./_lib/razorpay");
const { rowFrom, logOrder } = require("./_lib/orders-sheet");

module.exports = async function handler(req, res) {
  if (req.method !== "POST") return res.status(405).json({ error: "Method not allowed" });
  const secret = keys().keySecret;
  if (!secret) return res.status(500).json({ verified: false });

  const { razorpay_order_id: o, razorpay_payment_id: p, razorpay_signature: sig } = req.body || {};
  if (typeof o !== "string" || typeof p !== "string" || typeof sig !== "string") {
    return res.status(400).json({ verified: false });
  }
  const expected = crypto.createHmac("sha256", secret).update(`${o}|${p}`).digest("hex");
  const a = Buffer.from(expected), b = Buffer.from(sig);
  const verified = a.length === b.length && crypto.timingSafeEqual(a, b);
  if (!verified) return res.status(400).json({ verified: false });

  // Best effort: never block the buyer's confirmation on the sheet.
  try {
    const [order, payment] = await Promise.all([razorpayGet(`/orders/${o}`), razorpayGet(`/payments/${p}`)]);
    await logOrder(rowFrom(order, payment, "Website"));
  } catch (e) {
    console.error("Order logging failed (site)", e);
  }
  return res.status(200).json({ verified: true });
};
