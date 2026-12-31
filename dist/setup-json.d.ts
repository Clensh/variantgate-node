/** Adding the approval hook to a JSON settings file, such as Claude Code's. */
/** The file with the hook added, or why it was left alone. */
export type Added = {
    text: string;
    note?: string;
} | {
    present: true;
    note?: string;
} | {
    refused: string;
};
export type Json = Record<string, unknown>;
/** The hook to add: what it runs, and how long its client lets it run. */
export interface HookSpec {
    command: string;
    /** Whether the command starts through npx, which takes longer. */
    npx: boolean;
    /** Seconds, for Claude Code and Codex. */
    timeout: number;
    /** Whether the hook runs on Windows, whose shells take no `NAME=value` prefix. */
    windows: boolean;
}
export declare function isObject(value: unknown): value is Json;
/** The settings as an object, or why they cannot be read as one. */
export declare function settingsOf(text: string | undefined): Json | string;
/**
 * Whether a hook `matcher` picks calls to `tool`: none, "*" and "" pick all.
 * With `exact`, as Claude Code reads them, names joined by | are compared
 * whole and any other pattern must match the whole name; otherwise, as
 * Codex and Gemini CLI read them, a pattern may match any part of it.
 */
export declare function picks(matcher: unknown, tool: string, exact?: boolean): boolean;
/** Whether any group under `hooks.<event>` runs `command`, whatever it matches. */
export declare function runsAnywhere(hooks: Json, event: string, command: RegExp): boolean;
/** Whether a group under `hooks.<event>` runs `command` for calls to `tool`. */
export declare function gates(hooks: Json, event: string, tool: string, command: RegExp, exact?: boolean): boolean;
/**
 * Adds `group` under `hooks.<event>` in a JSON settings file, unless
 * `present` finds the hook there already. A file it cannot read safely is
 * refused, never rewritten.
 */
export declare function addJsonHook(text: string | undefined, event: string, group: Json, present: (hooks: Json) => Added | undefined): Added;
