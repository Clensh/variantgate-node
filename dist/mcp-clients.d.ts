/**
 * The MCP clients whose settings file `variantgate setup` can rewrite, so
 * each server they start runs behind `variantgate mcp-proxy`.
 */
import type { Io } from "./cli.js";
import type { System } from "./command.js";
import type { ProxyCommand } from "./mcp-wrap.js";
export declare const MCP_CLIENTS: readonly ["claude-desktop", "vscode", "mcp"];
export type McpClientName = (typeof MCP_CLIENTS)[number];
export interface McpClient {
    /** The key the servers are under, or `undefined` to find it in the file. */
    key?: "mcpServers" | "servers";
    name: string;
    /** What the person does next for the client to start the proxy. */
    next: string;
    /** The settings file, or `undefined` when it must be given with --file. */
    path?: (system: System) => string;
}
export declare const MCP_CLIENT_INFO: Record<McpClientName, McpClient>;
export declare function isMcpClient(value: string | undefined): value is McpClientName;
/**
 * What the client starts in the server's place: the installed `variantgate`
 * by its absolute path when this is it, else this exact version through npx.
 */
export declare function proxyCommand(io: Io): Promise<ProxyCommand>;
