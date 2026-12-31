import type { ClientOptions, GuardOptions, WaitOptions } from "./client-options.js";
import { type OnBehalfRequest, type RunOnBehalf } from "./on-behalf.js";
import { type RunLink } from "./run-link.js";
import type { ToolPins } from "./tool-pins.js";
import type { ApprovalRequest, Decision, MandateAnswer, MandateRequest, Outcome, PlanRequest, RunPlan } from "./types.js";
export type { ClientOptions, GuardOptions, WaitOptions, } from "./client-options.js";
export type { OnBehalfRequest, RunOnBehalf } from "./on-behalf.js";
export type { RunLink } from "./run-link.js";
/** The longest the API holds one call open while waiting for a decision. */
export declare const MAX_WAIT_SECONDS = 30;
/** A client for one agent key. */
export declare class ApprovalClient {
    private readonly apiUrl;
    private readonly key;
    private readonly agent;
    private readonly send;
    private readonly now;
    private readonly run;
    constructor(options: ClientOptions);
    /**
     * Asks for approval. With `waitSeconds`, waits that long for a decision.
     * Throws `RunStoppedError` when a person stopped the request's run, and
     * an `ApprovalApiError` (`invalid_request`) without calling the API when
     * `preview` does not fit the API's limits.
     */
    ask(request: ApprovalRequest, waitSeconds?: number): Promise<Decision>;
    /**
     * Asks up front for a bounded run of one action, and waits until an
     * owner decides. See `askForMandate`.
     */
    requestMandate(request: MandateRequest, options?: WaitOptions): Promise<MandateAnswer>;
    /**
     * Declares what the run (`run`, or the client's) will do, before it reads
     * anything from outside. Throws `PlanLockedError` when it already has a
     * different plan; the same plan again changes nothing.
     */
    declarePlan(plan: PlanRequest, run?: string): Promise<RunPlan | null>;
    /** The run's plan with how much of each step is used, or `null`. */
    getPlan(run?: string): Promise<RunPlan | null>;
    /**
     * Declares whom the run (`run`, or the client's) works for, before it
     * reads anything from outside. Throws `OnBehalfLockedError` when it
     * already has a different lock. `null` on an older server.
     */
    declareOnBehalf(lock: OnBehalfRequest, run?: string): Promise<RunOnBehalf | null>;
    /** Whom the run works for, or `null` when it declared nobody. */
    getOnBehalf(run?: string): Promise<RunOnBehalf | null>;
    /**
     * Links sub-agent run `run` below `parent`, so the runs are weighed as one
     * family. Throws `RunLinkedError` when `run` already has another parent;
     * the same parent again changes nothing. `null` on an older server.
     */
    linkRun(run: string, parent: string): Promise<RunLink | null>;
    /**
     * Reports an MCP server's tools exactly as `tools/list` gave them, and
     * answers which ones a person approved. New and changed definitions go
     * into one review request in the inbox.
     */
    reportTools(server: string, tools: unknown[], run?: string): Promise<ToolPins>;
    /** Reads a request, waiting up to `waitSeconds` for a decision. */
    check(id: string, waitSeconds?: number): Promise<Decision>;
    /**
     * Takes back a request nobody has decided yet, or an approval still in
     * its cancel window.
     */
    withdraw(id: string): Promise<Decision>;
    /** Says how an approved action went. Once per request. */
    reportOutcome(id: string, outcome: Outcome, note?: string): Promise<Decision>;
    /**
     * Waits until the request is decided, or the time is up. A request still
     * pending at the end is withdrawn, so nobody approves it after the agent
     * has stopped listening. An approval in a cancel window is waited out
     * too, until `allowed` turns true or it is cancelled; one still in its
     * window when `timeoutMs` is up is withdrawn the same way, so it does not
     * go ahead after the agent has stopped waiting for it.
     */
    waitForDecision(decision: Decision, options?: WaitOptions): Promise<Decision>;
    /** Checks again until the request is settled or its wait is over. */
    private follow;
    /**
     * Asks, waits for the answer, and runs `act` only on an approval, passing
     * it the decision. Reports the outcome afterwards: `succeeded` with what
     * `act` returned when it is a string, or `failed` with the error. Throws
     * `NotApprovedError` when the answer is anything but yes, and
     * `RunStoppedError` without running `act` when a person stopped the run.
     *
     * When the person approved a changed version, `act` runs only with
     * `acceptChanges`; otherwise nothing is done, the outcome is reported as
     * failed, and `ChangedApprovalError` (a `NotApprovedError`) is thrown.
     *
     * When `act` fails, its error is thrown even if reporting the failure did
     * not work. When `act` succeeds but the success cannot be reported, the
     * reporting error is thrown: the action did happen.
     */
    guard<T>(request: ApprovalRequest, act: (decision: Decision) => Promise<T>, options?: GuardOptions): Promise<T>;
    /**
     * Takes back a request the agent stops waiting for: one still pending, or
     * an approval still in its cancel window. When it was settled meanwhile,
     * it is read again and returned as it now stands.
     */
    giveUp(decision: Decision): Promise<Decision>;
    private call;
}
/** A short, safe description of anything thrown. */
export declare function messageOf(error: unknown): string;
