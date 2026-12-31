/**
 * Putting the MCP servers in a client's settings file behind
 * `variantgate mcp-proxy`, and taking them out again. Only the server's
 * `command` and `args` change; everything else in its entry is kept.
 */
import { type Json } from "./setup-json.js";
/** What starts the proxy: a program and the words before `mcp-proxy`. */
export interface ProxyCommand {
    command: string;
    prefix: string[];
}
/** A server the website knows, with the tools of it that only read. */
export interface Known {
    lookOnly: string[];
    page: string;
}
/** The known server a command starts, if any. */
export type Lookup = (command: string, args: string[]) => Known | undefined;
/** What happened to one server. */
export interface Line {
    /** Set when the server now runs behind the proxy, as this name. */
    as?: string;
    known?: Known;
    name: string;
    state: "wrapped" | "unwrapped" | "present" | "remote" | "invalid" | "plain";
}
export interface Wrapped {
    changed: number;
    lines: Line[];
    servers: Json;
}
/** Whether the entry already starts the proxy. */
export declare function isProxied(command: string, args: string[]): boolean;
/** A name the proxy takes for the server, unused by the others. */
export declare function proxyName(key: string, taken: Set<string>): string;
/** Every server in `servers` behind the proxy, except remote ones. */
export declare function wrapServers(servers: Json, proxy: ProxyCommand, lookup: Lookup): Wrapped;
/** Every server behind the proxy back on its own command. */
export declare function unwrapServers(servers: Json): Wrapped;
