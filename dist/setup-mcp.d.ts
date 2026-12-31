/**
 * `variantgate setup claude-desktop|vscode`, or `setup mcp --file PATH`:
 * connect this computer if it is not connected yet, then put every MCP
 * server the client starts behind `variantgate mcp-proxy`, so each tool call
 * that is not only a read waits for a yes. `--undo` puts them back.
 *
 * Exit codes: 0 done or nothing to do, 1 the login was denied, 2 anything else.
 */
import type { Io } from "./cli.js";
import type { LoginOptions } from "./login.js";
import { type McpClientName } from "./mcp-clients.js";
import { type Line } from "./mcp-wrap.js";
export interface McpSetupOptions extends LoginOptions {
    file?: string;
    print?: boolean;
    undo?: boolean;
}
export declare function setupMcp(io: Io, which: McpClientName, options: McpSetupOptions): Promise<number>;
/** One server's line in the report. */
export declare function describeLine({ as, known, name, state }: Line): string;
