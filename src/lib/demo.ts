/**
 * CrewTab mock demo state.
 * Everything here is fake until a Vibed sandbox key is wired server side.
 * The shapes mirror src/lib/model.ts: the public view is built from the
 * job total only, and a worker view is built for exactly one worker.
 */

import type { CardStatus, PublicJobView, WorkerView } from "./model";

export interface DemoCrew {
  id: string;
  name: string;
  role: string;
  capUsd: number;
  last4: string | null;
  balanceUsd: number;
  spentUsd: number;
  status: CardStatus;
}

export interface DemoTx {
  id: string;
  crewId: string;
  label: string;
  amountUsd: number;
  status: "approved" | "declined";
  at: string;
}

export interface DemoAlert {
  id: string;
  to: string;
  text: string;
  at: string;
}

export interface DemoState {
  title: string;
  clientLabel: string;
  budgetUsd: number;
  issued: boolean;
  crew: DemoCrew[];
  txs: DemoTx[];
  alerts: DemoAlert[];
}

export const seedState: DemoState = {
  title: "Launch film",
  clientLabel: "Studio North client",
  budgetUsd: 14100,
  issued: false,
  crew: [
    { id: "motion", name: "Ada", role: "Motion design", capUsd: 4200, last4: null, balanceUsd: 0, spentUsd: 0, status: "not-issued" },
    { id: "engineering", name: "Tunde", role: "Engineering", capUsd: 6100, last4: null, balanceUsd: 0, spentUsd: 0, status: "not-issued" },
    { id: "design", name: "Mara", role: "Design", capUsd: 3800, last4: null, balanceUsd: 0, spentUsd: 0, status: "not-issued" },
  ],
  txs: [],
  alerts: [],
};

export function allocated(state: DemoState): number {
  return state.crew.reduce((sum, member) => sum + (Number(member.capUsd) || 0), 0);
}

export function totalSpent(state: DemoState): number {
  return state.crew.reduce((sum, member) => sum + member.spentUsd, 0);
}

export function validateJob(state: DemoState): string[] {
  const errors: string[] = [];
  if (!state.title.trim()) errors.push("Give the job a title.");
  if (!state.clientLabel.trim()) errors.push("Add a client label for the public page.");
  if (!(state.budgetUsd > 0)) errors.push("Job budget must be above $0.");
  if (state.crew.length === 0) errors.push("Add at least one crew member.");
  state.crew.forEach((member, index) => {
    if (!member.name.trim()) errors.push(`Crew row ${index + 1} needs a name.`);
    if (!member.role.trim()) errors.push(`Crew row ${index + 1} needs a role.`);
    if (!(member.capUsd > 0)) errors.push(`${member.name || `Crew row ${index + 1}`} needs a cap above $0.`);
  });
  if (allocated(state) > state.budgetUsd) {
    errors.push(
      `Caps add up to $${allocated(state).toLocaleString("en-US")}, over the $${state.budgetUsd.toLocaleString("en-US")} job budget. CrewTab blocks this split.`,
    );
  }
  return errors;
}

/** The ONLY shape the public job page renders. No crew, no caps, no cards. */
export function publicView(state: DemoState): PublicJobView {
  return {
    publicPageId: "demo-job",
    title: state.title,
    clientLabel: state.clientLabel,
    budgetUsd: state.budgetUsd,
    spentUsd: totalSpent(state),
    status: state.issued ? "live" : "draft",
  };
}

/** One worker, their numbers only. Nothing about anyone else. */
export function workerView(state: DemoState, crewId: string): WorkerView | null {
  const member = state.crew.find((c) => c.id === crewId);
  if (!member) return null;
  return {
    jobTitle: state.title,
    name: member.name,
    role: member.role,
    capUsd: member.capUsd,
    balanceUsd: member.balanceUsd,
    spentUsd: member.spentUsd,
    remainingUsd: Math.max(0, member.capUsd - member.spentUsd),
    last4: member.last4,
    cardStatus: member.status,
    mode: "mock",
  };
}

export const money = (n: number) =>
  `$${n.toLocaleString("en-US", { maximumFractionDigits: 2 })}`;
