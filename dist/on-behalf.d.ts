/**
 * On-behalf-of locks: a run says at its start whom it works for, as the
 * email addresses, phone numbers, bank accounts and ids of that one person
 * or account. The lock is fixed once declared, so text the agent reads
 * later cannot change it. Anything the run asks whose details name someone
 * else waits for a person whatever the rules say. A lock never approves
 * anything.
 */
/** Whom a run works for: declared once, at its start. */
export interface OnBehalfRequest {
    /** Who the person is, for the people who see the run. Up to 100 characters. */
    label?: string;
    /** Their email addresses, phone numbers, IBANs, account numbers and ids, 1 to 10. */
    parties: string[];
}
/** A run's lock as the API shows it. */
export interface RunOnBehalf {
    /** Whether the run had taken in untrusted content before the lock. */
    after_untrusted: boolean;
    declared_at: string;
    /** How many requests the lock kept a rule from approving. */
    held: number;
    label: string;
    parties: string[];
    /** How many requests the run made before the lock. */
    requests_before: number;
    run: string;
}
/** The path of `run`'s lock. Throws when there is no run to lock. */
export declare function onBehalfPath(run: string | undefined): string;
/** The body the API takes: only the fields it knows. */
export declare function onBehalfBody(lock: OnBehalfRequest): OnBehalfRequest;
