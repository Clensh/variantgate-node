/**
 * What differs for Crush's `PreToolUse` hook.
 *
 * Crush (charmbracelet/crush) sends the call Claude Code does (`tool_name`,
 * `tool_input`, `cwd`, `session_id`). Checked with Crush 1.0.0 (`crush run`
 * against a scripted model): `{"decision":"deny","reason":…}` blocks the
 * call and the model gets the reason, also under `--yolo` and `-yy`. A hook
 * that runs out of time, exits with any other code or cannot start lets the
 * call run, so this hook answers well inside the timeout `variantgate setup
 * crush` writes, and the command setup writes blocks the call itself when
 * Node.js is missing. A hook's allow skips Crush's own permission prompt, so
 * on a yes this hook prints nothing and Crush's own permissions still apply.
 *
 * Crush's matcher is a Go regular expression, which has no lookahead, so the
 * setup command lets the tools that only look through in the shell before
 * Node.js starts, and this hook lets them through again (`hook-early.ts`).
 * An MCP tool arrives as `mcp__<server>__<tool>`.
 */
import type { Permission } from "./hook-answer.js";
import type { ToolCall } from "./hook-request.js";
/**
 * How long the Crush hook waits for a person by default: inside the 150
 * second timeout `variantgate setup crush` writes, with room to start
 * through npx, read the call and withdraw an unanswered request.
 */
export declare const CRUSH_HOOK_WAIT_SECONDS = 100;
/**
 * The longest wait, whatever `VARIANTGATE_CRUSH_HOOK_WAIT` says: reading the
 * call (5 s), the grace (5 s), withdrawing (2 x 3 s) and starting through
 * npx still fit inside the 150 second timeout.
 */
export declare const CRUSH_MAX_WAIT_SECONDS = 110;
/**
 * Crush's tools that only read, list or plan. Every other tool, including
 * any added later, a subagent (`agent`, `agentic_fetch`), a search on
 * Sourcegraph, a rename through the language server and every MCP tool,
 * waits for a yes.
 */
export declare const CRUSH_LOOK_ONLY: readonly ["view", "ls", "glob", "grep", "todos", "job_list", "job_output", "crush_info", "crush_logs", "lsp_call_hierarchy", "lsp_definition", "lsp_diagnostics", "lsp_references", "lsp_symbols", "lsp_restart"];
/**
 * The action and summary for one of Crush's tools. The action names are the
 * ones the Claude Code hook uses, so one set of rules covers both.
 */
export declare function describeCrushTool(name: string, text: (field: string) => string): [string, string];
/**
 * What Crush reads back: nothing on a yes, so its own permissions still
 * apply, and a deny with the reason otherwise.
 */
export declare function crushAnswer(permission: "allow" | "deny", reason: string): {
    decision: string;
    reason: string;
} | null;
/**
 * Crush's answer before anyone is asked: a block for a call that names no
 * tool, nothing (a yes) for a tool that only looks, `undefined` to ask.
 */
export declare function crushBeforeAsking(call: ToolCall): [Permission, string] | null | undefined;
