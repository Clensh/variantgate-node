/**
 * What the hook that `variantgate setup` writes runs: the installed
 * `variantgate`, by its absolute path so the agent's own PATH does not
 * matter, when the shell would run this package's; else the same pinned
 * version through npx, which needs nothing installed.
 */
import type { Io } from "./cli.js";
import type { HookSpec } from "./setup-json.js";
import type { Tool } from "./setup-targets.js";
/** The hook timeout Claude Code and Codex get unless the wait needs longer. */
export declare const HOOK_TIMEOUT_SECONDS = 180;
/**
 * The `variantgate` the shell would run, by its absolute path, when it is
 * the very file running now (so the hook is this version, which reads the
 * saved key) and sits in a lasting folder; otherwise `undefined`. On
 * Windows the running file is never the `.cmd` shim, so it is npx there.
 */
export declare function installed(io: Io): Promise<string | undefined>;
/** The hook to add for `tool`. */
export declare function hookSpec(io: Io, tool: Tool): Promise<HookSpec>;
