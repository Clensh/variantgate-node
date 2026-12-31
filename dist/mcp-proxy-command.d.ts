/**
 * `variantgate mcp-proxy --name NAME [--look-only TOOLS] [--pin-tools] --
 * COMMAND [ARGS...]`: reads its settings, starts the MCP server and relays
 * until it stops.
 */
import type { Io } from "./cli.js";
/** What the options say. */
export interface ProxyValues {
    agent?: string;
    "look-only"?: string[];
    name?: string;
    "pin-tools"?: boolean;
    timeout?: string;
    wait?: string;
}
/** Runs the proxy and resolves the server's exit code. */
export declare function mcpProxy(io: Io, values: ProxyValues, command: string[]): Promise<number>;
/** `--look-only a,b --look-only c` as one set of tool names. */
export declare function lookOnlyOf(given: string[]): Set<string>;
