/** Adding the approval hook to a JSON settings file, such as Claude Code's. */
export function isObject(value) {
    return typeof value === "object" && value !== null && !Array.isArray(value);
}
/** The settings as an object, or why they cannot be read as one. */
export function settingsOf(text) {
    if (text === undefined || text.trim() === "") {
        return {};
    }
    let parsed;
    try {
        parsed = JSON.parse(text);
    }
    catch {
        return "it is not plain JSON (it may hold comments)";
    }
    return isObject(parsed) ? parsed : "it does not hold a JSON object";
}
const NAMES_ONLY = /^[\w|]+$/u;
/**
 * Whether a hook `matcher` picks calls to `tool`: none, "*" and "" pick all.
 * With `exact`, as Claude Code reads them, names joined by | are compared
 * whole and any other pattern must match the whole name; otherwise, as
 * Codex and Gemini CLI read them, a pattern may match any part of it.
 */
export function picks(matcher, tool, exact = false) {
    if (matcher === undefined || matcher === "" || matcher === "*") {
        return true;
    }
    if (typeof matcher !== "string") {
        return false;
    }
    if (exact && NAMES_ONLY.test(matcher)) {
        return matcher.split("|").includes(tool);
    }
    try {
        return new RegExp(exact ? `^(?:${matcher})$` : matcher, "u").test(tool);
    }
    catch {
        return false;
    }
}
function runs(group, command) {
    const { hooks } = group;
    return (Array.isArray(hooks) &&
        hooks.some((hook) => isObject(hook) &&
            typeof hook.command === "string" &&
            command.test(hook.command)));
}
/** Whether any group under `hooks.<event>` runs `command`, whatever it matches. */
export function runsAnywhere(hooks, event, command) {
    const groups = hooks[event];
    return (Array.isArray(groups) &&
        groups.some((group) => isObject(group) && runs(group, command)));
}
/** Whether a group under `hooks.<event>` runs `command` for calls to `tool`. */
export function gates(hooks, event, tool, command, exact = false) {
    const groups = hooks[event];
    return (Array.isArray(groups) &&
        groups.some((group) => isObject(group) &&
            picks(group.matcher, tool, exact) &&
            runs(group, command)));
}
/**
 * Adds `group` under `hooks.<event>` in a JSON settings file, unless
 * `present` finds the hook there already. A file it cannot read safely is
 * refused, never rewritten.
 */
export function addJsonHook(text, event, group, present) {
    const settings = settingsOf(text);
    if (typeof settings === "string") {
        return { refused: settings };
    }
    const hooks = settings.hooks ?? {};
    if (!isObject(hooks)) {
        return { refused: 'its "hooks" is not an object' };
    }
    const found = present(hooks);
    if (found) {
        return found;
    }
    const groups = hooks[event] ?? [];
    if (!Array.isArray(groups)) {
        return { refused: `its "hooks.${event}" is not a list` };
    }
    const added = {
        ...settings,
        hooks: { ...hooks, [event]: [...groups, group] },
    };
    return { text: `${JSON.stringify(added, null, 2)}\n` };
}
