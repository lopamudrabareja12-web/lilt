# Message: Lilt

Source: current pre-order page (lilt-checkout/index.html) and the two photos · 2026-11-13
Rule: every word below is from the current page, or a plain restatement of a fact on it. Nothing new is claimed. Anything we don't know is listed under Missing and is not on the site.

## Pages
| Page | Job | Primary action |
|---|---|---|
| Home `/` | Show the coin, say what Lilt is, let you order | Pre-order |
| The coin jar `/coin-jar/` | Everything about the jar: what's in it, price, how many | Add a jar |
| The big cookie `/big-cookie/` | Everything about the big cookie | Add a big cookie |
| How it works `/how-it-works/` | The four pre-order steps and the refund promise, in full | Pre-order |
| Your order `/order/` | The jar fills as you add; name, phone, email; pay | Pay |
| Help `/help/` | Contact, refunds, shipping, terms, privacy | Shown only once the founder supplies the text (see Missing) |
| 404 | A lost coin, back to home | Back to the jar |

One label per intent, the same everywhere:
- **Pre-order** (any button that starts an order)
- **Add a jar** / **Add a big cookie** (on product screens and pages)
- **Pay ₹___** (only in the order, the amount live)

## Home storyboard
| # | Screen | Visitor's question | Copy (source) | Image | Words |
|---|---|---|---|---|---|
| 1 | The coin, at screen scale | What is this? | **lilt** · "Dessert first. Ingredients you can read." · Pre-order (page) | Flow: `coin-hero` (still), `coin-turn` (loop) | 7 |
| 2 | Coin to jar | What do I get? | "The cookie coin jar." "10 to 12 bite-sized cookie coins. To share, snack on or gift." · **₹400** · Add a jar (page) | Flow: `coins-into-jar` (video), real jar photo for the label | 20 |
| 3 | One big one | Is there something bigger? | "The big cookie." "One generous hand-baked cookie, about 75 g." · **₹169** · Add a big cookie (page) | Flow: `big-cookie-break` | 16 |
| 4 | Both | Can I get both? | "One big cookie and one jar." **₹569** · Add both (page) | Flow: `coin-stack` (the price as a stack) | 9 |
| 5 | The promise | What happens after I pay? | 1 Pay, receipt by email. 2 You're on the first-batch list. 3 We message you to confirm delivery or pickup. 4 Can't deliver? Full refund. (page, shortened) | none (type screen) | 30 |
| 6 | Closing | Where do I order? | **Pre-order the first batch.** (page) · the jar filling as the order · place · clock · credit | Flow: `jar-top-down` | 6 + footer |

Words per screen: 6 to 30 (method target about 50, max 120). Screens with a big image: 5 of 6.

## How the coin carries each part (for the build, not copy)
- **Price**: every price sits on a stack of coins whose height follows the price, so ₹169 / ₹400 / ₹569 read as short, tall and taller stacks.
- **Adding to the order**: a coin drops into the jar in the corner; the jar is the cart and fills up.
- **Loader**: a single coin turning, tied to real loading progress, under 1 second.
- **404**: "This coin rolled away." Back to the jar.
- **Buttons**: round, coin-shaped where the label is short; text buttons get the letter roll (Disojo rule).

## Missing (not on the site until the founder sends it)
- City and delivery or pickup area (also needed for the footer place and clock)
- Ingredient list ("Ingredients you can read" promises one)
- Contact email or phone, refund, shipping, terms and privacy text (Razorpay also asks for these)
- A real photo of the big cookie
- Any flavours beyond triple chocolate chip
