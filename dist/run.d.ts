/**
 * Run ids: one id for one agent session, such as a Claude Code session or a
 * CI job. Every request made with it shows in one timeline, and a person
 * can stop the run, which denies everything waiting in it and refuses
 * anything it asks afterwards.
 */
/** What a hook or the MCP proxy tells the model when its run was stopped. */
export declare const RUN_STOPPED = "A person stopped this run in VariantGate. Do not retry; tell the user.";
/** The longest run id the API accepts. */
export declare const MAX_RUN_LENGTH = 200;
/**
 * `value` as a run id the API accepts: each character it does not accept
 * becomes `_`, and it is cut to 200. `undefined` when nothing is left.
 */
export declare function runId(value: unknown): string | undefined;
/** The run id for `tool`'s session `session`, such as `claude-code:3f2a…`. */
export declare function toolRun(tool: string, session: unknown): string | undefined;
