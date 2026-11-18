// Razorpay calls this directly when a payment succeeds, so orders are tracked
// even if the buyer closes the tab before the page confirms.
// Needs RAZORPAY_WEBHOOK_SECRET in Vercel (the same secret typed into Razorpay's webhook settings).
const crypto = require("crypto");
const { razorpayGet } = require("./_lib/razorpay");
const { rowFrom, logOrder } = require("./_lib/orders-sheet");

function readRaw(req) {
  return new Promise((resolve, reject) => {
    let d = "";
    req.setEncoding("utf8");
    req.on("data", (c) => (d += c));
    req.on("end", () => resolve(d));
    req.on("error", reject);
  });
}

async function handler(req, res) {
  if (req.method !== "POST") return res.status(405).json({ error: "Method not allowed" });
  const secret = (process.env.RAZORPAY_WEBHOOK_SECRET || "").trim();
  if (!secret) return res.status(500).json({ error: "webhook secret not set" });

  const raw = await readRaw(req);
  const sig = String(req.headers["x-razorpay-signature"] || "");
  const expected = crypto.createHmac("sha256", secret).update(raw).digest("hex");
  const a = Buffer.from(expected), b = Buffer.from(sig);
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) return res.status(400).json({ error: "bad signature" });

  let event;
  try { event = JSON.parse(raw); } catch { return res.status(400).json({ error: "bad json" }); }

  if (!["payment.captured", "order.paid"].includes(event.event)) return res.status(200).json({ ignored: event.event });

  const payment = event.payload && event.payload.payment && event.payload.payment.entity;
  if (!payment || !payment.id) return res.status(200).json({ ignored: "no payment" });

  try {
    let order = event.payload.order && event.payload.order.entity;
    if ((!order || !order.notes) && payment.order_id) order = await razorpayGet(`/orders/${payment.order_id}`);
    const result = await logOrder(rowFrom(order, payment, "Razorpay webhook"));
    return res.status(200).json({ ok: true, result });
  } catch (e) {
    console.error("Order logging failed (webhook)", e);
    // A non-2xx makes Razorpay retry later, which is what we want if the sheet was down.
    return res.status(500).json({ error: "logging failed" });
  }
}

module.exports = handler;
module.exports.config = { api: { bodyParser: false } };
