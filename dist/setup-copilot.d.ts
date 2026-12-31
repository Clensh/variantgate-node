/**
 * Adding the approval hook to GitHub Copilot CLI: its own file,
 * `~/.copilot/hooks/variantgate.json`, with one `preToolUse` entry for
 * every tool but the ones that only look. Copilot lets a call run when a
 * hook runs out of time, so the entry gives the hook 150 seconds and the
 * hook answers inside its wait.
 */
import type { System } from "./command.js";
import { type Added, type HookSpec } from "./setup-json.js";
/** The hooks file with the hook added, unless it runs the hook already. */
export declare function addCopilotHook(text: string | undefined, spec: HookSpec): Added;
/** The whole file to write when there is none, or to copy the entry from. */
export declare function copilotEntry(spec: HookSpec): string;
/** `~/.copilot/hooks/variantgate.json`: hooks for every folder. */
export declare function copilotPath(system: System): string;
/** A warning about Copilot's own settings.json, if it needs one. */
export declare function copilotWarning(system: System): Promise<string | undefined>;
