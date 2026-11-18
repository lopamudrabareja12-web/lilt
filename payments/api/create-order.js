// Creates a Razorpay order. Prices come from lib/config.js on the server,
// so the amount can't be changed from the browser.
const { PRICES, ITEM_NAMES, MAX_QTY } = require("./_lib/config");
const { keys } = require("./_lib/razorpay");

module.exports = async function handler(req, res) {
  if (req.method !== "POST") return res.status(405).json({ error: "Method not allowed" });

  const { keyId, keySecret } = keys();
  if (!keyId || !keySecret) return res.status(500).json({ error: "Payments aren't switched on yet. Please try again soon." });

  const b = req.body || {};
  const qty = (v) => (Number.isInteger(v) && v >= 0 && v <= MAX_QTY ? v : null);
  const big = qty(b.big), jar = qty(b.jar);
  if (big === null || jar === null) return res.status(400).json({ error: `You can order up to ${MAX_QTY} of each item.` });
  if (big + jar === 0) return res.status(400).json({ error: "Please pick at least one item." });

  const clean = (v, n) => String(v || "").replace(/[\r\n]/g, " ").trim().slice(0, n);
  const name = clean(b.name, 80), phone = clean(b.phone, 15), email = clean(b.email, 120);
  if (!name || !/^[6-9]\d{9}$/.test(phone) || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return res.status(400).json({ error: "Please check your name, phone and email." });
  }

  const amount = (big * PRICES.big + jar * PRICES.jar) * 100; // paise
  const items = [big && `${big} x ${ITEM_NAMES.big}`, jar && `${jar} x ${ITEM_NAMES.jar}`].filter(Boolean).join(", ");

  try {
    const r = await fetch("https://api.razorpay.com/v1/orders", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: "Basic " + Buffer.from(`${keyId}:${keySecret}`).toString("base64"),
      },
      body: JSON.stringify({
        amount,
        currency: "INR",
        receipt: "lilt_" + Date.now(),
        // These notes are what the order sheet reads, so they're the source of truth.
        notes: { items, name, phone, email, big: String(big), jar: String(jar) },
      }),
    });
    const order = await r.json();
    if (!r.ok) {
      console.error("Razorpay order error", order);
      return res.status(502).json({ error: "Couldn't start the payment. Please try again." });
    }
    return res.status(200).json({ orderId: order.id, amount: order.amount, keyId });
  } catch (e) {
    console.error(e);
    return res.status(502).json({ error: "Couldn't reach the payment service. Please try again." });
  }
};
