import crypto from "node:crypto";

/**
 * Vibed webhook receiver.
 * Verify X-Vibed-Signature first: hex HMAC-SHA256 of the raw body
 * with VIBED_WEBHOOK_SECRET. Never trust an unverified event.
 * Sandbox events carry livemode false and an x-vibed-test header.
 * Ignore sandbox events in production mode.
 */

export async function POST(req: Request) {
  const secret = process.env.VIBED_WEBHOOK_SECRET;
  const rawBody = await req.text();
  const signature = req.headers.get("x-vibed-signature") ?? "";
  const isTest = req.headers.get("x-vibed-test") === "1";

  if (secret) {
    const expected = crypto
      .createHmac("sha256", secret)
      .update(rawBody)
      .digest("hex");
    const ok =
      signature.length === expected.length &&
      crypto.timingSafeEqual(Buffer.from(expected), Buffer.from(signature));
    if (!ok) return new Response("bad signature", { status: 401 });
  }

  if (isTest && process.env.CREWTAB_MODE === "live") {
    return Response.json({ ok: true, ignored: "sandbox event in live mode" });
  }

  let event: { type?: string; data?: Record<string, unknown> } = {};
  try {
    event = JSON.parse(rawBody);
  } catch {
    return new Response("bad json", { status: 400 });
  }

  switch (event.type) {
    case "test.ping":
      break;
    case "card.issued":
    case "card.failed":
    case "card.transaction":
    case "card.otp":
    case "topup.completed":
    case "topup.failed":
    case "balance.low":
    case "payment.completed":
    case "payment.failed":
    case "payment.expired":
    case "payment.underpaid":
      // TODO build step: map client_ref to crew member, update card state,
      // send the matching Telegram alert. Card details and codes are
      // shown to the owner only and never logged.
      break;
    default:
      break;
  }

  return Response.json({ ok: true });
}
