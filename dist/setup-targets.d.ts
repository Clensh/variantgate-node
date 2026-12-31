/**
 * Where each coding agent keeps its hooks, and how `variantgate setup` adds
 * the approval hook there: the same settings the guides on the website show.
 */
import type { System } from "./command.js";
import { type Added, type HookSpec } from "./setup-json.js";
/** The coding agents `variantgate setup` and `variantgate hook` know. */
export declare const TOOLS: readonly ["claude-code", "codex", "gemini", "cursor", "copilot", "cline", "opencode", "qwen-code", "kilo", "droid", "amp", "crush", "pi"];
export type Tool = (typeof TOOLS)[number];
export interface Target {
    /** The file's text with the hook added. */
    add: (text: string | undefined, spec: HookSpec) => Added;
    /** The hook group added, as the file's own syntax. */
    entry: (spec: HookSpec) => string;
    /**
     * Whether the client blocks the call when the hook cannot start or answer
     * in time, rather than letting it run.
     */
    failsClosed?: boolean;
    /** What people call it. */
    name: string;
    /** What the person does next for the hook to run. */
    next: string;
    /** Whether the whole file is the hook, so undoing it deletes the file. */
    ownFile?: boolean;
    path: (system: System) => string;
    /** A warning about another hook the client also runs, if there is one. */
    warning?: (system: System) => Promise<string | undefined>;
}
export declare const TARGETS: Record<Tool, Target>;
export declare function isTool(value: string | undefined): value is Tool;
