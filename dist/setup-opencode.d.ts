/**
 * Adding the approval hook to OpenCode: a plugin file of its own,
 * `~/.config/opencode/plugins/variantgate.js` (under `$XDG_CONFIG_HOME` when
 * that is set). OpenCode loads every `.js` file there when it starts. Before
 * each tool call the plugin runs `variantgate hook opencode` and throws,
 * which blocks the call, on anything but a yes (see `hook-opencode.ts`).
 *
 * OpenCode skips a plugin that fails to load and runs every call without
 * it, so the file is plain JavaScript with nothing to install, and nothing
 * in it runs until a call is made.
 */
import type { System } from "./command.js";
import type { Added, HookSpec } from "./setup-json.js";
/** What differs between OpenCode and Kilo, which is built from it. */
export interface Flavor {
    /** Whether the plugin sends the call itself, in Claude Code's shape. */
    bare?: boolean;
    /** The plugin's file name in `plugins/`. */
    file?: string;
    /** The folder under `$XDG_CONFIG_HOME` (or `~/.config`) it reads. */
    folder: string;
    /** Whether a plugin with a tail of its own still freezes approved calls. */
    freeze?: boolean;
    lookOnly: readonly string[];
    /** What people call it. */
    name: string;
    /** The key the plugin sends the call under, `opencode` unless set. */
    payload?: string;
    /** What follows the shared part: the plugin's own export. */
    tail?: () => string;
    /** The name `variantgate setup` and `variantgate hook` take. */
    tool: "opencode" | "kilo" | "amp" | "pi";
    /** The wait when the variable is unset, in seconds. */
    wait?: number;
    /** The variable the plugin and the hook read the wait from. */
    waitVariable: string;
}
export declare const OPENCODE: Flavor;
/**
 * The plugin file, unless this one is there already. A plugin of an older
 * version, or one setup wrote and nobody changed since, is replaced, since
 * the file holds the plugin's logic and its command; an edited one of this
 * version is left alone.
 */
export declare function addPlugin(text: string | undefined, spec: HookSpec, flavor?: Flavor): Added;
export declare function pluginEntry(spec: HookSpec, flavor?: Flavor): string;
export declare function pluginPath(system: System, flavor?: Flavor): string;
/** A warning about a second VariantGate plugin it also loads. */
export declare function pluginWarning(system: System, flavor?: Flavor): Promise<string | undefined>;
