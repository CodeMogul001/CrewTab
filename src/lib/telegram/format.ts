/**
 * Telegram alert text formatting. Pure functions, safe in the browser
 * for the preview panel. Sending lives in alerts.ts, server side only.
 * Worker alerts carry only that worker's own numbers.
 */

export type AlertKind =
  | "card-issued"
  | "switching-on"
  | "spend-approved"
  | "spend-declined"
  | "low-balance"
  | "cap-reached"
  | "frozen"
  | "unfrozen"
  | "job-80-percent"
  | "topup-completed"
  | "topup-failed";

export function formatAlert(
  kind: AlertKind,
  data: { jobTitle: string; amountUsd?: number; balanceUsd?: number; capUsd?: number },
): string {
  const money = (n?: number) => (n === undefined ? "" : `$${n.toFixed(2)}`);
  switch (kind) {
    case "card-issued":
      return `CrewTab: your virtual card for ${data.jobTitle} is issued. Cap ${money(data.capUsd)}.`;
    case "switching-on":
      return `CrewTab: your virtual card for ${data.jobTitle} is switching on. A few minutes.`;
    case "spend-approved":
      return `CrewTab: spend approved ${money(data.amountUsd)}. Balance ${money(data.balanceUsd)} of ${money(data.capUsd)} cap.`;
    case "spend-declined":
      return `CrewTab: spend declined ${money(data.amountUsd)}. Balance ${money(data.balanceUsd)} of ${money(data.capUsd)} cap.`;
    case "low-balance":
      return `CrewTab: low balance on ${data.jobTitle}. ${money(data.balanceUsd)} left of ${money(data.capUsd)} cap.`;
    case "cap-reached":
      return `CrewTab: cap reached on ${data.jobTitle}. ${money(data.capUsd)} cap fully used.`;
    case "frozen":
      return `CrewTab: your virtual card for ${data.jobTitle} is frozen by the studio.`;
    case "unfrozen":
      return `CrewTab: your virtual card for ${data.jobTitle} is active again.`;
    case "job-80-percent":
      return `CrewTab studio: ${data.jobTitle} is 80 percent spent.`;
    case "topup-completed":
      return `CrewTab: top-up completed ${money(data.amountUsd)}. Balance ${money(data.balanceUsd)}.`;
    case "topup-failed":
      return `CrewTab: top-up failed for ${data.jobTitle}. The amount returns to the API balance.`;
  }
}
