/**
 * What differs for Pi (earendil-works/pi), which runs every tool call
 * without asking anyone: its docs say it "does not ask for approval before
 * every tool call". `variantgate setup pi` writes an extension
 * (`setup-pi.ts`) whose `tool_call` handler runs `variantgate hook pi` for
 * every tool that does more than look. It sends the call in Claude Code's
 * shape (`tool_name`, `tool_input`, `cwd`, `session_id`) and reads
 * `{ decision, reason }` back, like the OpenCode plugin.
 *
 * Checked with Pi 1.10.0 (`pi -p` against a scripted model): a handler's
 * `{ block: true, reason }` stops the call and the model gets the reason;
 * a handler that throws blocks the call too. Pi gives a handler no time
 * limit. Calls a tool makes through `ctx.executeTool`, such as codemode's,
 * pass through the same handler.
 */
import type { ToolCall } from "./hook-request.js";
/**
 * How long the Pi hook waits for a person by default. Pi gives an
 * extension's handler no time limit; `VARIANTGATE_PI_HOOK_WAIT` changes it,
 * in the extension and the hook alike.
 */
export declare const PI_HOOK_WAIT_SECONDS = 120;
/**
 * Pi's tools that only read, search, list or load other tools' names: the
 * extension lets them go ahead without asking. Every other tool, including
 * any added later, codemode, every extension tool and every MCP tool, waits
 * for a yes.
 */
export declare const PI_LOOK_ONLY: readonly ["read", "grep", "find", "ls", "tool_search"];
/**
 * The action and summary for one of Pi's tools. The action names are the
 * ones the Claude Code hook uses, so one set of rules covers both.
 */
export declare function describePiTool(name: string, text: (field: string) => string): [string, string];
/**
 * Pi's answer before anyone is asked: a block for a call that names no
 * tool, an allow for a tool that only looks, `undefined` to ask.
 */
export declare function piBeforeAsking(call: ToolCall): ["allow" | "deny", string] | undefined;
