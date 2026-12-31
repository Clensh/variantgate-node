/**
 * A `PreToolUse` hook for Claude Code and Codex, a `BeforeTool` hook for
 * Gemini CLI, and `beforeShellExecution` / `beforeMCPExecution` hooks for
 * Cursor, a `preToolUse` hook for GitHub Copilot CLI, a `PreToolUse`
 * hook file for Cline, a `PreToolUse` hook from the goose plugin, the plugin
 * `setup opencode` writes for OpenCode (and
 * `setup kilo` for Kilo) and `PreToolUse` hooks for Qwen Code, Crush and Factory
 * Droid:
 * before the agent
 * runs a tool, ask a person through the approvals API, and allow or deny the
 * call.
 * For Claude Code it also answers `PermissionRequest`, which runs only when
 * Claude Code is about to ask on its own, so calls its permission rules
 * allow never reach the inbox.
 *
 * A request nobody answers in time is withdrawn and the call is denied. If
 * the API cannot be reached, Claude Code gets the call back for its own
 * permission prompt, unless it runs with --dangerously-skip-permissions,
 * which has no prompt and would run the call; there it is denied. Codex, Gemini CLI, Cursor, Copilot CLI and Cline cannot do
 * that (an "ask" lets the call go ahead in Codex and in Cursor's CLI with
 * `--force`, hangs a headless Gemini CLI, and is a no in Copilot's `-p`
 * runs), so for them the call is denied, as it is when Cursor or Copilot
 * CLI runs the Claude Code hook from Claude Code's settings. A call
 * the agent key may not ask about is always denied. On `PermissionRequest`
 * the hook then prints nothing, which leaves Claude Code's own prompt in
 * place.
 *
 * `VARIANTGATE_HOOK_WAIT` (`VARIANTGATE_GEMINI_HOOK_WAIT` for Gemini CLI,
 * `VARIANTGATE_CURSOR_HOOK_WAIT` for Cursor, `VARIANTGATE_COPILOT_HOOK_WAIT`
 * for Copilot CLI, `VARIANTGATE_CLINE_HOOK_WAIT` for Cline,
 * `VARIANTGATE_OPENCODE_HOOK_WAIT` for OpenCode, `VARIANTGATE_KILO_HOOK_WAIT`
 * for Kilo, `VARIANTGATE_DROID_HOOK_WAIT` for Droid, `VARIANTGATE_QWEN_HOOK_WAIT`
 * for Qwen Code) is the whole wait, in seconds. A few seconds after it the
 * hook answers whatever the network is doing, because a hook that outlives
 * its client's timeout lets the call through in Gemini CLI, Copilot CLI,
 * Cline and Qwen Code.
 * Reading the call has its own
 * short limit for the same reason.
 */
import type { Io } from "./cli.js";
import { type ApprovalClient } from "./client.js";
import { type HookClient } from "./hook-request.js";
/**
 * Reads the tool call, asks, and prints the client's answer, exiting 0. With
 * no key it throws, so the command exits 2, which Cursor and Claude Code read
 * as a deny. For Cline, which reads that as a yes, `cli.ts` prints a cancel.
 */
export declare function toolHook(io: Io, connect: (host: Host | undefined) => Promise<ApprovalClient>, kind: HookClient, apiUrl: string): Promise<number>;
/** Another client running Claude Code's hooks, which the requests name. */
export type Host = "cursor" | "copilot";
