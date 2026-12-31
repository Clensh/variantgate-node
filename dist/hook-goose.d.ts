/**
 * What differs for goose's `PreToolUse` hook.
 *
 * goose loads hooks from Open Plugins on disk (`~/.agents/plugins/<name>/`
 * or `goose plugin install <git url>`) and sends `tool_name`, `tool_input`,
 * `working_dir` and `session_id`. Checked with goose 1.63.0 (`goose run`
 * against a scripted model): `{"decision":"block","reason":…}` on stdout
 * blocks the call and tells the model why; exit 0 with nothing printed lets
 * it run, also under `GOOSE_MODE=auto`. A hook that cannot start, times out
 * or prints anything else lets the call run unless the action says
 * `on_failure: "block"`, which the VariantGate plugin always does.
 *
 * goose's matcher is a Rust regular expression, which has no lookahead, so
 * the plugin runs the hook for every tool and the tools that only look are
 * let through here (`hook-early.ts`).
 */
import type { Permission } from "./hook-answer.js";
import type { ToolCall } from "./hook-request.js";
/**
 * How long the goose hook waits for a person by default: inside the 150
 * second `timeout` the plugin's hooks.json gives it, with room to read the
 * call and withdraw an unanswered request.
 */
export declare const GOOSE_HOOK_WAIT_SECONDS = 120;
/**
 * The longest wait, whatever `VARIANTGATE_GOOSE_HOOK_WAIT` says: reading the
 * call (5 s), the grace (5 s) and withdrawing (2 x 3 s) still fit inside the
 * plugin's 150 second timeout.
 */
export declare const GOOSE_MAX_WAIT_SECONDS = 130;
/**
 * goose's tools that only read, list or load instructions. Every other tool,
 * including any added later, a subagent (`delegate`), turning an extension
 * on and every extension tool, waits for a yes.
 */
export declare const GOOSE_LOOK_ONLY: ReadonlySet<string>;
/**
 * Whether the call only looks: one of the tools above, or `read_image` on a
 * local file. An image fetched from the web can carry data out in its
 * address, so that one waits for a yes.
 */
export declare function gooseOnlyLooks(name: string, input: Record<string, unknown>): boolean;
/**
 * The action and summary for one of goose's tools. The action names are the
 * ones the Claude Code hook uses, so one set of rules covers both. An
 * extension's tool arrives as `<extension>__<tool>`.
 */
export declare function describeGooseTool(name: string, text: (field: string) => string): [string, string];
/**
 * What goose reads back: nothing on a yes, so the call runs, and a block
 * with the reason otherwise.
 */
export declare function gooseAnswer(permission: "allow" | "deny", reason: string): {
    decision: string;
    reason: string;
} | null;
/**
 * goose's answer before anyone is asked: a block for a call that names no
 * tool, nothing (a yes) for a tool that only looks, `undefined` to ask.
 */
export declare function gooseBeforeAsking(call: ToolCall): [Permission, string] | null | undefined;
