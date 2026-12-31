/**
 * Adding the approval hook to Codex's config.toml without a TOML parser: the
 * hook is a new `[[hooks.PreToolUse]]` entry appended at the end, which TOML
 * allows after any other table. A file that already defines its hooks some
 * other way, such as inline, is refused rather than guessed at.
 */
import type { Added, HookSpec } from "./setup-json.js";
/** The hook entry for `command`, as Codex reads it. */
export declare function tomlEntry({ command, timeout }: HookSpec): string;
/** The config with the hook appended, unless one is there or it would clash. */
export declare function addTomlHook(text: string | undefined, spec: HookSpec): Added;
