# CrewTab build plan to 7 Jan 2027

Deadline: building, submissions and voting end 7 January 2027, end of day UTC. Aim to submit a live link by 5 January and keep 6 to 7 January for votes, fixes and real usage.

## 30 Dec, today, setup done in scaffold
- Research verified, spec written, scaffold created, mock adapter and webhook route in place.
- Damola decisions queued: token route, live card budget, BotFather bot creation, deploy approval, GitHub approval.

## 31 Dec, applications close
- Confirm registration landed. Applications close today, so any fix to the application happens before end of day.
- Sign in at vibed.cards/developers with the application email, create the partner project named CrewTab, create a sandbox test key, save the webhook URL once deployed, copy the webhook secret into secure storage.
- Create the Telegram bot with BotFather, paste the token into the partner panel, set partner fee. Suggested fee for the hackathon: 0 percent, so early users are not taxed while judges test.
- Build: studio job creation, crew caps, budget validation, worker view, public job view.

## 1 Jan, sandbox end to end
- Wire live adapter to sandbox key. Issue a test virtual card, first top-up $10, activate through sandbox endpoint, simulate approved and declined purchases.
- Webhook route receives card.issued, topup.completed, card.transaction. Telegram alert formatting tested in preview, then sent to a test chat.
- Freeze and unfreeze from the studio view. Cap reached state when spend hits the cap.

## 2 Jan, product polish
- Storytelling landing page with the live budget split proof, big type, real screenshots from the running build.
- Worker card page: balance, cap, remaining, transactions, verification codes, wallet link button, reveal details owner only.
- Empty, loading, switching on, declined and failed states all labelled honestly. Mock labels only where mock data is used.

## 3 Jan, deploy and submit early
- Deploy to Vercel on Damola approval. Set env vars in the dashboard, never in the repo.
- Save the production webhook URL in the Vibed dashboard, send test event, confirm 2xx.
- Submit the live link on the hackathon page the same day. Add repo link and short note if approved. Submission can be edited until 7 January.

## 4 Jan, real usage
- With Damola approval and budget, issue one or two live virtual cards for real crew style use. First top-up at least $10 each, card $20.10 each, top-up fee 3 percent.
- Invite a few real users to try the job flow and the Telegram bot. Real users and usage are judged.
- Token decision executed only if Damola chose it: launch, bring existing, or skip with eyes open.

## 5 Jan, votes and proof
- Project listed for voting after submission. Share the product link where Damola approves. No X activity unless he lifts the pause.
- Record a short demo clip for the submission note and social proof, even though video is not required.
- Fix top issues from real users. Keep the sandbox demo path working for judges with no funds.

## 6 Jan, hardening
- Check webhook retries, idempotency keys, error states: 402 low balance, 409 not active, declined spend, failed top-up refund.
- Final copy pass. Say virtual card everywhere. No em dashes. No mock presented as real.
- Confirm submission link, repo link, note and token mint if any are correct on the hackathon page.

## 7 Jan, deadline day
- Morning: final live check, one full job flow end to end, Telegram alerts firing.
- Submit final version well before end of day UTC. Then collect votes until voting ends.
- Winners pass a basic identity check before payout. That step stays with Damola personally.

## Risks
- Token expectation versus no-token registration. Decide by 2 January at the latest.
- Live cards cost real USDC. No spend without Damola approval and a set budget.
- Cardholder mobile number required for standard cards. Online type avoids phone but cannot join Apple Pay or Google Pay.
- Issuer can refuse a phone number. Handle CARDHOLDER_REJECTED with a clear retry message, nothing charged.
- Activation takes minutes after first top-up. Design the switching on state, poll politely.
