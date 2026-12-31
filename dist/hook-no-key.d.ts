/**
 * The key a hook uses, or, when this computer has none, a reason that says
 * how to add one with a command that works here. A hook from a plugin or
 * `setup` runs through npx, where `variantgate` is not on the PATH, so the
 * reason names the npx form, and a sign-up link counted per agent.
 */
import type { Io } from "./cli.js";
import { type KeyLookup } from "./credentials.js";
/** The key for a `kind` hook; a saved key that cannot be read counts as none. */
export declare function hookKey(io: Io, kind: string): Promise<KeyLookup>;
