/**
 * What differs for Gemini CLI's `BeforeTool` hook.
 *
 * Gemini CLI runs the tool when a hook times out or exits with an error, and
 * a hook's "ask" waits for a terminal that a headless run does not have. So
 * this hook always prints an explicit allow or deny, and gives up in time to
 * print it before Gemini CLI's own hook timeout (60 seconds unless the hook's
 * `timeout` says otherwise).
 */
/**
 * How long the Gemini CLI hook waits for a person by default: well inside
 * Gemini CLI's default hook timeout of 60 seconds, with room for the last
 * check to come back. `VARIANTGATE_GEMINI_HOOK_WAIT` changes it.
 */
export declare const GEMINI_HOOK_WAIT_SECONDS = 40;
/** What Gemini CLI says about a tool that comes from an MCP server. */
export interface McpContext {
    server_name?: string;
    tool_name?: string;
}
/** The JSON Gemini CLI reads from a `BeforeTool` hook. */
export declare function geminiAnswer(permission: "allow" | "deny", reason: string): {
    decision: "allow";
    systemMessage: string;
    reason?: undefined;
} | {
    systemMessage?: undefined;
    decision: "deny";
    reason: string;
};
/**
 * The action and summary for one of Gemini CLI's tools. The action names are
 * the ones the Claude Code hook uses, so one set of rules covers both.
 */
export declare function describeGeminiTool(name: string, text: (field: string) => string, mcp: McpContext | undefined): [string, string];
