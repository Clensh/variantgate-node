/**
 * What differs for Factory Droid's `PreToolUse` hook.
 *
 * Droid sends the call Claude Code does (`tool_name`, `tool_input`, `cwd`)
 * and reads the same `hookSpecificOutput.permissionDecision`. Checked with
 * Droid 1.17.2 (`droid exec` against a scripted model): a hook that runs out
 * of time, exits with any code but 0 or 2, or prints something that is not
 * JSON lets the call run, so this hook always answers before its timeout. A
 * deny, or exit 2, blocks the call and the model gets the reason. A hook's
 * allow skips Droid's own autonomy check (`--auto low` refused a high-risk
 * command, and ran it once a hook said allow), so on a yes this hook prints
 * nothing and Droid's own permissions still apply. Droid ignores a hook's
 * `env` field, so the wait is the hook's own default unless the variable is
 * set in the environment Droid starts in.
 *
 * Built-in tools have names such as `Execute` and `Create`. An MCP tool
 * arrives as `<server>___<tool>`, three underscores, with the server's name
 * as Droid saved it (`droid mcp add my.shop` saves it as `my-shop`).
 */
/**
 * How long the Droid hook waits for a person by default: inside the 150
 * second timeout `variantgate setup droid` writes, with room to start
 * through npx, read the call, and withdraw an unanswered request.
 */
export declare const DROID_HOOK_WAIT_SECONDS = 100;
/**
 * The longest wait, whatever `VARIANTGATE_DROID_HOOK_WAIT` says: reading the
 * call (5 s), the grace (5 s), withdrawing (2 x 3 s) and starting through
 * npx still fit inside the 150 second timeout.
 */
export declare const DROID_MAX_WAIT_SECONDS = 110;
/**
 * Droid's tools that only look, plan or list: the hook setup writes is not
 * run for them. Every other tool, including any added later, a subagent
 * (`Task`) and every MCP tool, waits for a yes.
 */
export declare const DROID_LOOK_ONLY: readonly ["Read", "LS", "Grep", "Glob", "ToolSearch", "TaskOutput", "TodoWrite", "ExitSpecMode", "ListAutomations", "ListAutomationTemplates", "ReadAutomation", "computer_list", "computer_service_accounts_list", "loop_list"];
/** The hook's `matcher`: every tool but those, matched against the whole name. */
export declare const DROID_MATCHER: string;
/**
 * The action and summary for one of Droid's tools. The action names are the
 * ones the Claude Code hook uses, so one set of rules covers both.
 */
export declare function describeDroidTool(name: string, text: (field: string) => string): [string, string];
/**
 * What Droid reads back: nothing on a yes, so its own permissions still
 * apply, and Claude Code's deny otherwise.
 */
export declare function droidAnswer(permission: "allow" | "deny", reason: string): {
    hookSpecificOutput: {
        hookEventName: string;
        permissionDecision: "deny";
        permissionDecisionReason: string;
    };
} | null;
