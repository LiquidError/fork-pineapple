/**
 * The billing verdict both harnesses reach about a login. Server-only.
 *
 * Claude Code and Codex run only on a subscription login (Claude Pro/Max, a
 * ChatGPT plan); anything that would bill an API account or a cloud account is
 * refused with a plain-words `problem`. OpenRouter is the deliberate exception:
 * its prepaid credits are the product, and the panel says so before a turn.
 */

import type { AgentBilling, AgentHarnessStatus, AgentSignInOptions } from "../types";

export interface BillingVerdict {
  signedIn: boolean;
  billing: AgentBilling;
  account?: { email?: string; plan?: string };
  /** Why the agent cannot run on this login. Absent exactly when billing is "subscription". */
  problem?: string;
}

/** Whether a harness may run a turn right now. */
export function isHarnessReady(status: Pick<AgentHarnessStatus, "installed" | "signedIn" | "billing">): boolean {
  // "credits" is OpenRouter's own prepaid balance; the panel says so.
  return status.installed && status.signedIn && (status.billing === "subscription" || status.billing === "credits");
}

/**
 * Options for a harness's `startSignIn` (the contract's AgentSignInOptions).
 * `force` starts the vendor's sign-in even when the local credentials look
 * fine — for a login the vendor has rejected (expired or revoked) that the
 * CLI's status can't see.
 */
export type SignInOptions = AgentSignInOptions;
