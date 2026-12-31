/**
 * Waiting for a login to be decided. The approved answer comes only once,
 * so a lost connection, a server error or a busy API is asked again, more
 * slowly each time, rather than ending the login and losing the key.
 *
 * This computer's clock may differ from the API's, so the API's expiry is
 * never compared with it: how long the login has left is worked out once,
 * at the start, and the API's own `expired` answer settles the rest.
 */
import type { Io } from "./cli.js";
import { type Collected, type StartedLogin } from "./device-login.js";
/** Why a login ended without a key. */
export type Ended = "denied" | "expired" | "gone" | "lost" | "no-keys";
type Approved = Extract<Collected, {
    status: "approved";
}>;
/** What the login came to: the new key, or why there is none. */
export type Ending = Approved | {
    status: Ended;
};
/**
 * When to stop waiting, on this computer's clock: `startedAt` plus the
 * seconds the API says the login has left, kept between 1 and 15 minutes,
 * or 10 minutes if it does not say. The API's `expires_at` is never used:
 * the two clocks may differ by any amount.
 */
export declare function localDeadline(startedAt: number, expiresIn: unknown): number;
/** How long to wait between checks: what the API says, but at least a second. */
export declare function intervalMs(seconds: unknown): number;
/**
 * Asks every interval until the login is decided or its time is up. A 404
 * right after a failed check may mean the failed one carried the key, so
 * it is reported as possibly lost rather than as an unknown login.
 */
export declare function poll(io: Io, apiUrl: string, started: StartedLogin): Promise<Ending>;
export {};
