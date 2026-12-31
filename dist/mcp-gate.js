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
import { describeWithdrawn, inCancelWindow, withdrawnFromWindow, } from "./cancel-window.js";
import { MAX_WAIT_SECONDS, messageOf } from "./client.js";
import { approvedVersion, describe, OutOfScopeError, RunStoppedError, } from "./errors.js";
import { boundDetails, MAX_DETAILS } from "./hook-request.js";
import { mcpAction } from "./mcp-action.js";
import { RUN_STOPPED } from "./run.js";
const LOOK_ONLY = { pass: true };
const STOPPED = { pass: false, text: `Not run: ${RUN_STOPPED}` };
const MS = 1000;
export class Gate {
    agent = "mcp-proxy";
    client;
    /** Requests still open, by the call they stand for. */
    open = new Map();
    /** Approvals already used: each runs one call. */
    used = new Set();
    options;
    connect;
    /** Set once a person stopped this proxy's run: it then asks no more. */
    stopped;
    constructor(options, connect) {
        this.options = options;
        this.connect = connect;
    }
    /** Names the agent the requests come from, until the first request. */
    nameAgent(name) {
        this.agent = name;
    }
    /**
     * Whether the call of `tool` with `args` may run. `wanted` says whether
     * the client still waits for it: an approval that arrives after the client
     * gave up is kept for the next identical call instead.
     */
    async rule(tool, args, wanted = () => true) {
        if (this.options.lookOnly.has(tool)) {
            return LOOK_ONLY;
        }
        if (this.stopped) {
            return STOPPED;
        }
        if (Object.keys(args).length > MAX_DETAILS) {
            // The inbox shows the first 20; an approval must cover what runs.
            return {
                pass: false,
                text: `Not run: this call has more than ${MAX_DETAILS} arguments, more than the person deciding can be shown.`,
            };
        }
        try {
            const call = callKey(tool, args);
            const client = await this.clientNow();
            const answered = await this.answer(client, call, tool, args);
            // An approval left in its window would go ahead with nobody acting on
            // it, so one the call cannot wait out is taken back.
            const decision = inCancelWindow(answered)
                ? await client.giveUp(answered)
                : answered;
            return this.verdict(call, decision, wanted);
        }
        catch (error) {
            if (error instanceof RunStoppedError) {
                this.stopped = error;
                return STOPPED;
            }
            return { pass: false, text: failure(error) };
        }
    }
    /** Says how an approved call went, on the request it used. Best effort. */
    async report(requestId, failed) {
        const client = await settledValue(this.client);
        const note = failed ? "the MCP server answered with an error" : undefined;
        const outcome = failed ? "failed" : "succeeded";
        await Promise.allSettled([client?.reportOutcome(requestId, outcome, note)]);
    }
    /** Takes back every request still open, such as when the proxy stops. */
    async withdrawAll() {
        const ids = await Promise.allSettled(this.open.values());
        this.open.clear();
        const client = await settledValue(this.client);
        await Promise.allSettled(ids.map((id) => id.status === "fulfilled" ? client?.withdraw(id.value) : undefined));
    }
    clientNow() {
        // Asked once: a missing key stays missing until the proxy restarts.
        this.client ??= this.connect(this.agent);
        return this.client;
    }
    /** The decision on `call`, asking first if no request is open for it. */
    async answer(client, call, tool, args) {
        const known = this.open.get(call);
        if (known) {
            return settle(client, await known, this.options.waitSeconds);
        }
        const asking = client.ask({
            action: mcpAction(this.options.server, tool),
            details: boundDetails(args),
            run: this.options.run,
            summary: `Use ${tool} from the ${this.options.server} MCP server`,
            ttlSeconds: this.options.ttlSeconds,
        });
        // A request that was never opened cannot be waited on again.
        const opened = asking.catch((error) => {
            this.open.delete(call);
            throw error;
        });
        const id = opened.then((asked) => asked.id);
        // Nobody may wait on it; a failed ask must not end the process.
        id.catch(() => undefined);
        this.open.set(call, id);
        return settle(client, await opened, this.options.waitSeconds);
    }
    verdict(call, decision, wanted) {
        if (withdrawnFromWindow(decision)) {
            this.open.delete(call);
            return { pass: false, text: windowTooLong(decision) };
        }
        if (decision.status === "pending" || !wanted()) {
            return { pass: false, text: stillWaiting(decision) };
        }
        this.open.delete(call);
        const refused = this.refusal(decision);
        if (refused) {
            return { pass: false, text: refused };
        }
        this.used.add(decision.id);
        return { pass: true, requestId: decision.id };
    }
    /** Why a settled request does not let the call run, if it does not. */
    refusal(decision) {
        if (!decision.allowed) {
            return `Not approved: ${describe(decision)}. Nothing was done. Do not try another way to do this.`;
        }
        if (decision.changed) {
            return `Approved only with changes by ${decision.decided_by ?? "a person"}: ${approvedVersion(decision)}. Nothing was done. Do only the approved version, which will be asked about again.`;
        }
        if (this.used.has(decision.id)) {
            return "This approval was already used by the same call. Nothing was done this time.";
        }
        // An approval with a cancel window is good from when it goes ahead.
        const decided = Date.parse(decision.acts_at ?? decision.decided_at ?? "");
        const stale = this.options.now() - decided > this.options.ttlSeconds * MS;
        // An approval nobody collected in time is not left for another day.
        if (stale) {
            return "This approval is too old to use. Nothing was done. Call the tool again to ask anew.";
        }
        return undefined;
    }
}
/**
 * The request once it is settled, or as it stands after `waitSeconds`. The
 * API holds each check open for up to 30 seconds, so the wait is counted in
 * checks rather than read off a clock.
 */
