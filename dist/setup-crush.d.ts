/**
 * Adding the approval hook to Crush: a plugin file of its own,
 * `~/.config/crush/plugins/variantgate.sh` (under `$CRUSH_GLOBAL_CONFIG` or
 * `$XDG_CONFIG_HOME/crush` when one is set), which Crush runs on start like
 * a `crushrc`. Its one `hook add PreToolUse` line runs `variantgate hook
 * crush` for every tool but the ones that only look.
 *
 * Crush lets a call run when a hook cannot start, exits with an unexpected
 * code or outlives its timeout (checked with Crush 1.0.0). So the command
 * blocks the call itself (exit 2) when Node.js is missing, the hook gets 150
 * seconds and answers inside them (`hook-crush.ts`).
 */
import type { System } from "./command.js";
import type { Added, HookSpec } from "./setup-json.js";
import type { Target } from "./setup-targets.js";
/** Seconds Crush gives the hook: its wait, start-up through npx and withdrawal. */
export declare const CRUSH_TIMEOUT_SECONDS = 150;
/**
 * The shell command Crush runs: tools that only look end here, before
 * Node.js starts; without Node.js the call is blocked, never let through.
 */
export declare function crushCommand(command: string): string;
/** The plugin file, unless one of ours is there already. */
export declare function addCrushPlugin(text: string | undefined, spec: HookSpec): Added;
export declare function crushEntry(spec: HookSpec): string;
export declare function crushPath(system: System): string;
export declare const CRUSH_TARGET: Target;
