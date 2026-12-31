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
/** The part of an AI SDK tool call this function reads. */
export interface AiSdkToolCall {
    input: unknown;
    toolCallId: string;
    toolName: string;
}
/** What the AI SDK passes to a `toolApproval` function. */
export interface AiSdkApprovalArgs {
    toolCall: AiSdkToolCall;
    /** All tools available to the model. */
    tools?: Record<string, unknown>;
}
/** An AI SDK approval status; `undefined` lets the tool run as usual. */
export type AiSdkApproval = {
    type: "approved";
} | {
    reason: string;
    type: "denied";
} | undefined;
export interface VariantGateToolApprovalOptions {
    /** The agent's name in the inbox. Defaults to `ai-sdk`. */
    agent?: string;
    /** A client of your own. By default one is made from VARIANTGATE_KEY. */
    client?: ApprovalClient;
    /**
     * How long to wait for an answer. Then the request is withdrawn and the
     * call denied. Keep it inside your function's time limit. Default 600.
     */
    timeoutSeconds?: number;
    /** The tools whose calls wait for a person. */
    tools: string[];
}
/**
 * A `toolApproval` function for `generateText`, `streamText` or
 * `ToolLoopAgent`. A name in `tools` that matches none of the model's tools
 * denies every call, so a typo never lets a tool run unasked.
 */
export declare function variantgateToolApproval(options: VariantGateToolApprovalOptions): (args: AiSdkApprovalArgs) => Promise<AiSdkApproval>;
