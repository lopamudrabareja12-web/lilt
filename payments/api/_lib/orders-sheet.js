// Sends one paid order to the tracking sheet.
// Turned on by two Vercel settings: ORDERS_SHEET_URL and ORDERS_SHEET_SECRET.
// To track orders somewhere else later, change only this file.

function sheetConfigured() {
  return Boolean((process.env.ORDERS_SHEET_URL || "").trim() && (process.env.ORDERS_SHEET_SECRET || "").trim());
}

// Builds the row from Razorpay's own records (order notes + payment), not from the browser.
function rowFrom(order, payment, source) {
  const n = (order && order.notes) || {};
  return {
    paidAt: payment.created_at ? payment.created_at * 1000 : Date.now(),
    name: n.name || "",
    phone: n.phone || payment.contact || "",
    email: n.email || payment.email || "",
    big: Number(n.big) || 0,
    jar: Number(n.jar) || 0,
    items: n.items || "",
    amount: (payment.amount || 0) / 100,
    status: payment.status || "",
    paymentId: payment.id,
    orderId: payment.order_id || (order && order.id) || "",
    source,
  };
}

async function logOrder(row) {
  if (!sheetConfigured()) return { skipped: "sheet not configured" };
  const ctrl = new AbortController();
  const t = setTimeout(() => ctrl.abort(), 8000);
  try {
    const r = await fetch(process.env.ORDERS_SHEET_URL.trim(), {
      method: "POST",
      headers: { "Content-Type": "text/plain;charset=utf-8" },
      body: JSON.stringify({ ...row, secret: process.env.ORDERS_SHEET_SECRET.trim() }),
      redirect: "follow",
      signal: ctrl.signal,
    });
    const text = await r.text();
    let j = {};
    try { j = JSON.parse(text); } catch {}
    if (!r.ok || !j.ok) throw new Error(`Sheet rejected the row (${r.status}): ${text.slice(0, 200)}`);
    return j;
  } finally {
    clearTimeout(t);
  }
}

module.exports = { sheetConfigured, rowFrom, logOrder };
