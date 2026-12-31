/**
 * Cancel windows: an approval that waits a few minutes before the agent may
 * act, so a person can still cancel it. The API says `approved` with
 * `allowed: false` and the time it goes ahead in `acts_at`.
 */
import type { Decision } from "./types.js";
/**
 * Whether the request is approved but still in its cancel window. Read from
 * what the API says, not from this machine's clock: until the API itself
 * says `allowed`, the agent must not act.
 */
export declare function inCancelWindow(decision: Decision): boolean;
/**
 * How long a request in its cancel window is worth waiting for. The API's
 * answer decides when the window is over, never this machine's clock, so a
 * readable window is waited out until the API says so (each check is a long
 * poll, and a window lasts a day at most); only the caller's own timeout
 * ends it sooner. A time that cannot be read is not waited for.
 */
export declare function windowEnds(decision: Decision): number;
/** The time it goes ahead, such as `14:32 UTC`. */
export declare function goesAheadAt(decision: Decision): string;
/** A request in its cancel window, in a few words. */
export declare function describeWindow(decision: Decision): string;
/**
 * A request the agent took back from its cancel window, still saying when
 * it would have gone ahead: the API's answer to a withdrawal no longer
 * carries `acts_at`, so it is kept from `before`.
 */
export declare function keptWindow(after: Decision, before: Decision): Decision;
/** Whether the agent took this request back from its cancel window. */
export declare function withdrawnFromWindow(decision: Decision): boolean;
/** A request taken back from its window, in a few words. */
export declare function describeWithdrawn(decision: Decision): string;
