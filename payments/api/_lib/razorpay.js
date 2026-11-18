// Small helpers for talking to Razorpay with the keys stored in Vercel.
function keys() {
  return {
    keyId: (process.env.RAZORPAY_KEY_ID || "").trim(),
    keySecret: (process.env.RAZORPAY_KEY_SECRET || "").trim(),
  };
}

async function razorpayGet(path) {
  const { keyId, keySecret } = keys();
  const r = await fetch("https://api.razorpay.com/v1" + path, {
    headers: { Authorization: "Basic " + Buffer.from(`${keyId}:${keySecret}`).toString("base64") },
  });
  if (!r.ok) throw new Error(`Razorpay GET ${path} failed: ${r.status}`);
  return r.json();
}

module.exports = { keys, razorpayGet };
