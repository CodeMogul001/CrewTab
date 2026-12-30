/**
 * CrewTab data model.
 * Note what is NOT here: no crew list, cap or card id on PublicJobView.
 * The public surface is built from the job total only.
 * A worker surface is built for exactly one worker.
 */

export type JobStatus = "draft" | "funded" | "live" | "closed";
export type CardStatus = "not-issued" | "switching-on" | "active" | "frozen" | "failed";
export type Mode = "mock" | "sandbox" | "live";

export interface Job {
  id: string;
  title: string;
  clientLabel: string;
  budgetUsd: number;
  status: JobStatus;
  publicPageId: string;
  createdAt: string;
}

export interface CrewMember {
  id: string;
  jobId: string;
  name: string;
  role: string;
  /** Private cap in USD. Studio and this worker only. */
  capUsd: number;
  /** Vibed client_ref for this worker. */
  clientRef: string;
  telegramChatId?: string;
}

export interface CrewCard {
  crewMemberId: string;
  /** Vibed card id. Never on a public surface. */
  vibedCardId: string | null;
  last4: string | null;
  balanceUsd: number;
  spentUsd: number;
  status: CardStatus;
  mode: Mode;
}

/** The ONLY shape the public job page is allowed to render. */
export interface PublicJobView {
  publicPageId: string;
  title: string;
  clientLabel: string;
  budgetUsd: number;
  spentUsd: number;
  status: JobStatus;
}

/** What one worker may see about themselves. Nothing about anyone else. */
export interface WorkerView {
  jobTitle: string;
  name: string;
  role: string;
  capUsd: number;
  balanceUsd: number;
  spentUsd: number;
  remainingUsd: number;
  last4: string | null;
  cardStatus: CardStatus;
  mode: Mode;
}

export function allocatedUsd(crew: CrewMember[]): number {
  return crew.reduce((sum, member) => sum + member.capUsd, 0);
}

export function capsFitBudget(job: Job, crew: CrewMember[]): boolean {
  return allocatedUsd(crew) <= job.budgetUsd;
}

export function toPublicJobView(job: Job, spentUsd: number): PublicJobView {
  return {
    publicPageId: job.publicPageId,
    title: job.title,
    clientLabel: job.clientLabel,
    budgetUsd: job.budgetUsd,
    spentUsd,
    status: job.status,
  };
}
