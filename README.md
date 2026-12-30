# CrewTab

One job. One budget. A capped virtual card for every person on the crew.

CrewTab turns a single client job budget into spendable virtual cards for a small crew. The studio creates a job, sets a private cap per worker, and issues one virtual card per person through the Vibed Cards API. The studio tracks the job total. Each worker sees only their own card, cap, balance and spend. A Telegram bot sends balance, limit and spend alerts to the worker, and job total alerts to the studio.

Built for the Vibed Hackathon on Solana. Cards track. Solo build.

Live demo: https://crewtab-beige.vercel.app

Telegram bot: https://t.me/CrewTabCardsBot

The deployed page uses labelled mock demo numbers for the interactive job sheet. The Vibed sandbox integration has been verified separately with a test key: fake balance read, online test virtual card issued, $10 top-up, $3.50 approved simulated purchase, freeze with a $2 simulated decline, then unfreeze. The Telegram bot is connected Live in the Vibed partner panel at 0% partner fee. No live card has been issued and no real money has moved.

## The story in one screen

A client pays for a launch film. The studio does not hand out one shared card and hope. It opens CrewTab, enters the job budget, splits it into private caps, and each crew member gets a virtual card that stops at their cap. Motion cannot see what design got. Design cannot overspend the job. The studio sees one clean total.

## Product spec

### Studio view
- Create a job: title, client label, total budget in USD, crew list with role and private cap per worker.
- Caps must sum to no more than the job budget. The leftover stays as unallocated buffer.
- Issue one virtual card per worker through the Vibed Cards API, or top up an existing card for a new job.
- See job total allocated, spent, remaining, and per worker status: issued, switching on, active, frozen.
- Freeze or unfreeze a worker card. Raise a cap only by topping up, never by editing history.
- Close the job: freeze cards, export a job summary with totals and transactions.

### Worker view
- See only their own virtual card: last 4 digits, balance, cap, spent, remaining.
- Reveal card details only after signing in as that worker. Details are never logged or stored.
- Add the card to Apple Pay or Google Pay through the Vibed wallet link flow.
- See their own transactions and verification codes.
- No other crew member, cap or rate is visible anywhere in the worker surface.

### Telegram alerts
- Worker gets: card issued, card switching on, spend approved, spend declined, low balance, cap reached, freeze or unfreeze.
- Studio gets: job budget 80 percent spent, cap reached by a worker, top-up completed or failed, low API balance.
- Alerts come from verified Vibed webhooks, never from polling guesses.

### Privacy rules
- The public job page shows only job title, client label, total budget and total spent. No crew names, caps, card ids or balances.
- A worker link shows one worker only. Sharing a job link never shares a cap.
- Card numbers, CVV, wallet links and details links are single use, owner only, never stored, never logged.

## Mock vs real

| Layer | Mock mode (default, no keys) | Real mode (Vibed keys set) |
| --- | --- | --- |
| Cards | Fake cards, fake balances, labelled MOCK on every surface | Vibed sandbox test key first, then live key |
| Top-ups | Instant fake top-up, labelled | POST /cards/{id}/topup, 202 processing, webhook completes it |
| Spend | Simulated purchase button | card.transaction webhook from Vibed |
| Telegram | Alert preview panel, nothing sent | Bot sends real messages to linked chat ids |
| Money | Nothing moves | USDC prepaid API balance, charged per card and top-up |

Mock mode exists so the full story can be demoed before keys arrive. It must never be presented as real. Every mock surface carries a visible MOCK label.

## Architecture

- Next.js App Router, TypeScript, plain CSS. No heavy UI kit.
- `src/lib/model.ts` holds the job, crew, cap and card types. Note what is not in the public view type: no crew, no caps, no card ids.
- `src/lib/vibed/` is the adapter seam. `mock.ts` is the labelled fake. `live.ts` calls only endpoints verified in the public Vibed docs, server side only, with the API key in `VIBED_API_KEY`.
- `src/app/api/vibed/webhook/route.ts` verifies the `X-Vibed-Signature` HMAC before trusting any event.
- `src/lib/telegram/` formats and sends alerts. Bot token stays server side.
- State for the hackathon build: local storage for the demo job, server routes for anything touching keys, card details or webhooks.

## Run it

```bash
npm install
npm run dev
```

No keys needed for mock mode. Copy `.env.example` to `.env.local` and fill in sandbox values to test against Vibed test mode.

## Design direction

Stylish storytelling, one clear story, big type, interactive proof first. Ledger and receipt aesthetic: warm paper background, ink black type, one signal red for caps and limits, mono figures for money. The hero is the budget split itself, live and draggable, not a screenshot of a dashboard. Real screenshots join the page once the build runs. Style varies from Sable on purpose: Sable is periwinkle and navy, CrewTab is paper, ink and red. Motion layer, CSS plus IntersectionObserver only, no animation library: staggered hero lines, a floating virtual card with sheen sweep and live cap bars, a ledger ticker, scroll reveal sections, animated proof numbers, hover lifts, custom sliders, and a scroll progress line. All of it respects prefers-reduced-motion. Edges are soft throughout on one radius scale (10 to 30px, pill for controls and stamps), per Damola feedback on 30 Dec.

## Status

Deployed and submitted, 30 Dec 2026. Registration confirmed for the
Vibed Hackathon, Cards API plus Telegram card bot, solo. Live product
submitted at https://crewtab-beige.vercel.app with no token mint.
Submission stays editable until 7 January 2027.

The page runs the full story: storytelling landing with the
interactive budget split, studio job creation with crew caps
validation, mock card issuing, freeze and unfreeze, simulated spend
with declines, worker view showing only their own card, public job
page showing only the total, and a Telegram alert preview. State
persists in local storage. Typecheck, production build and 14 local
verification checks pass. Screenshots live in `docs/screenshots/`.

Verified outside the mock page: Vibed sandbox test key works,
partner fee is 0%, a test online virtual card was issued and topped
up with fake funds, approved and declined simulated purchases were
recorded, and @CrewTabCardsBot is connected Live in Vibed.

Still pending: webhook secret after saving the production webhook
URL, live card budget approval before any real spend, and final
submission polish before 7 January. No token has been launched and
no launch fee has been paid. Exact steps in `docs/SETUP.md`. Plan in
`docs/BUILD_PLAN.md`, verified facts in `docs/RESEARCH.md`.
