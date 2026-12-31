/**
 * What differs for Cline's `PreToolUse` hook (Cline CLI 3).
 *
 * Cline runs every file named `PreToolUse` (with no extension, or one of a
 * fixed list such as `.sh` or `.py`) in its hook folders, `~/.cline/hooks`
 * among them, before every tool call: there is no matcher, so the hook
 * itself lets the tools that only look go ahead. It sends `{ tool_call:
 * { name, input }, preToolUse: { toolName, parameters }, workspaceRoots }`
 * and reads `{ cancel, errorMessage }` from the hook's whole output, which
 * must be one JSON value (Cline 3.0.76: a line printed before it makes the
 * output unreadable, and the call runs), so this hook prints nothing else.
 * `cancel: true` stops the whole task, not only the call; Cline has no way
 * for a hook to skip one call. Cline never reads the exit code. A hook that
 * runs out of time (120 seconds), crashes without printing, or prints
 * something that is not JSON is ignored, and the call goes ahead, so this
 * hook prints its answer well inside that time.
 * An MCP tool reaches the hook as `<server>__<tool>`, with characters other
 * than letters, digits, `_` and `-` made `_`. A name with one `__` is split
 * there into `mcp.<server>.<tool>`, the shape the other hooks send; with
 * more than one, the server cannot be told apart from the tool, so the
 * whole name is the action.
 */
import type { ApprovalRequest } from "./types.js";
/**
 * How long the Cline hook waits for a person by default: inside Cline's
 * fixed hook timeout of 120 seconds, with room for npx, the grace and the
 * withdrawal. `VARIANTGATE_CLINE_HOOK_WAIT` changes it; the hook file
 * `variantgate setup cline` writes sets it.
 */
export declare const CLINE_HOOK_WAIT_SECONDS = 75;
/**
 * The longest wait the hook keeps to, whatever the variable says: with the
 * grace, the withdrawal and the start through npx after it (up to about 20
 * seconds), it still answers inside Cline's 120 seconds, which a longer wait
 * would outlive, letting the call run.
 */
export declare const CLINE_MAX_WAIT_SECONDS = 90;
/**
 * Cline's tools that only look, or only talk to the person or end the task:
 * the hook lets them go ahead without asking. Every other tool, including
 * any added later and every MCP tool, waits for a yes.
 */
export declare const CLINE_LOOK_ONLY: Set<string>;
/** What Cline sends its `PreToolUse` hook on stdin. */
export interface ClineCall {
    hookName?: unknown;
    preToolUse?: unknown;
    tool_call?: unknown;
    workspaceRoots?: unknown;
}
/** The tool's name and input, or `undefined` if the call cannot be read. */
export declare function clineTool(call: ClineCall): [string, Record<string, unknown>] | undefined;
/** The commands a `run_commands` call runs, as Cline reads its input. */
export declare function clineCommands(input: Record<string, unknown>): string[];
/** The action and summary for one of Cline's tools. */
export declare function describeClineTool(name: string, input: Record<string, unknown>): [string, string];
/** The approval request for a Cline tool call, with its workspace folder. */
export declare function clineRequest(call: ClineCall, bound: (details: Record<string, unknown>) => Record<string, unknown>): ApprovalRequest;
/**
 * The answer for a call settled without asking: an allow for the tools that
 * only look, a deny for a call the hook cannot read, else `undefined`.
 */
export declare function clineBeforeAsking(call: ClineCall): ["allow" | "deny", string] | undefined;
/**
 * The JSON Cline reads from a `PreToolUse` hook. A no stops the task, with
 * the reason Cline keeps as the task's last error.
 */
export declare function clineAnswer(permission: "allow" | "deny", reason: string): {
    cancel: boolean;
    errorMessage?: undefined;
} | {
    cancel: boolean;
    errorMessage: string;
};
