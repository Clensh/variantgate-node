/**
 * The `variantgate` command: ask a person from a shell script, a CI job or a
 * hook, and let the exit code say whether to go on.
 *
 * Exit codes: 0 approved, 1 not approved, 2 a mistake or an unreachable API,
 * 3 approved only with changes.
 */
import { type ApprovalClient } from "./client.js";
import { type System } from "./command.js";
import type { McpPipes } from "./mcp-proxy.js";
/** Everything the command touches outside itself, so tests can stand in. */
export interface Io extends System {
    /** Builds the client; replaced in tests. */
    client?: (apiUrl: string, key: string, agent: string) => ApprovalClient;
    /** Line by line stdin and a way to start a server, for `mcp-proxy`. */
    mcp?: McpPipes;
    /** Runs `cleanUp` if the command is interrupted, such as by Ctrl+C. */
    onInterrupt?: (cleanUp: () => Promise<unknown>) => void;
    /** Runs a command with the terminal attached and resolves its exit code. */
    run: (command: string, args: string[]) => Promise<number>;
    stderr: (line: string) => void;
    stdin: () => Promise<string>;
    stdout: (line: string) => void;
}
/** Runs the command and resolves the exit code. */
export declare function main(argv: string[], io: Io): Promise<number>;
