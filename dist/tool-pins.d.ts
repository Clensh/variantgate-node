/**
 * What the API answers about the MCP tools the approval proxy reports, and
 * how a report is split to fit its limits.
 */
/** Where one reported tool stands. */
export interface ToolPin {
    /** `new` (never approved) or `changed`, while not approved. */
    change?: "changed" | "new";
    name: string;
    /** The review request to watch while the tool waits. */
    request_id?: string;
    /** Only `approved` tools may be shown to the agent. */
    state: "approved" | "denied" | "waiting";
}
/** The API's answer to one report. */
export interface ToolPins {
    /** The review request this report made, if any tool was new or changed. */
    review: string | null;
    tools: ToolPin[];
}
/** The most tools the API takes in one report. */
export declare const MAX_REPORT_TOOLS = 300;
/** The API refuses a definition over 32 KiB; a little is kept spare. */
export declare const MAX_DEFINITION_BYTES: number;
/** Under the API's 960 KiB for one report. */
export declare const MAX_REPORT_BYTES: number;
/** A tool definition as `tools/list` gives it, with a name to go by. */
export interface NamedTool {
    name: string;
    [field: string]: unknown;
}
/** Whether `value` is a tool with a usable name. */
export declare function isNamedTool(value: unknown): value is NamedTool;
/**
 * The tools the API can be asked about, split into reports that fit its
 * limits, and the names it cannot be asked about: too large, unnamed or
 * listed twice. Those stay hidden.
 */
export declare function batches(tools: readonly unknown[]): {
    batches: NamedTool[][];
    refused: string[];
};
