/**
 * Adding the approval hook to Qwen Code: one `PreToolUse` group in
 * `~/.qwen/settings.json` (`$QWEN_HOME/settings.json`) for every tool but
 * the ones that only look. Qwen Code lets a call run when a hook has not
 * answered after 60 seconds, whatever the hook's `timeout` says, so the hook
 * answers inside 60 seconds.
 */
import type { System } from "./command.js";
import { type Added, type HookSpec } from "./setup-json.js";
/** The settings with the hook added, unless they run the hook already. */
export declare function addQwenHook(text: string | undefined, spec: HookSpec): Added;
/** The group to add, inside the settings it goes in. */
export declare function qwenEntry(spec: HookSpec): string;
/**
 * `settings.json` in Qwen Code's folder: `$QWEN_HOME` (a leading `~` is the
 * home folder), else `~/.qwen`. Qwen Code reads a relative `$QWEN_HOME`
 * from the folder it starts in; setup reads it from the folder setup runs
 * in, so run it from there.
 */
export declare function qwenPath({ env, home }: System): string;
