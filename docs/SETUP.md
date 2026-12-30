# CrewTab setup: sandbox key, Telegram bot, go live

Registration is confirmed for the Vibed Hackathon: CrewTab, Cards API plus
Telegram card bot, solo, token choice "Launch a token on Vibed" selected.
No token has been launched and no fee paid. Building, submissions and
voting end 7 January 2027, end of day UTC.

The app runs today in mock mode with no keys:

```bash
npm install
npm run dev
```

Every mock surface is labelled MOCK. Nothing on the page is a real virtual
card yet and no money moves.

## 1. Get the Vibed sandbox key (Damola sign-in step)

1. Sign in at https://vibed.cards/developers with the application email
   (soliuissa43@gmail.com).
2. Create the partner project named CrewTab if it is not there already.
3. API keys, Create test key. The sandbox key starts with `vbd_test_`,
   carries a fake $1,000 balance, and works on every endpoint with the
   same shapes as live. Responses carry `livemode: false`.
4. Do not paste the key in chat. Put it in secure storage, or straight
   into `.env.local` on the machine running CrewTab:

```bash
cp .env.example .env.local
# then edit .env.local:
CREWTAB_MODE=sandbox
VIBED_API_KEY=<the vbd_test_ key>
```

`.env.local` is gitignored. The key is read server side only in
`src/lib/vibed/live.ts` and never reaches the browser.

5. Once deployed, save the webhook URL in the Vibed dashboard:
   `https://<deployed-domain>/api/vibed/webhook`
   The webhook secret is shown once when the URL is first saved. Put it
   in secure storage or `.env.local` as `VIBED_WEBHOOK_SECRET`, again
   never in chat or the repo. The route verifies the
   `X-Vibed-Signature` HMAC before trusting any event and ignores
   sandbox events in live mode.
6. Sandbox test loop: issue a test virtual card, first top-up $10,
   activate with `POST /sandbox/cards/{id}/activate`, simulate approved
   and declined purchases with `POST /sandbox/cards/{id}/transactions`,
   confirm `card.issued`, `topup.completed` and `card.transaction`
   webhooks arrive, then freeze and unfreeze from the studio view.
   `POST /sandbox/reset` wipes the fake balance state.

## 2. Telegram bot (BotFather step)

1. In Telegram, open @BotFather and run `/newbot`. Name it CrewTab,
   pick a username ending in `bot`.
2. BotFather returns a token. That token is a secret. Do not paste it
   in chat or commit it anywhere.
3. Paste the token into the Vibed partner panel at
   https://vibed.cards/developers. Vibed runs the branded card bot from
   there: workers manage their virtual card in Telegram, and the panel
   gives the join link and the partner fee setting. Suggested fee
   during the hackathon: 0 percent, so judges and early users are not
   taxed while testing.
4. For CrewTab's own cap and spend alerts, the same token goes into
   secure storage or `.env.local` as `TELEGRAM_BOT_TOKEN`, plus
   `TELEGRAM_STUDIO_CHAT_ID` for studio job total alerts during
   testing. Alert text is formatted in `src/lib/telegram/format.ts`;
   sending is server side in `src/lib/telegram/alerts.ts`.
5. Until the token exists, the page shows a labelled Telegram preview
   panel. Nothing is sent.

## 3. Token decision (still open, decide by 2 Jan)

Registration selected "Launch a token on Vibed", but nothing has been
launched and no fee paid. Public pages say every project is built on a
Solana token, launch fee is in USDC with the amount not stated on the
pages checked, and the token mint is optional at submission. Options:
launch the CrewTab token and pay the fee, bring an existing token for
free, or submit without a mint and accept a weaker fit. Do not launch
or pay without Damola's explicit word.

## 4. Live cards and budget (approval needed before any spend)

Sandbox is free. Live use costs real USDC from a prepaid API balance:
standard virtual card $20.10 each, top-ups 3 percent on top, first
top-up at least $10, keep at least $35 in the API balance for the first
real card. Real users and usage are judged, so one or two live cards
are planned around 4 Jan, only with Damola's budget approval. A
standard card needs the cardholder mobile number in international
format. Winners pass a basic identity check before payout; that step
is Damola personally.

## 5. Deploy and submit (approval needed)

No deploy and no GitHub push yet. On Damola's approval: deploy to
Vercel, set env vars in the Vercel dashboard (never in the repo), save
the production webhook URL in Vibed, send a test event, then submit the
live product link in the Submit section at https://vibed.cards/hackathon
signed in with the application email. Repo link, short note and token
mint are optional. Submission stays editable until 7 January.
