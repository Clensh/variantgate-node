/**
 * Where each coding agent keeps its hooks, and how `variantgate setup` adds
 * the approval hook there: the same settings the guides on the website show.
 */
import { join } from "node:path";
import { addAmpPlugin, ampEntry, ampPath } from "./setup-amp.js";
import { addClineHook, clineEntry, clinePath, clineWarning, } from "./setup-cline.js";
import { addCopilotHook, copilotEntry, copilotPath, copilotWarning, } from "./setup-copilot.js";
import { CRUSH_TARGET } from "./setup-crush.js";
import { addCursorHook, CLAUDE_ALSO_ASKS, CURSOR_ALSO_ASKS, cursorEntry, cursorPath, cursorRunsHook, } from "./setup-cursor.js";
import { addDroidHook, droidEntry, droidPath } from "./setup-droid.js";
import { addJsonHook, gates, isObject, runsAnywhere, settingsOf, } from "./setup-json.js";
import { addKiloPlugin, kiloEntry, kiloPath, kiloWarning, } from "./setup-kilo.js";
import { addPlugin, pluginEntry, pluginPath, pluginWarning, } from "./setup-opencode.js";
import { PI_TARGET } from "./setup-pi.js";
import { addQwenHook, qwenEntry, qwenPath } from "./setup-qwen.js";
import { addTomlHook, tomlEntry } from "./setup-toml.js";
/** The coding agents `variantgate setup` and `variantgate hook` know. */
export const TOOLS = [
    "claude-code",
    "codex",
    "gemini",
    "cursor",
    "copilot",
    "cline",
    "opencode",
    "qwen-code",
    "kilo",
    "droid",
    "amp",
    "crush",
    "pi",
];
const GEMINI_TIMEOUT_MS = 150_000;
/** Seconds the Gemini CLI hook waits: inside the 150 s Gemini CLI gives it. */
const GEMINI_WAIT = 120;
/** The same when npx starts the hook, leaving it time to find the package. */
const GEMINI_NPX_WAIT = 100;
const CLAUDE_HOOK = /\bhook claude-code(?=\s|$)/u;
const GEMINI_HOOK = /\bhook gemini(?=\s|$)/u;
function claudeGroup({ command, timeout }) {
    return { hooks: [{ command, timeout, type: "command" }], matcher: "Bash" };
}
const QUESTIONS_ONLY = "It sends only the questions Claude Code would ask to the inbox (PermissionRequest), so commands your allow rules permit run without asking. For every shell command, replace it with the PreToolUse entry from the Claude Code guide; keeping both would ask twice.";
/**
 * The hook before every Bash call, or the one on Claude Code's own
 * questions, beside which a second hook would ask twice.
 */
