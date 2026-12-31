/**
 * VariantGate for the Vercel AI SDK (7 and later): a `toolApproval`
 * function that sends each call of the tools you name to a person and lets
 * the tool run only on their yes.
 *
 *   toolApproval: variantgateToolApproval({ tools: ["refundOrder"] })
 *
 * Every other tool runs as before. A no, no answer in time, a paused
 * workspace or an error reaching VariantGate all deny the call, and the
 * model is told why. Only imports what runs on edge runtimes too.
 */
import { ApprovalClient } from "./client.js";
import { describe, errorMessage } from "./errors.js";
/** The hosted service, used unless VARIANTGATE_API_URL says otherwise. */
const HOSTED_API = "https://api.variantgate.com";
const DEFAULT_TIMEOUT_SECONDS = 600;
const MS_PER_SECOND = 1000;
const MAX_ACTION = 200;
const MAX_SUMMARY = 500;
const MAX_INPUT = 4000;
const NOT_AS_ASKED = "not done: the approval changed the request, and this tool can only do what it asked";
function envOf(name) {
    const env = globalThis.process?.env;
    return env?.[name] || undefined;
}
function defaultClient(agent) {
    const key = envOf("VARIANTGATE_KEY");
    if (!key) {
        throw new Error("Set VARIANTGATE_KEY to an agent key.");
    }
    const apiUrl = envOf("VARIANTGATE_API_URL") ?? HOSTED_API;
    return new ApprovalClient({ agent, apiUrl, key });
}
function denied(reason) {
    return { reason, type: "denied" };
}
/** The call's input as a person reads it, cut to a size the API accepts. */
function shown(input) {
    const text = input === undefined ? "" : JSON.stringify(input);
    if (text.length <= MAX_INPUT) {
        return text;
    }
    return `${text.slice(0, MAX_INPUT)}… (${text.length - MAX_INPUT} more characters)`;
}
function summaryOf(call) {
    return `${call.toolName} ${shown(call.input)}`.slice(0, MAX_SUMMARY);
}
/** Asks about one call and waits for the answer. */
async function decide(client, call, timeoutMs) {
    const asked = await client.ask({
        action: call.toolName.slice(0, MAX_ACTION),
        details: { input: shown(call.input), tool_call_id: call.toolCallId },
        summary: summaryOf(call),
    });
    const decision = await client.waitForDecision(asked, {
        timeoutMs,
    });
    if (!decision.allowed) {
        return denied(`Not approved: the request is ${describe(decision)}.`);
    }
    if (decision.changed) {
        await client
            .reportOutcome(decision.id, "failed", NOT_AS_ASKED)
            .catch(() => undefined);
        return denied("Approved only with changes, so it was not run. Ask again with the changed values.");
    }
    return { type: "approved" };
}
/**
 * A `toolApproval` function for `generateText`, `streamText` or
 * `ToolLoopAgent`. A name in `tools` that matches none of the model's tools
 * denies every call, so a typo never lets a tool run unasked.
 */
export function variantgateToolApproval(options) {
    const gated = new Set(options.tools);
    const agent = options.agent ?? "ai-sdk";
    const timeoutMs = (options.timeoutSeconds ?? DEFAULT_TIMEOUT_SECONDS) * MS_PER_SECOND;
    let { client } = options;
    return async ({ toolCall, tools }) => {
        const unknown = tools
            ? options.tools.filter((name) => !Object.hasOwn(tools, name))
            : [];
        if (unknown.length > 0) {
            return denied(`VariantGate: no tool is called ${unknown.join(", ")}. Fix the tools list; until then every call is refused.`);
        }
        if (!gated.has(toolCall.toolName)) {
            return;
        }
        try {
            client ??= defaultClient(agent);
            return await decide(client, toolCall, timeoutMs);
        }
        catch (error) {
            return denied(`Not run: could not ask for approval (${errorMessage(error)}).`);
        }
    };
}
