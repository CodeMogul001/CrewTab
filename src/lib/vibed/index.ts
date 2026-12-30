import { mockVibed } from "./mock";
import { liveVibed } from "./live";
import type { VibedAdapter } from "./types";

/**
 * Pick the adapter by env. Mock is the default and needs no keys.
 * Sandbox and live both need VIBED_API_KEY, set server side only.
 */
export function vibed(): VibedAdapter {
  const mode = process.env.CREWTAB_MODE ?? "mock";
  if (mode === "sandbox" || mode === "live") return liveVibed();
  return mockVibed;
}
