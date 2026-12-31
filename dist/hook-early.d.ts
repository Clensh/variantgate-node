/**
 * Tool calls each hook answers without asking anyone: calls to the approvals
 * service itself, calls it cannot read, tools that only look, and Claude
 * Code's own questions for the person at the terminal.
 */
import { type Where } from "./claude-self-edit.js";
import { type Permission } from "./hook-answer.js";
import type { HookClient, ToolCall } from "./hook-request.js";
type Verdict = [Permission, string];
/**
 * The answer for a call settled without asking, before the key is needed:
 * a verdict to print, `null` to print nothing, or `undefined` to ask.
 */
export declare function answeredBeforeAsking(call: ToolCall, kind: HookClient, apiUrl: string, where?: Where): Verdict | null | undefined;
export {};
