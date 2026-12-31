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
import { realpathSync } from "node:fs";
import { basename, dirname, isAbsolute, join, normalize, relative, sep, } from "node:path";
/** Tools that write a file the call names in `file_path`. */
export const EDIT_TOOLS = new Set(["Write", "Edit", "MultiEdit"]);
const SETTINGS_FILE = /^(?:settings|settings\.local)\.json$/u;
const ALWAYS_OWN = /^(?:managed-settings\.json|\.claude\.json)$/u;
const FOLDS_CASE = ["darwin", "win32"].includes(process.platform);
function folded(path) {
    return FOLDS_CASE ? path.toLowerCase() : path;
}
function filled(value) {
    return typeof value === "string" && value.trim() ? value.trim() : undefined;
}
/** The folder Claude Code keeps its user settings and plugins in. */
export function configDir(where) {
    return filled(where.env.CLAUDE_CONFIG_DIR) ?? join(where.home, ".claude");
}
/**
 * The path with every symlink resolved: the deepest folder that exists is
 * resolved and the rest is put back on. Case is folded where the file
 * system ignores it.
 */
function real(path) {
    const tail = [];
    let head = normalize(path);
    while (dirname(head) !== head) {
        try {
            return folded(join(realpathSync.native(head), ...tail.reverse()));
        }
        catch {
            tail.push(basename(head));
            head = dirname(head);
        }
    }
    return folded(join(head, ...tail.reverse()));
}
function inside(path, dir) {
    const rest = relative(dir, path);
    return rest !== "" && !rest.startsWith("..") && !isAbsolute(rest);
}
/** True when a resolved path can change Claude Code's hooks or permissions. */
function ownFile(path, config) {
    const name = basename(path);
    if (ALWAYS_OWN.test(name)) {
        return true;
    }
    const folder = dirname(path);
    if (SETTINGS_FILE.test(name) &&
        (basename(folder) === ".claude" || folder === config)) {
        return true;
    }
    return inside(path, join(config, "plugins"));
}
/** True when a Write or Edit changes a file Claude Code reads its hooks from. */
export function editsClaudeSettings(toolName, input, cwd, where) {
    if (!(toolName && EDIT_TOOLS.has(toolName))) {
        return false;
    }
    const path = filled(input?.file_path);
    if (!path) {
        return false;
    }
    const expanded = path === "~" || path.startsWith(`~${sep}`) || path.startsWith("~/")
        ? join(where.home, path.slice(1))
        : path;
    const base = filled(cwd) ?? process.cwd();
    const absolute = isAbsolute(expanded) ? expanded : join(base, expanded);
    const config = real(configDir(where));
    return (ownFile(folded(normalize(absolute)), folded(normalize(configDir(where)))) ||
        ownFile(real(absolute), config));
}
/**
 * For a Write or Edit before it runs: "ask" when it changes Claude Code's
 * own settings, "skip" for any other file. `undefined` for every other call,
 * and when the hook's environment is not known.
 */
export function editCheck(call, where) {
    const edit = call.hook_event_name !== "PermissionRequest" &&
        EDIT_TOOLS.has(call.tool_name ?? "");
    if (!(edit && where)) {
        return undefined;
    }
    return editsClaudeSettings(call.tool_name, call.tool_input, call.cwd, where)
        ? "ask"
        : "skip";
}
