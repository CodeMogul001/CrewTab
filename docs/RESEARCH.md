# Vibed research, verified 30 Dec 2026

Public sources only. No account, no keys, no wallet used.

## Sources
- Hackathon page: https://vibed.cards/hackathon
- How to enter guide: https://vibed.cards/guides/how-to-enter-the-vibed-hackathon
- Solana hackathon page: https://vibed.cards/solana-hackathon
- Cards API page: https://vibed.cards/cards-api
- Developer docs: https://vibed.cards/developers/docs
- White label page: https://vibed.cards/white-label-crypto-card
- Start a card business guide: https://vibed.cards/guides/start-a-crypto-card-business

## Hackathon facts
- $25,000 in USDC prizes, paid on Solana, across four tracks: Cards, Social trading, Bring users to Solana, Community choice.
- CrewTab fits the Cards track: best product on the white-label Cards API or card bot.
- Applications close 31 December 2026. Building, submissions and voting end 7 January 2027, end of day UTC.
- Solo or teams up to 5. Anyone who wants to build on Solana. No Nigeria exclusion stated on the public pages.
- Applying is free. Applying again with the same email updates the application.
- Every entry must use at least one Vibed white-label, built during the hackathon. Call the card a "virtual card" in the product.
- Accepted teams get sandbox keys, developer docs and terminal access. The docs themselves are public already.
- Judging: real users and usage, product quality, how deeply the project uses Vibed, use of Solana, originality.
- Voting: every submitted project is listed on the hackathon page. Anyone with a Vibed account can vote, one vote per project, votes can be taken back. Votes count for Community choice.
- Winners pass a basic identity check before payout.

## Submission deliverables
- Required: link to the live product, added in the Submit section on the hackathon page, signed in with the email used to apply.
- Optional: repo link, short note, token mint address.
- No demo video required.
- Submission can be changed until building ends on 7 January.

## Token catch, read this
- The hackathon page has a "Your token" section: launch a token on the Vibed launchpad or bring an existing Solana token.
- The guide and Solana page say every project is built on a Solana token, and the mint address can be added later.
- The FAQ requirement list only names at least one white-label built during the hackathon, and the token mint is optional at submission.
- Launching a new token on the Vibed launchpad charges a launch fee in USDC and needs no SOL. Bringing an existing token costs nothing. The public pages checked do not state the launch fee amount.
- Decision needed from Damola: launch a CrewTab token and pay the fee, bring an existing token, or submit without a mint and risk a weaker fit with the stated format. Do not launch or pay without his explicit word.

## Cards API access
- Sign in at vibed.cards/developers, name the project, create an API key. Free, live keys in minutes, no sales call.
- API balance is prepaid in USDC. Add funds moves USDC from Vibed Cash into the API balance in one click, with account confirmation. Unused funds can be withdrawn.
- Base URL: https://vibed.cards/api/v1
- Auth: Authorization Bearer key, server side only, never in the browser.
- Send an Idempotency-Key header on every POST. Pass your own customer id as client_ref.
- Prices on public pages: new standard virtual card $20.10 one time, top-up 3 percent on top, minimum top-up $9, first top-up at least $10. Online shopping card $10.05, top-ups 3.8 percent plus $0.10, minimum $5. No setup fee, no monthly fee, no minimum volume. GET /api/v1/pricing returns exact prices for a key and needs no key.
- First real test guidance: a new card plus its $10 first top-up, keep at least $35 in the API balance.
- Partner fee: set 0 to 3 percent in the dashboard, added to customer loads through payments, the hosted Telegram bot and the join link. Fees go to earnings, withdrawable to Vibed Cash or movable into API balance.
- No KYC for cardholders. A standard card needs the customer mobile number in international format. No ID or documents.
- Card limits: $10,000 per transaction, $300,000 per month per card. Platform issuing capacity about 100 new cards per day.
- A new card switches on a few minutes after its first top-up. Until then activation_pending is true and details or wallet link answer 409 CARD_NOT_ACTIVE. Poll GET /cards/{id} every 30 to 60 seconds. If not switched on within 10 minutes of first top-up, the card is cancelled and refunded in full with a card.failed webhook.

## Sandbox, test mode
- Create a test key in the dashboard, API keys, Create test key. It starts with vbd_test_ and works on every endpoint with the same shapes.
- Fake $1,000 balance, priced like live. Nothing real is issued or charged. Responses carry livemode false. Test card ids start with pp_test_, revealed numbers are dummies.
- Sandbox-only endpoints: POST /sandbox/payments/{id}/pay, POST /sandbox/cards/{id}/transactions with amount, merchant and outcome, POST /sandbox/cards/{id}/activate, POST /sandbox/reset.
- Sandbox webhooks go to the saved URL, signed like live, with livemode false and an x-vibed-test header. Ignore them in production.
- Switch to live by swapping the test key for a live key starting with vbd_live_. Nothing else changes.

## Verified endpoints used by CrewTab
- POST /api/v1/cards, issue a virtual card. Phone required for standard, not for online type.
- POST /api/v1/cards/{id}/topup, load USD. Usually 202 processing, completes by webhook.
- GET /api/v1/cards/{id}, status, last4, balance, activation state. ?reveal=true adds owner-only details or a single-use details_url.
- GET /api/v1/cards, list, filter by client_ref.
- GET /api/v1/cards/{id}/transactions, purchases, declines, refunds, top-ups.
- GET /api/v1/cards/{id}/codes, verification codes from the last 30 minutes.
- POST /api/v1/cards/{id}/wallet-code, Apple Pay and Google Pay link, fresh each time, never stored.
- POST /api/v1/cards/{id}/freeze and /unfreeze.
- POST /api/v1/payments, customer pays in USDC on Solana through a checkout page, card made or loaded automatically, partner fee earned. Links valid 24 hours.
- GET /api/v1/payments/{id}, GET /api/v1/payments, GET /api/v1/balance, GET /api/v1/ledger, GET /api/v1/pricing.
- Webhooks: card.issued, card.failed, card.transaction, card.otp, topup.completed, topup.failed, balance.low, payment.completed, payment.failed, payment.expired, payment.underpaid, test.ping. Verify X-Vibed-Signature, hex HMAC-SHA256 of the raw body with the webhook secret. Secret is shown once when the webhook URL is first saved.

## Telegram card bot white-label
- Create a bot with BotFather, paste its token into the partner panel at vibed.cards/developers, and Vibed runs a full branded card bot. No code needed.
- Set your own fee 0 to 3 percent and withdraw earnings.
- Partner panel also gives a join link in the form vibed.cards/join/<name> and a copy-paste prompt to build a custom bot.
- CrewTab plan: hosted bot for worker card management, plus our own alert messages from webhooks for cap and spend events. The BotFather token is a secret. Damola creates the bot himself or approves the exact step, and the token goes into secure storage or the partner panel, never into chat or the repo.

## Costs and catches summary
- Entry free. Sandbox free. Live use costs real USDC: $20.10 per standard card, 3 percent per top-up, prepaid balance needed unless customers pay through POST /payments.
- Token launch on the launchpad costs a USDC fee, amount not stated on pages checked. Existing token costs nothing.
- Cardholder needs a mobile number for a standard card. Issuer can refuse a number, nothing charged then.
- Winners pass a basic identity check before USDC payout. That step is Damola personally.
- Real users and usage are judged, so a sandbox-only demo is weaker than a live product with a few real cards. Budget for at least one or two live cards needs Damola approval before any spend.
