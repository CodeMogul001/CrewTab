import type { Mode } from "../model";
import type { VibedAdapter } from "./types";

/**
 * Real Vibed adapter, sandbox or live depending on the key.
 * Server side only. The key lives in VIBED_API_KEY and must never
 * reach the browser. Endpoints verified in the public docs:
 * https://vibed.cards/developers/docs
 * Base URL https://vibed.cards/api/v1, Bearer auth,
 * Idempotency-Key on every POST, client_ref per worker.
 */

const BASE = process.env.VIBED_API_BASE_URL ?? "https://vibed.cards/api/v1";

function modeFromKey(key: string): Mode {
  return key.startsWith("vbd_test_") ? "sandbox" : "live";
}

async function call(path: string, init: RequestInit = {}): Promise<unknown> {
  const key = process.env.VIBED_API_KEY;
  if (!key) throw new Error("VIBED_API_KEY is not set. Mock mode needs no key.");
  const res = await fetch(`${BASE}${path}`, {
    ...init,
    headers: {
      Authorization: `Bearer ${key}`,
      "Content-Type": "application/json",
      ...(init.method === "POST"
        ? { "Idempotency-Key": `crewtab-${path}-${Date.now()}` }
        : {}),
      ...(init.headers ?? {}),
    },
  });
  const body = (await res.json().catch(() => ({}))) as Record<string, unknown>;
  if (!res.ok) {
    const code = typeof body.error === "string" ? body.error : res.status;
    throw new Error(`Vibed API ${res.status} ${code}`);
  }
  return body;
}

export function liveVibed(): VibedAdapter {
  const key = process.env.VIBED_API_KEY ?? "";
  const mode = modeFromKey(key);
  return {
    mode,

    async issueCard(input) {
      const body = (await call("/cards", {
        method: "POST",
        body: JSON.stringify({
          client_ref: input.clientRef,
          name: input.name,
          email: input.email,
          phone: input.phone,
          type: input.type ?? "standard",
        }),
      })) as { card: Record<string, unknown> };
      const card = body.card;
      return {
        id: String(card.id),
        status: String(card.status ?? "active"),
        last4: (card.last4 as string) ?? null,
        balanceUsd: Number(card.balance_usd ?? 0),
        activationPending: Boolean(card.activation_pending),
        mode,
      };
    },

    async topUp(cardId, amountUsd) {
      const body = (await call(`/cards/${cardId}/topup`, {
        method: "POST",
        body: JSON.stringify({ amount: amountUsd }),
      })) as Record<string, unknown>;
      return {
        cardId,
        amountUsd,
        status: body.status === "completed" ? "completed" : "processing",
        mode,
      };
    },

    async getCard(cardId) {
      const card = (await call(`/cards/${cardId}`)) as Record<string, unknown>;
      return {
        id: String(card.id),
        status: String(card.status ?? "active"),
        last4: (card.last4 as string) ?? null,
        balanceUsd: Number(card.balance_usd ?? 0),
        activationPending: Boolean(card.activation_pending),
        mode,
      };
    },

    async listTransactions(cardId) {
      const body = (await call(`/cards/${cardId}/transactions`)) as {
        data: Array<Record<string, unknown>>;
      };
      return (body.data ?? []).map((tx) => ({
        id: String(tx.id),
        description: String(tx.description ?? ""),
        amountUsd: Number(tx.amount_usd ?? 0),
        status: String(tx.status ?? ""),
        date: String(tx.date ?? ""),
      }));
    },

    async freeze(cardId) {
      await call(`/cards/${cardId}/freeze`, { method: "POST", body: "{}" });
    },

    async unfreeze(cardId) {
      await call(`/cards/${cardId}/unfreeze`, { method: "POST", body: "{}" });
    },
  };
}
