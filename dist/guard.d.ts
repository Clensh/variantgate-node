/**
 * Guarding an action: ask, wait for the answer, run the action only on an
 * approval, and report how it went.
 */
import type { ApprovalClient, GuardOptions } from "./client.js";
import type { ApprovalRequest, Decision } from "./types.js";
/** What `ApprovalClient.guard` does; see there. */
export declare function guardAction<T>(client: ApprovalClient, request: ApprovalRequest, act: (decision: Decision) => Promise<T>, options: GuardOptions): Promise<T>;