async function settle(client, start, waitSeconds) {
    const latest = typeof start === "string" ? await client.check(start, 0) : start;
    const open = latest.status === "pending" || inCancelWindow(latest);
    if (!open || waitSeconds <= 0) {
        return latest;
    }
    const now = Math.min(waitSeconds, MAX_WAIT_SECONDS);
    return settle(client, await client.check(latest.id, now), waitSeconds - now);
}
/** What `promise` gives, or `undefined` if it fails or there is none. */
async function settledValue(promise) {
    const [result] = await Promise.allSettled([promise]);
    return result?.status === "fulfilled" ? result.value : undefined;
}
function stillWaiting(decision) {
    return `Waiting for a person to approve this call (request ${decision.id}). Nothing was done yet. Call this tool again with exactly the same arguments in a minute or two: it runs once approved, and is refused if denied.`;
}
function windowTooLong(decision) {
    return `Not run: the request ${decision.id} was ${describeWithdrawn(decision)}. Nothing was done. Its cancel window is longer than this proxy waits for one call; try again later, and if it keeps happening, a workspace owner can shorten the window.`;
}
/** Why a call was not run when asking failed. Every failure refuses. */
function failure(error) {
    if (error instanceof OutOfScopeError) {
        return `Not allowed: ${error.message}. Only a workspace owner can change that. Do not try another way to do this.`;
    }
    return `Not run: could not ask for approval (${messageOf(error)}).`;
}
/** One string per distinct call: the tool, and its arguments in key order. */
export function callKey(tool, args) {
    return `${tool}\n${stableJson(args)}`;
}
function stableJson(value) {
    if (Array.isArray(value)) {
        return `[${value.map(stableJson).join(",")}]`;
    }
    if (typeof value === "object" && value !== null) {
        const entries = Object.entries(value).sort(([a], [b]) => a < b ? -1 : Number(a > b));
        return `{${entries.map(([k, v]) => `${JSON.stringify(k)}:${stableJson(v)}`).join(",")}}`;
    }
    return value === undefined ? "null" : JSON.stringify(value);
}
