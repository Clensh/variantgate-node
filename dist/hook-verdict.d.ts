/** What a hook tells its client about a tool call, and why. */
import type { Permission } from "./hook-answer.js";
import type { Decision } from "./types.js";
export type Verdict = [Permission, string];
/**
 * The permission when asking failed, and why. A key that may not ask about
 * this action never will, so the call is denied for every client, and so
 * is every call in a run a person stopped.
 */
export declare function failure(error: unknown, askable: boolean): Verdict;
/** The permission a decision gives this tool call, and why. */
export declare function verdict(decision: Decision): Verdict;
