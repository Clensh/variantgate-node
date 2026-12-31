/**
 * Adding the approval hook to Amp: a plugin file of its own,
 * `~/.config/amp/plugins/variantgate.ts` (under `$XDG_CONFIG_HOME` when that
 * is set), which Amp loads with its other system plugins. Its `tool.call`
 * handler runs `variantgate hook amp` for every tool that does more than
 * look and returns `allow` only for a yes; anything else, a hook that cannot
 * start or answer included, is `reject-and-continue` with the reason (see
 * `hook-amp.ts`). It shares how it starts and reads the hook with the
 * OpenCode plugin (`setup-opencode.ts`); only its export differs.
 */
import type { System } from "./command.js";
import type { Added, HookSpec } from "./setup-json.js";
import { type Flavor } from "./setup-opencode.js";
export declare const AMP: Flavor;
export declare function addAmpPlugin(text: string | undefined, spec: HookSpec): Added;
export declare function ampEntry(spec: HookSpec): string;
export declare function ampPath(system: System): string;
