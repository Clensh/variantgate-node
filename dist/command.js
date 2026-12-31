/**
 * What every `variantgate` command shares, and what the computer it runs on
 * gives it, so tests can stand in for the file system, the network and time.
 */
export const APPROVED_EXIT = 0;
export const NOT_APPROVED_EXIT = 1;
export const MISTAKE_EXIT = 2;
/** A person approved a changed version, which is not what was asked. */
export const CHANGED_EXIT = 3;
/** The hosted service, used unless VARIANTGATE_API_URL says otherwise. */
export const DEFAULT_API_URL = "https://api.variantgate.com";
/** A mistake in how the command was called. */
export class UsageError extends Error {
}
