/**
 * What differs for OpenCode, which has no hook commands: its plugins run
 * inside it. `variantgate setup opencode` writes a small plugin
 * (`setup-opencode.ts`) whose `tool.execute.before` runs
 * `variantgate hook opencode` for every tool call, sends it
 * `{ opencode: { tool, args, directory, mcpServers } }` on stdin and reads
 * `{ decision, reason }` back. A plugin that throws there blocks the call,
 * and the model gets the error as the tool's result; the plugin throws on
 * anything but an allow, so a hook that cannot start, fails or prints
 * something else blocks the call too. OpenCode puts no time limit on a
 * plugin, so the hook can wait longer than for the other agents.
 *
 * OpenCode names an MCP tool `<server>_<tool>`, with characters other than
 * letters, digits, `_` and `-` made `_`, so the name alone cannot say where
 * the server ends. The plugin sends the names of the MCP servers OpenCode is
 * configured with. A name only one server's name fits is split there; when
 * several fit (`aws` and `aws_admin` for `aws_admin_list`), the whole name
 * is the action, `mcp.aws_admin_list`, so no rule for one server's tools can
 * match the other's. A name no server matches is a tool of OpenCode's own or a plugin's:
 * `tool.<name>`. When the plugin could not read the config, it sends `null`,
 * and a tool that is not one of OpenCode's own is blocked rather than asked
 * about under a name a rule might mistake.
 */
import type { ApprovalRequest } from "./types.js";
/**
 * How long the OpenCode hook waits for a person by default. OpenCode waits
 * for a plugin as long as it takes, so this is only how long a call may sit
 * in the inbox. `VARIANTGATE_OPENCODE_HOOK_WAIT` changes it, in the plugin
 * and the hook alike.
 */
export declare const OPENCODE_HOOK_WAIT_SECONDS = 300;
/**
 * The longest wait the plugin and the hook keep to, whatever the variable
 * says: a day, well inside the request's longest life and the longest timer
 * Node keeps.
 */
export declare const OPENCODE_MAX_WAIT_SECONDS = 86400;
/**
 * OpenCode's tools that only look, plan or talk to the person: the plugin
 * lets them go ahead without asking. `task` starts a subagent, whose own
 * tool calls each pass through the plugin. `skill` asks, since a skill may
 * bring more than instructions. Every other tool, including any
 * added later, every plugin tool and every MCP tool, waits for a yes.
 */
export declare const OPENCODE_LOOK_ONLY: readonly ["read", "glob", "grep", "list", "lsp", "todoread", "todowrite", "question", "task", "invalid"];
/** What the plugin sends the hook on stdin, under `opencode`. */
export interface OpencodeCall {
    opencode?: unknown;
}
interface Read {
    args: Record<string, unknown>;
    directory?: string;
    /** The configured MCP servers, or `null` if the plugin could not read them. */
    servers: string[] | null;
    tool: string;
}
/** The call as the plugin sent it, or `undefined` if it cannot be read. */
export declare function opencodeCall(call: OpencodeCall): Read | undefined;
/**
 * A server's name as OpenCode puts it in front of its tools' names. OpenCode
 * replaces each UTF-16 unit, so a character such as an emoji becomes two.
 */
export declare function sanitized(name: string): string;
/**
 * The configured server a tool's name belongs to and the tool's own name,
 * `"several"` when more than one server's name fits (`aws` and `aws_admin`
 * both fit `aws_admin_list`), or `undefined` when none does.
 */
export declare function serverOf(tool: string, servers: string[]): [string, string] | "several" | undefined;
/** The action and summary for one of OpenCode's tools. */
export declare function describeOpencodeTool(tool: string, args: Record<string, unknown>, servers: string[] | null): [string, string];
/** The approval request for an OpenCode tool call, with its folder. */
export declare function opencodeRequest(call: OpencodeCall, bound: (details: Record<string, unknown>) => Record<string, unknown>): ApprovalRequest;
/**
 * The answer for a call settled without asking: an allow for the tools that
 * only look, a deny for a call the hook cannot read, else `undefined`.
 */
export declare function opencodeBeforeAsking(call: OpencodeCall, lookOnly?: ReadonlySet<string>, name?: string): ["allow" | "deny", string] | undefined;
/** What the plugin reads back: anything but an allow blocks the call. */
export declare function opencodeAnswer(permission: "allow" | "deny", reason: string): {
    decision: string;
    reason?: undefined;
} | {
    decision: string;
    reason: string;
};
export {};
