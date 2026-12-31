/** What each client reads back from its hook, and how long each hook waits. */
import type { HookClient } from "./hook-request.js";
/**
 * How long the Claude Code and Codex hooks wait for a person by default. Both
 * give a hook ten minutes; two leave time for a phone notification to be
 * seen. Gemini CLI and Cursor give a hook only 60 seconds, Copilot CLI 30
 * and Cline 120: see `hook-gemini.ts`, `hook-cursor.ts`, `hook-copilot.ts`
 * and `hook-cline.ts`, Qwen Code 60: see `hook-qwen.ts`. OpenCode and Kilo wait for their plugin as long as it
 * takes: see `hook-opencode.ts`.
 */
export declare const DEFAULT_HOOK_WAIT_SECONDS = 120;
export type Permission = "allow" | "deny" | "ask";
export declare const PERMISSION_REQUEST = "PermissionRequest";
/** What to print for this client and event, or `null` for nothing. */
export declare function printable(kind: HookClient, onRequest: boolean, permission: Permission, reason: string): {
    cancel: boolean;
    errorMessage?: undefined;
} | {
    cancel: boolean;
    errorMessage: string;
} | {
    permissionDecision: "deny";
    permissionDecisionReason: string;
} | {
    permission: "allow";
    user_message: string;
    agent_message?: undefined;
} | {
    agent_message: string;
    permission: "deny";
    user_message: string;
} | {
    decision: string;
    reason: string;
} | {
    reason?: undefined;
    decision: string;
} | {
    hookSpecificOutput: {
        decision: {
            behavior: "allow";
            message?: undefined;
        } | {
            behavior: "deny";
            message: string;
        };
        hookEventName: string;
    };
} | {
    hookSpecificOutput: {
        hookEventName: string;
        permissionDecision: Permission;
        permissionDecisionReason: string;
    };
} | {
    hookSpecificOutput: {
        additionalContext: string;
        hookEventName: string;
    };
} | null;
/**
 * The JSON Claude Code reads from a `PermissionRequest` hook, or `null` to
 * leave the decision to Claude Code's own prompt. That event has no "ask".
 */
export declare function permissionAnswer(permission: Permission, reason: string): {
    hookSpecificOutput: {
        decision: {
            behavior: "allow";
            message?: undefined;
        } | {
            behavior: "deny";
            message: string;
        };
        hookEventName: string;
    };
} | null;
/** The JSON Claude Code and Codex read from a `PreToolUse` hook. */
export declare function answer(permission: Permission, reason: string): {
    hookSpecificOutput: {
        hookEventName: string;
        permissionDecision: Permission;
        permissionDecisionReason: string;
    };
};
/**
 * The JSON Codex reads from a `PreToolUse` hook. A deny blocks the call with
 * the reason. Codex takes `permissionDecision: "allow"` only with an
 * `updatedInput` and otherwise marks the hook as failed (and runs the call),
 * so an approval carries no decision, only who approved, for the model.
 */
export declare function codexAnswer(permission: "allow" | "deny", reason: string): {
    hookSpecificOutput: {
        hookEventName: string;
        permissionDecision: Permission;
        permissionDecisionReason: string;
    };
} | {
    hookSpecificOutput: {
        additionalContext: string;
        hookEventName: string;
    };
};
/**
 * The wait in seconds. Gemini CLI, Cursor, Copilot CLI, Cline and OpenCode read their own variables, so a
 * longer wait exported for Claude Code never outlives their hook timeout.
 */
export declare function waitSeconds(env: Record<string, string | undefined>, kind: HookClient): number;
