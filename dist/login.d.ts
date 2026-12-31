/**
 * `variantgate login`: connect this computer to a workspace in the browser
 * and save the agent key it gets. `variantgate logout`: forget that key.
 *
 * Exit codes: 0 connected (or logged out), 1 the person denied the login,
 * 2 it expired, was refused or the API could not be reached.
 */
import type { Io } from "./cli.js";
export interface LoginOptions {
    name?: string;
    noBrowser?: boolean;
    /** The command to run again, when another command logs in on its way. */
    retry?: string;
}
/** Starts a login, waits for the person to approve it, and saves the key. */
export declare function login(io: Io, options: LoginOptions): Promise<number>;
/** Deletes the saved key, and says where to revoke it. Does not call the API. */
export declare function logout(io: Io): Promise<number>;
