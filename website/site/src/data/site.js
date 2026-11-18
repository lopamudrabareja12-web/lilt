// Everything a visitor reads that is a fact lives here. Every line is from the original pre-order page
// or the jar label. Prices must match api/_lib/config.js (what is actually charged).
export const SITE = {
  name: 'Lilt',
  maker: 'By Lopamudra Bareja', // jar label
  line: 'Dessert first. Ingredients you can read.',
  description: 'Hand-baked cookie coins and big cookies. Pre-order the first batch of Lilt.',
  tz: 'Asia/Kolkata',
  place: 'India', // city not confirmed yet; prices in rupees and payment via Razorpay India
  credit: { text: 'Design & Systems · © Disojo Studio 2026', href: 'https://disojostudio.com' },
};

export const PRODUCTS = {
  jar: {
    id: 'jar', name: 'The cookie coin jar', short: 'Coin jar', price: 299, unit: 'per jar', path: '/coin-jar/',
    blurb: 'A jar of 10 to 12 bite-sized cookie coins to share, snack on or gift.',
    add: 'Add a jar',
  },
  big: {
    id: 'big', name: 'The big cookie', short: 'Big cookie', price: 159, unit: 'each', path: '/big-cookie/',
    blurb: 'One generous hand-baked cookie, about 75 g.',
    add: 'Add a big cookie',
  },
};
export const BOTH = { price: 458, blurb: 'One big cookie and one jar together.', add: 'Add both' };

// What is NOT in it, from the founder, 2026-11-16, word for word (she asked for this in place of the ingredient list).
export const INGREDIENTS = ['No maida', 'No refined sugar', 'No milk', 'No preservatives', 'Low cal'];

export const STEPS = [
  { t: 'Pay', d: 'Pay securely on this site. You get a payment receipt by email straight away. Keep it as your proof.' },
  { t: 'You are on the list', d: 'Your pre-order is confirmed and you are on our list for the first batch.' },
  { t: 'We check in', d: 'We message you to confirm your delivery or pickup details before anything is sent.' },
  { t: 'Covered', d: 'If we cannot deliver your order, you get a full refund.' },
];

export const rupees = (n) => '₹' + n.toLocaleString('en-IN');
