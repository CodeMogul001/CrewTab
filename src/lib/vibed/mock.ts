import type { VibedAdapter } from "./types";

/**
 * MOCK Vibed adapter. Default with no keys.
 * Fake cards and balances so the full CrewTab story can be demoed
 * before sandbox keys arrive. Nothing here is a real virtual card,
 * no money moves, and the UI labels every mock surface as MOCK.
 */

const balances = new Map<string, number>();

export const mockVibed: VibedAdapter = {
  mode: "mock",

  async issueCard(input) {
    const id = `pp_mock_${input.clientRef}`;
    if (!balances.has(id)) balances.set(id, 0);
    return {
      id,
      status: "active",
      last4: "0000",
      balanceUsd: balances.get(id) ?? 0,
      activationPending: false,
      mode: "mock",
    };
  },

  async topUp(cardId, amountUsd) {
    balances.set(cardId, (balances.get(cardId) ?? 0) + amountUsd);
    return { cardId, amountUsd, status: "completed", mode: "mock" };
  },

  async getCard(cardId) {
    return {
      id: cardId,
      status: "active",
      last4: "0000",
      balanceUsd: balances.get(cardId) ?? 0,
      activationPending: false,
      mode: "mock",
    };
  },

  async listTransactions() {
    return [];
  },

  async freeze() {},
  async unfreeze() {},
};