function claudePresent(hooks) {
    if (gates(hooks, "PreToolUse", "Bash", CLAUDE_HOOK, true)) {
        return { present: true };
    }
    if (gates(hooks, "PermissionRequest", "Bash", CLAUDE_HOOK, true)) {
        return { note: QUESTIONS_ONLY, present: true };
    }
    return undefined;
}
function geminiGroup({ command, npx, windows }) {
    // The default wait (40 s) is what a Windows shell gets, which reads no prefix.
    const seconds = npx ? GEMINI_NPX_WAIT : GEMINI_WAIT;
    const wait = windows ? "" : `VARIANTGATE_GEMINI_HOOK_WAIT=${seconds} `;
    return {
        hooks: [
            {
                command: `${wait}${command}`,
                name: "variantgate",
                timeout: GEMINI_TIMEOUT_MS,
                type: "command",
            },
        ],
        matcher: "^(run_shell_command|write_file|replace)$",
    };
}
function jsonEntry(event, group) {
    return JSON.stringify({ hooks: { [event]: [group] } }, null, 2);
}
const CLAUDE = {
    add: (text, spec) => addJsonHook(text, "PreToolUse", claudeGroup(spec), claudePresent),
    entry: (spec) => jsonEntry("PreToolUse", claudeGroup(spec)),
    name: "Claude Code",
    next: "Restart Claude Code. Every shell command it runs now waits for a yes.",
    path: ({ env, home }) => join(env.CLAUDE_CONFIG_DIR || join(home, ".claude"), "settings.json"),
    warning: async (system) => {
        // Cursor reads only ~/.claude/settings.json, not CLAUDE_CONFIG_DIR's.
        const own = join(system.home, ".claude");
        const dir = system.env.CLAUDE_CONFIG_DIR;
        if (dir && dir !== own) {
            return;
        }
        const text = await system.files.read(cursorPath(system)).catch(() => "");
        return cursorRunsHook(text) ? CURSOR_ALSO_ASKS : undefined;
    },
};
const CODEX = {
    add: addTomlHook,
    entry: tomlEntry,
    failsClosed: true,
    name: "Codex",
    next: "Start Codex and trust the new hook under /hooks: Codex runs no hook until you do. Then every shell command waits for a yes.",
    path: ({ env, home }) => join(env.CODEX_HOME || join(home, ".codex"), "config.toml"),
};
const GEMINI = {
    add: (text, spec) => addJsonHook(text, "BeforeTool", geminiGroup(spec), (hooks) => gates(hooks, "BeforeTool", "run_shell_command", GEMINI_HOOK)
        ? { present: true }
        : undefined),
    entry: (spec) => jsonEntry("BeforeTool", geminiGroup(spec)),
    name: "Gemini CLI",
    next: "Restart Gemini CLI. Shell commands, file writes and edits now wait for a yes.",
    path: ({ home }) => join(home, ".gemini", "settings.json"),
};
const CURSOR = {
    add: addCursorHook,
    entry: cursorEntry,
    failsClosed: true,
    name: "Cursor",
    next: "Cursor reloads hooks.json by itself (check the Hooks tab under Customize, or restart it). Every shell command and MCP tool call its agent makes now waits for a yes.",
    path: cursorPath,
    warning: async (system) => {
        // Cursor reads ~/.claude/settings.json, wherever CLAUDE_CONFIG_DIR points.
        const claude = join(system.home, ".claude", "settings.json");
        const text = await system.files.read(claude).catch(() => "");
        const settings = settingsOf(text);
        const hooks = typeof settings === "string" ? undefined : settings.hooks;
        // Cursor runs Claude Code's PreToolUse hooks, whatever they match, for
        // its shell and MCP calls alike; it skips PermissionRequest.
        return isObject(hooks) && runsAnywhere(hooks, "PreToolUse", CLAUDE_HOOK)
            ? CLAUDE_ALSO_ASKS
            : undefined;
    },
};
const COPILOT = {
    add: addCopilotHook,
    entry: copilotEntry,
    failsClosed: true,
    name: "Copilot CLI",
    next: "Start a new Copilot CLI session. Every shell command, file change, web fetch and MCP tool call its agent makes now waits for a yes.",
    path: copilotPath,
    warning: copilotWarning,
};
const CLINE = {
    add: addClineHook,
    entry: clineEntry,
    failsClosed: true,
    name: "Cline",
    next: "Start a new Cline task. Every shell command, file change, web fetch and MCP tool call it makes now waits for a yes; a no stops the task.",
    ownFile: true,
    path: clinePath,
    warning: clineWarning,
};
const OPENCODE = {
    add: (text, spec) => addPlugin(text, spec),
    entry: (spec) => pluginEntry(spec),
    failsClosed: true,
    name: "OpenCode",
    next: "Restart OpenCode. Every shell command, file change, web fetch and MCP tool call it makes now waits for a yes; a no blocks that call and tells the model why.",
    ownFile: true,
    path: (system) => pluginPath(system),
    warning: (system) => pluginWarning(system),
};
const KILO_TARGET = {
    add: addKiloPlugin,
    entry: kiloEntry,
    failsClosed: true,
    name: "Kilo",
    next: "Restart Kilo. Every shell command, file change, web fetch and MCP tool call it makes now waits for a yes; a no blocks that call and tells the model why.",
    ownFile: true,
    path: kiloPath,
    warning: kiloWarning,
};
const QWEN = {
    add: addQwenHook,
    entry: qwenEntry,
    name: "Qwen Code",
    next: "Restart Qwen Code, or open /hooks once in a running session. Every shell command, file change, web fetch and MCP tool call it makes now waits for a yes, with --yolo too.",
    path: qwenPath,
};
const DROID = {
    add: addDroidHook,
    entry: droidEntry,
    name: "Factory Droid",
    next: "Start a new Droid session. Every shell command, file change, web fetch, subagent and MCP tool call it makes now waits for a yes; a no blocks that call and tells the model why.",
    path: droidPath,
};
const AMP_TARGET = {
    add: addAmpPlugin,
    entry: ampEntry,
    failsClosed: true,
    name: "Amp",
    next: 'Run "plugins: reload" from Amp\'s command palette, or restart Amp. Every shell command, file change, web fetch and local MCP tool call it makes now waits for a yes; a no blocks that call and tells the model why.',
    ownFile: true,
    path: ampPath,
};
export const TARGETS = {
    amp: AMP_TARGET,
    "claude-code": CLAUDE,
    cline: CLINE,
    codex: CODEX,
    copilot: COPILOT,
    crush: CRUSH_TARGET,
    cursor: CURSOR,
    droid: DROID,
    gemini: GEMINI,
    kilo: KILO_TARGET,
    opencode: OPENCODE,
    pi: PI_TARGET,
    "qwen-code": QWEN,
};
export function isTool(value) {
    return TOOLS.includes(value);
}
