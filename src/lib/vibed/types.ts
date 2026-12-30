import type { Mode } from "../model";

export interface IssueCardInput {
  clientRef: string;
  name: string;
  email?: string;
  /** Required for standard cards, international format. Not for online type. */
  phone?: string;
  type?: "standard" | "online";
}

export interface IssuedCard {
  id: string;
  status: string;
  last4: string | null;
  balanceUsd: number;
  activationPending: boolean;
  mode: Mode;
}

export interface TopUpResult {
  cardId: string;
  amountUsd: number;
  status: "processing" | "completed";
  mode: Mode;
}

export interface CardTransaction {
  id: string;
  description: string;
  amountUsd: number;
  status: string;
  date: string;
}

/**
 * Adapter seam. Mock is labelled everywhere it surfaces.
 * Live calls only endpoints verified in the public Vibed docs
 * at https://vibed.cards/developers/docs, server side only.
 */
export interface VibedAdapter {
  mode: Mode;
  issueCard(input: IssueCardInput): Promise<IssuedCard>;
  topUp(cardId: string, amountUsd: number): Promise<TopUpResult>;
  getCard(cardId: string): Promise<IssuedCard>;
  listTransactions(cardId: string): Promise<CardTransaction[]>;
  freeze(cardId: string): Promise<void>;
  unfreeze(cardId: string): Promise<void>;
}
