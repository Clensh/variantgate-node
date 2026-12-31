/**
 * What differs for Cursor's `beforeShellExecution` and `beforeMCPExecution`
 * hooks.
 *
 * Cursor sends the command (or the MCP tool and its server) rather than a
 * tool call, and reads a flat `{ permission, user_message, agent_message }`.
 * It gives a hook 60 seconds unless the hook's `timeout` says otherwise, and
 * a hook that crashes or times out lets the call run unless the hook has
 * `failClosed: true`. Its CLI ignores a hook's "ask" when run with `--force`,
 * and for MCP tools reads only "deny", so this hook never asks: every answer
 * is an explicit allow or deny.
 */
/**
 * How long the Cursor hook waits for a person by default: well inside
 * Cursor's default hook timeout of 60 seconds. `VARIANTGATE_CURSOR_HOOK_WAIT`
 * changes it; `variantgate setup cursor` writes a longer timeout and wait.
 */
export declare const CURSOR_HOOK_WAIT_SECONDS = 40;
/** What Cursor sends its hook on stdin. */
export interface CursorCall {
    command?: unknown;
    cwd?: unknown;
    hook_event_name?: unknown;
    mcp_server_name?: unknown;
    mcp_server_url?: unknown;
    tool_input?: unknown;
    tool_name?: unknown;
    url?: unknown;
}
/** The request a Cursor call stands for, before it is cut to size. */
export interface CursorRequest {
    action: string;
    details: Record<string, unknown>;
    summary: string;
}
/**
 * The request for a shell command or MCP call, or `undefined` for another
 * event (such as preToolUse), which is read as an ordinary tool call. Only
 * the command, its folder and the tool's arguments are sent, never the rest
 * of what Cursor passes (such as the user's email).
 */
export declare function describeCursorCall(call: CursorCall): CursorRequest | undefined;
/**
 * Whether the hook can tell what this call is: a shell command, an MCP call,
 * or another event's named tool.
 */
export declare function readsAs(call: CursorCall): boolean;
/**
 * Whether this is a call to the VariantGate MCP server this hook asks
 * through: asking about asking would never end. Cursor's own record of the
 * server's address is compared, never a name the model or a config chose.
 */
export declare function asksThroughUs(call: CursorCall, apiUrl: string): boolean;
/** The JSON Cursor reads from a permission hook. */
export declare function cursorAnswer(permission: "allow" | "deny", reason: string): {
    permission: "allow";
    user_message: string;
    agent_message?: undefined;
} | {
    agent_message: string;
    permission: "deny";
    user_message: string;
};
