import type { Decision } from "./types.js";
/** A short, safe description of anything thrown. */
export declare function errorMessage(error: unknown): string;
/** The API refused a call, or could not be reached. */
export declare class ApprovalApiError extends Error {
    /** The error code the API sent, such as `rate_limited`, or `network`. */
    readonly code: string;
    /** The HTTP status, or 0 when there was no response. */
    readonly status: number;
    constructor(message: string, code: string, status: number, options?: ErrorOptions);
}
/**
 * This agent key may not ask about the action: its owner limited it to
 * other actions, and the message says which. Nothing was stored and nobody
 * was told. Asking again will not help; a workspace owner has to widen the
 * key's scope, or the agent has to use another key.
 */
export declare class OutOfScopeError extends ApprovalApiError {
    /** The code the API sends for an action outside the key's scope. */
    static readonly CODE = "action_out_of_scope";
    constructor(message: string, status: number, options?: ErrorOptions);
}
/**
 * A person stopped the run this request belongs to. Nothing was stored.
 * The agent must not act, and should stop asking in this run: the API
 * refuses everything the run asks from now on.
 */
export declare class RunStoppedError extends ApprovalApiError {
    /** The code the API sends for a request in a stopped run. */
    static readonly CODE = "run_stopped";
    constructor(message: string, status: number, options?: ErrorOptions);
}
/**
 * The run already has a different plan, and a plan cannot be changed once
 * declared. Nothing was changed: the first plan stands, and anything off it
 * waits for a person.
 */
export declare class PlanLockedError extends ApprovalApiError {
    /** The code the API sends for a second, different plan. */
    static readonly CODE = "plan_locked";
    constructor(message: string, status: number, options?: ErrorOptions);
}
/**
 * The run already says whom it works for, and that cannot be changed once
 * declared. Nothing was changed: the first lock stands, and anything that
 * names someone else waits for a person.
 */
export declare class OnBehalfLockedError extends ApprovalApiError {
    /** The code the API sends for a second, different lock. */
    static readonly CODE = "on_behalf_locked";
    constructor(message: string, status: number, options?: ErrorOptions);
}
/**
 * The run is already a sub-agent of another run, and a link cannot be
 * changed. Nothing was changed: the first link stands.
 */
export declare class RunLinkedError extends ApprovalApiError {
    /** The code the API sends for a second, different parent. */
    static readonly CODE = "run_linked";
    constructor(message: string, status: number, options?: ErrorOptions);
}
/** A request ended without permission to act. */
export declare class NotApprovedError extends Error {
    /** The request as it last stood. */
    readonly decision: Decision;
    constructor(decision: Decision);
}
/** Where a request stands, in a few words. */
export declare function describe(decision: Decision): string;
/**
 * An approval that changed the request, for code that only knows how to do
 * what it asked. Nothing was done.
 */
export declare class ChangedApprovalError extends NotApprovedError {
    constructor(decision: Decision);
}
/** The version a person approved: its wording, and its amount if any. */
export declare function approvedVersion(decision: Decision): string;
