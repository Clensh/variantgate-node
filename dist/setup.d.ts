/**
 * `variantgate setup claude-code|codex|gemini|cursor|copilot|cline|opencode|qwen-code|kilo|droid|amp|crush|pi`: connect this computer if it
 * is not connected yet, then add the approval hook to that coding agent's
 * own settings, so its shell commands wait for a yes from the inbox.
 *
 * A settings file is changed only when it can be read safely: the old one is
 * kept beside it, the new one is moved into place whole, and a file that is
 * a link or holds something unexpected is left alone with the entry printed
 * for the person to add.
 *
 * Exit codes: 0 the hook is in place, 1 the login was denied, 2 anything else.
 */
import type { Io } from "./cli.js";
import { type LoginOptions } from "./login.js";
import { type Tool } from "./setup-targets.js";
export interface SetupOptions extends LoginOptions {
    /** Print the entry and change nothing. */
    print?: boolean;
}
export declare function setup(io: Io, tool: Tool, options: SetupOptions): Promise<number>;
/** Logs in first when no key is set or saved for this API. */
export declare function connect(io: Io, options: LoginOptions): Promise<number>;
/**
 * Keeps `before` in a file beside `path` and puts `text` in its place, or
 * says why it did not: a link would be replaced by a new file.
 */
export declare function keepAndReplace(io: Io, path: string, before: string | undefined, text: string): Promise<string | undefined>;
