/**
 * What differs for Amp, which runs every tool without asking unless a plugin
 * says otherwise. `variantgate setup amp` writes a plugin (`setup-amp.ts`)
 * whose `tool.call` handler runs `variantgate hook amp` for every tool that
 * does more than look, sends it
 * `{ amp: { tool, input, thread, shell, files } }` on stdin and reads
 * `{ decision, reason }` back. The plugin returns `allow` only for a yes and
 * `reject-and-continue` with the reason for anything else, so the model is
 * told why and goes on with other work.
 *
 * Amp's plugin API (`@ampcode/plugin`) fires `tool.call` for tools that run
 * on the machine: its shell, file and web tools, MCP servers configured on
 * that machine and plugin tools, also when a subagent calls them. It does
 * not fire for tools that run on Amp's servers or for MCP servers connected
 * in Amp's web settings, which this hook therefore never sees.
 *
 * `shell` and `files` are what Amp's own helpers
 * (`shellCommandFromToolCall`, `filesModifiedByToolCall`) read from the call,
 * so the person sees the command and the files Amp itself would name.
 */
import type { ApprovalRequest } from "./types.js";
/**
 * How long the Amp hook waits for a person by default. Amp documents no
 * time limit on a plugin's answer; `VARIANTGATE_AMP_HOOK_WAIT` changes it,
 * in the plugin and the hook alike.
 */
export declare const AMP_HOOK_WAIT_SECONDS = 120;
/**
 * Amp's tools that only look: the plugin lets them go ahead without asking.
 * Generic names another plugin or a local MCP server could also give a tool
 * of its own (`search_documents`, `update_todo`) are left out, so they ask.
 * Every other tool, including any added later, every plugin tool and every
 * MCP tool, waits for a yes.
 */
export declare const AMP_LOOK_ONLY: readonly ["Read", "Grep", "glob", "Glob", "get_diagnostics", "shell_command_status", "read_thread", "find_thread", "ask_context_window", "search_amp_documentation"];
/** What the plugin sends the hook on stdin, under `amp`. */
export interface AmpCall {
    amp?: unknown;
}
interface Read {
    files: string[];
    input: Record<string, unknown>;
    shell?: {
        command: string;
        dir?: string;
    };
    thread?: string;
    tool: string;
}
/** The call as the plugin sent it, or `undefined` if it cannot be read. */
export declare function ampCall(call: AmpCall): Read | undefined;
/** The action and summary for one of Amp's tools. */
export declare function describeAmpTool(read: Read): [string, string];
/**
 * The approval request for an Amp tool call. A shell call's folder and the
 * files Amp says a call changes come first, under names no argument has.
 */
export declare function ampRequest(call: AmpCall, bound: (details: Record<string, unknown>) => Record<string, unknown>): ApprovalRequest;
/** The thread a call belongs to, which becomes its run. */
export declare function ampThread(call: AmpCall): string | undefined;
/**
 * The answer for a call settled without asking: an allow for the tools that
 * only look, a deny for a call the hook cannot read, else `undefined`.
 */
export declare function ampBeforeAsking(call: AmpCall): ["allow" | "deny", string] | undefined;
export {};
