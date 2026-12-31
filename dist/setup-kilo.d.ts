/**
 * Adding the approval hook to Kilo (the Kilo Code CLI): the OpenCode plugin
 * (`setup-opencode.ts`), written to `~/.config/kilo/plugins/variantgate.js`
 * (under `$XDG_CONFIG_HOME` when that is set), running `variantgate hook kilo`.
 * Kilo, like OpenCode, skips a plugin that fails to load and runs every call
 * without it, so the file stays plain JavaScript.
 */
import type { System } from "./command.js";
import type { Added, HookSpec } from "./setup-json.js";
import { type Flavor } from "./setup-opencode.js";
export declare const KILO: Flavor;
export declare function addKiloPlugin(text: string | undefined, spec: HookSpec): Added;
export declare function kiloEntry(spec: HookSpec): string;
export declare function kiloPath(system: System): string;
export declare function kiloWarning(system: System): Promise<string | undefined>;
