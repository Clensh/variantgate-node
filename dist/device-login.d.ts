/**
 * The two calls `variantgate login` makes. Neither uses an agent key: the
 * device code, which only this computer holds, collects the new key once.
 */
import { ApprovalApiError } from "./errors.js";
/** The API is busy: ask again later, after `retryAfterMs` if it said. */
export declare class BusyError extends ApprovalApiError {
    readonly retryAfterMs: number | undefined;
    constructor(refused: ApprovalApiError, retryAfterMs: number | undefined);
}
/** A login the person can now approve in the browser. */
export interface StartedLogin {
    /** Secret: only this computer holds it. */
    device_code: string;
    /** On the API's clock; never compared with this computer's. */
    expires_at: string;
    /** How long the login has left, in seconds. Older APIs leave it out. */
    expires_in_seconds?: number;
    interval_seconds: number;
    user_code: string;
    /** The connect page with the code filled in, or `null` if the API has no website address. */
    verification_url: string | null;
}
/** Where the login stands. An approved one carries the new key, once. */
export type Collected = {
    status: "pending" | "denied" | "expired";
} | {
    key_id: string;
    secret: string;
    status: "approved";
    workspace_id: string;
    workspace_name: string;
};
/** Starts a login for the computer called `name`. */
export declare function startLogin(send: typeof fetch, apiUrl: string, name: string): Promise<StartedLogin>;
/** Asks whether the login has been decided, and collects the key if so. */
export declare function collectLogin(send: typeof fetch, apiUrl: string, deviceCode: string): Promise<Collected>;
