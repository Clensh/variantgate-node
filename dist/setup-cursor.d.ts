/**
 * Adding the approval hook to Cursor's `~/.cursor/hooks.json`: one entry
 * before every shell command and one before every MCP tool call, each with
 * `failClosed`, so a hook that cannot start or answer in time blocks the
 * call instead of letting it run, as Cursor would by default.
 */
import type { System } from "./command.js";
import { type Added, type HookSpec } from "./setup-json.js";
/** The hooks file with the hook added to each event that lacks it. */
export declare function addCursorHook(text: string | undefined, spec: HookSpec): Added;
/** The whole file to write when there is none, or to copy entries from. */
export declare function cursorEntry(spec: HookSpec): string;
/** `~/.cursor/hooks.json`: the hooks for every project on this computer. */
export declare function cursorPath({ home }: System): string;
/**
 * Cursor runs Claude Code's hooks too (Third-Party Imports, on by default),
 * so with the VariantGate hook in both every shell command is asked twice.
 */
export declare const CLAUDE_ALSO_ASKS = "Your Claude Code settings run the VariantGate hook too, and Cursor runs Claude Code's hooks as well, so each shell command and MCP call would be asked about twice. In Cursor, turn off Settings > Agents > Third-Party Imports, or remove that hook if you no longer use Claude Code.";
/** The reverse: Cursor's hooks run VariantGate while Claude Code's do too. */
export declare const CURSOR_ALSO_ASKS = "Cursor's hooks.json runs the VariantGate hook too, and Cursor runs Claude Code's hooks as well, so in Cursor each shell command would be asked about twice. In Cursor, turn off Settings > Agents > Third-Party Imports.";
/** Whether Cursor's hooks file runs the VariantGate hook for any event. */
export declare function cursorRunsHook(text: string | undefined): boolean;
