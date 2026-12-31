/**
 * What `variantgate mcp-proxy` decides about one `tools/call`: let it through
 * to the MCP server, or answer it with the reason it was not run.
 *
 * A tool named as look-only passes. Every other call becomes a request in
 * the inbox, asked as `mcp.<server>.<tool>`, and passes only once a person,
 * or an `allow` rule an owner wrote, approved exactly that call. An MCP
 * client gives up on a call after a minute or so, so a call still waiting
 * then is answered with "call again": the request stays open, and the same
 * tool called again with the same arguments waits on that request instead
 * of asking twice. An approval still in its cancel window when the call's
 * wait is over is withdrawn instead, so it never goes ahead unattended.
 * One approval runs one call.
 */
import type { ApprovalClient } from "./client.js";
/** How the proxy asks. */
export interface GateOptions {
    /** Tools that run without asking, by their exact name. */
    lookOnly: ReadonlySet<string>;
    /** The clock, in milliseconds. */
    now: () => number;
    /** The run every request belongs to: one per proxy process. */
    run?: string;
    /** The server's name in actions, as in `mcp.<server>.<tool>`. */
    server: string;
    /** How long a request stays open for a person, in seconds. */
    ttlSeconds: number;
    /** How long one call waits for the answer, in seconds. */
    waitSeconds: number;
}
/** The client for requests made under `agent`, or why there is none. */
export type Connect = (agent: string) => Promise<ApprovalClient>;
/** Let the call through, or answer it with `text`. */
export type Ruling = {
    pass: true;
    requestId?: string;
} | {
    pass: false;
    text: string;
};
export declare class Gate {
    private agent;
    private client;
    /** Requests still open, by the call they stand for. */
    private readonly open;
    /** Approvals already used: each runs one call. */
    private readonly used;
    private readonly options;
    private readonly connect;
    /** Set once a person stopped this proxy's run: it then asks no more. */
    private stopped;
    constructor(options: GateOptions, connect: Connect);
    /** Names the agent the requests come from, until the first request. */
    nameAgent(name: string): void;
    /**
     * Whether the call of `tool` with `args` may run. `wanted` says whether
     * the client still waits for it: an approval that arrives after the client
     * gave up is kept for the next identical call instead.
     */
    rule(tool: string, args: Record<string, unknown>, wanted?: () => boolean): Promise<Ruling>;
    /** Says how an approved call went, on the request it used. Best effort. */
    report(requestId: string, failed: boolean): Promise<void>;
    /** Takes back every request still open, such as when the proxy stops. */
    withdrawAll(): Promise<void>;
    private clientNow;
    /** The decision on `call`, asking first if no request is open for it. */
    private answer;
    private verdict;
    /** Why a settled request does not let the call run, if it does not. */
    private refusal;
}
/** One string per distinct call: the tool, and its arguments in key order. */
export declare function callKey(tool: string, args: Record<string, unknown>): string;
