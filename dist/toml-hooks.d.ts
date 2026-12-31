/**
 * Reading Codex's `[[hooks.PreToolUse]]` entries well enough to tell whether
 * one already runs the approval hook for shell commands. Only the plain
 * forms `variantgate setup` and the guides write are read; anything else
 * counts as no hook, so the hook is added rather than wrongly assumed.
 */
/** Whether an entry for shell commands (Bash) runs `command`. */
export declare function tomlGates(text: string, command: RegExp): boolean;
