/**
 * Claude Code's file tools can rewrite Claude Code's own settings. Under
 * `--dangerously-skip-permissions` one Write that drops the hooks, or sets
 * `disableAllHooks`, switched a PreToolUse hook off within about 1.5 s of the
 * same session (Claude Code 2.1.341), and `enabledPlugins` turned a plugin's
 * hook off from the next session. So the plugin also runs the hook before
 * Write and Edit, and the hook asks a person only when the file is one that
 * can change Claude Code's hooks or permissions. Every other edit is left to
 * Claude Code's own permission rules.
 *
 * This only ever adds a question; it never lets a call through.
 */
/** Tools that write a file the call names in `file_path`. */
export declare const EDIT_TOOLS: Set<string>;
/** The hook's environment and the user's home folder. */
export interface Where {
    env: Record<string, string | undefined>;
    home: string;
}
/** The folder Claude Code keeps its user settings and plugins in. */
export declare function configDir(where: Where): string;
/** True when a Write or Edit changes a file Claude Code reads its hooks from. */
export declare function editsClaudeSettings(toolName: string | undefined, input: Record<string, unknown> | undefined, cwd: string | undefined, where: Where): boolean;
/** The parts of a Claude Code hook call the edit check reads. */
interface EditCall {
    cwd?: string;
    hook_event_name?: string;
    tool_input?: Record<string, unknown>;
    tool_name?: string;
}
/**
 * For a Write or Edit before it runs: "ask" when it changes Claude Code's
 * own settings, "skip" for any other file. `undefined` for every other call,
 * and when the hook's environment is not known.
 */
export declare function editCheck(call: EditCall, where: Where | undefined): "ask" | "skip" | undefined;
export {};
