/**
 * What differs for GitHub Copilot CLI's `preToolUse` hook.
 *
 * Copilot sends `{ toolName, toolArgs, cwd }` and reads a flat
 * `{ permissionDecision, permissionDecisionReason }`. It gives a hook 30
 * seconds unless the hook's `timeoutSec` says otherwise. A hook that exits
 * with any code but 0 blocks the call, but one that runs out of time, or
 * prints something that is not JSON, lets the call go ahead. An "ask" shows
 * Copilot's own prompt in a session and is a no in `-p` and autopilot runs,
 * so this hook never asks. A hook's "allow" skips all of Copilot's own
 * permissions, its `--deny-tool` rules included, so the hook never sends
 * one either: an approved call gets no answer and goes through Copilot's
 * permissions as usual. The hook only ever adds a person's no, printed
 * before the timeout.
 *
 * An MCP tool reaches the hook as one name, the server's and the tool's
 * joined by a dash, with characters such as dots made dashes too
 * (`my-shop.eu` and `refund_order` arrive as `my-shop-eu-refund_order`).
 * The server cannot be told apart from the tool, so the whole name is the
 * action: `mcp.my-shop-eu-refund_order`. Copilot's built-in tools have no
 * dash in their names.
 */
/**
 * How long the Copilot CLI hook waits for a person by default: inside
 * Copilot's default hook timeout of 30 seconds, with room for the grace and
 * the withdrawal after it. `VARIANTGATE_COPILOT_HOOK_WAIT` changes it; the
 * entry `variantgate setup copilot` writes sets it in its `env`, beside a
 * longer timeout, so change both there.
 */
export declare const COPILOT_HOOK_WAIT_SECONDS = 10;
/**
 * Copilot's tools that only look, or only manage its own session: the hook
 * `variantgate setup copilot` writes is not run for them. Every other tool,
 * including any added later and every MCP tool, waits for a yes.
 */
export declare const LOOK_ONLY_TOOLS: readonly ["view", "grep", "glob", "rg", "read_bash", "list_bash", "stop_bash", "ask_user", "report_intent", "fetch_copilot_cli_documentation", "skill", "sql", "session_store_sql", "read_agent", "list_agents", "update_todo", "think"];
/** The hook's `matcher`: Copilot compiles it as `^(?:matcher)$`. */
export declare const COPILOT_MATCHER: string;
/** What Copilot sends its `preToolUse` hook on stdin. */
export interface CopilotCall {
    cwd?: unknown;
    toolArgs?: unknown;
    toolName?: unknown;
}
/** The tool's arguments as an object, whatever shape they came in. */
export declare function copilotArgs(input: unknown): Record<string, unknown>;
/** The action and summary for one of Copilot's tools. */
export declare function describeCopilotTool(name: string, args: Record<string, unknown>): [string, string];
/** Whether the hook can tell which tool this is. */
export declare function readsAsCopilot(call: CopilotCall): boolean;
/**
 * The JSON Copilot CLI reads from a `preToolUse` hook, or `null` for an
 * approved call, which is left to Copilot's own permissions.
 */
export declare function copilotAnswer(permission: "allow" | "deny", reason: string): {
    permissionDecision: "deny";
    permissionDecisionReason: string;
} | null;
