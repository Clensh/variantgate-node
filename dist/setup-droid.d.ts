/**
 * Adding the approval hook to Factory Droid: one `PreToolUse` group in
 * `~/.factory/settings.json` for every tool but the ones that only look.
 * Droid lets a call run when a hook runs out of time (about a minute unless
 * its `timeout` says more), so the group gets 150 seconds and the hook
 * answers inside them.
 */
import type { System } from "./command.js";
import { type Added, type HookSpec } from "./setup-json.js";
/** The settings with the hook added, unless they run the hook already. */
export declare function addDroidHook(text: string | undefined, spec: HookSpec): Added;
/** The group to add, inside the settings it goes in. */
export declare function droidEntry(spec: HookSpec): string;
/** `~/.factory/settings.json`, where Droid keeps its hooks. */
export declare function droidPath({ home }: System): string;
