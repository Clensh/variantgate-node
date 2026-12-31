/**
 * Adding the approval hook to Pi: an extension file of its own,
 * `~/.pi/agent/extensions/variantgate.js` (under `$PI_CODING_AGENT_DIR` when
 * that is set), which Pi loads with its other global extensions. Its
 * `tool_call` handler runs `variantgate hook pi` for every tool that does
 * more than look and lets the call run only on a yes; anything else, a hook
 * that cannot start or answer included, blocks the call with the reason
 * (see `hook-pi.ts`). It shares how it starts and reads the hook with the
 * OpenCode plugin (`setup-opencode.ts`); only its export differs.
 */
import type { System } from "./command.js";
import type { Added, HookSpec } from "./setup-json.js";
import { type Flavor } from "./setup-opencode.js";
import type { Target } from "./setup-targets.js";
export declare const PI: Flavor;
export declare function addPiExtension(text: string | undefined, spec: HookSpec): Added;
export declare function piEntry(spec: HookSpec): string;
/** Pi's own folder: `$PI_CODING_AGENT_DIR`, else `~/.pi/agent`. */
export declare function piPath({ env, home }: System): string;
export declare const PI_TARGET: Target;
/** The repository Pi installs the extension package from. */
export declare const PI_PACKAGE = "git:github.com/Clensh/variantgate-pi";
/**
 * The extension in the public package (`integrations/pi`): the one setup
 * writes, but it runs the `variantgate` runner bundled beside it with
 * Node.js, so installing the package downloads nothing when a call is made.
 */
export declare function piPackageEntry(): string;
