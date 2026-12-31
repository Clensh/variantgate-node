/** The approval request a tool call stands for, for each hook client. */
import { type AmpCall } from "./hook-amp.js";
import { type ClineCall } from "./hook-cline.js";
import { type CopilotCall } from "./hook-copilot.js";
import { type CursorCall } from "./hook-cursor.js";
import { type McpContext } from "./hook-gemini.js";
import { type OpencodeCall } from "./hook-opencode.js";
import { type Tool } from "./setup-targets.js";
import type { ApprovalRequest } from "./types.js";
/** The most tool arguments shown, so the request stays far below the API's size limit. */
export declare const MAX_DETAILS = 20;
/** The clients `variantgate hook` answers: every setup target, and goose, whose plugin is its only setup. */
export declare const HOOK_CLIENTS: readonly HookClient[];
export type HookClient = Tool | "goose";
export declare function isHookClient(value: string | undefined): value is HookClient;
/**
 * What a client sends its hook on stdin: `PreToolUse`, `BeforeTool`,
 * Cursor's own shell and MCP events, Copilot's, Cline's and OpenCode's calls.
 */
export interface ToolCall extends CopilotCall, ClineCall, OpencodeCall, AmpCall {
    /** Cursor's id for the chat the call is in. */
    conversation_id?: unknown;
    /** Set by Cursor, also when it runs Claude Code's hooks. */
    cursor_version?: unknown;
    cwd?: string;
    /** Cursor's id for one reply in that chat. */
    generation_id?: unknown;
    hook_event_name?: string;
    /** Gemini CLI's record of which MCP server and tool this is. */
    mcp_context?: McpContext;
    /** Claude Code's permission mode, such as `bypassPermissions`. */
    permission_mode?: unknown;
    /** Claude Code's, Codex's, Gemini CLI's, Qwen Code's, Droid's, Crush's, goose's and Pi's session. */
    session_id?: unknown;
    /** Copilot CLI's session. */
    sessionId?: unknown;
    /** Cline's task. */
    taskId?: unknown;
    tool_input?: Record<string, unknown>;
    tool_name?: string;
    /** goose's folder for the session. */
    working_dir?: string;
}
/** The approval request a tool call stands for. */
export declare function requestFor(received: ToolCall | CursorCall, kind?: HookClient): ApprovalRequest;
/**
 * The run a tool call belongs to: the session the client named, as
 * `<client>:<id>`, such as `claude-code:3f2a…`. `undefined` when it sent none.
 */
export declare function runOf(call: ToolCall, client: string): string | undefined;
/**
 * Tool arguments, cut to a size a person can read and the API accepts. A
 * file being written can be megabytes; the person sees its start and how
 * much more there is. Every file a cut argument names (a patch's files, a
 * long command's paths), and a one-word path among the arguments left out,
 * is listed in `cut_paths` first, so a change to an agent's own setup late
 * in a long call is still seen.
 */
export declare function boundDetails(details: Record<string, unknown>): Record<string, unknown>;
