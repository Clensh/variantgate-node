/**
 * Adding the approval hook to Cline: a hook file of its own,
 * `~/.cline/hooks/PreToolUse` (`$CLINE_DIR/hooks` when that is set). Cline
 * runs it with bash before every tool call, and lets the call run when a
 * hook takes longer than 120 seconds or fails, so the file sets a wait that
 * ends well inside that.
 */
import type { System } from "./command.js";
import type { Added, HookSpec } from "./setup-json.js";
/** The hook file, unless one is there already. */
export declare function addClineHook(text: string | undefined, spec: HookSpec): Added;
export declare function clineEntry(spec: HookSpec): string;
export declare function clinePath(system: System): string;
/** A warning about a second VariantGate hook Cline also runs. */
export declare function clineWarning(system: System): Promise<string | undefined>;
