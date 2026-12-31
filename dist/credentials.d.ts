/**
 * The agent key `variantgate login` saves, and which key a command uses:
 * VARIANTGATE_KEY first, then the saved one, but only for the API it was
 * made by. The file is readable only by its owner, and the key is never
 * printed.
 */
import { type System } from "./command.js";
/** What `variantgate login` saves. */
export interface Credentials {
    api_url: string;
    key: string;
    key_id: string;
    saved_at: string;
    workspace_id: string;
    workspace_name: string;
}
/** The key a command uses, and where it sends it; or why there is none. */
export type KeyLookup = {
    apiUrl: string;
    key: string;
} | {
    missing: string;
};
/** Why there is no key, and the two ways to add one. */
export declare const NO_KEY = "Set VARIANTGATE_KEY to an agent key, or run `variantgate login`.";
/** A saved key that is there but cannot be used. */
export declare class CredentialsError extends Error {
}
/** Where the key is saved on this computer. */
export declare function credentialsPath(system: System): string;
/** The API address in effect: VARIANTGATE_API_URL, or the hosted service. */
export declare function apiUrlOf(system: System): string;
/** The address without a trailing slash, as it is compared and saved. */
export declare function trimmed(url: string): string;
/**
 * The saved key, or `undefined` when none is saved. Throws a
 * `CredentialsError` for a file that cannot be read or is not one we wrote.
 */
export declare function readCredentials(system: System): Promise<Credentials | undefined>;
/**
 * Saves the key, readable only by this user: written to a new private file
 * next to the old one, then moved over it, so it is never readable by others
 * and a half-written file never replaces a good one. Resolves the path.
 */
export declare function saveCredentials(system: System, credentials: Credentials): Promise<string>;
/**
 * The key a command uses. VARIANTGATE_KEY wins. A saved key is used only
 * for the API that made it. With `lenient`, as for the hooks, a saved key
 * that cannot be used counts as none; otherwise it is an error.
 */
export declare function findKey(system: System, lenient: boolean): Promise<KeyLookup>;
