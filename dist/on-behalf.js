/**
 * On-behalf-of locks: a run says at its start whom it works for, as the
 * email addresses, phone numbers, bank accounts and ids of that one person
 * or account. The lock is fixed once declared, so text the agent reads
 * later cannot change it. Anything the run asks whose details name someone
 * else waits for a person whatever the rules say. A lock never approves
 * anything.
 */
import { ApprovalApiError } from "./errors.js";
/** The path of `run`'s lock. Throws when there is no run to lock. */
export function onBehalfPath(run) {
    if (run === undefined) {
        throw new ApprovalApiError("an on-behalf-of lock belongs to a run: pass a run, or give the client one", "invalid_request", 0);
    }
    return `/v1/runs/${encodeURIComponent(run)}/on-behalf-of`;
}
/** The body the API takes: only the fields it knows. */
export function onBehalfBody(lock) {
    return { label: lock.label, parties: [...lock.parties] };
}
