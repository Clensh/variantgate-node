/**
 * `variantgate mcp-proxy`: runs a stdio MCP server and stands between it and
 * the MCP client, so any client (Claude Desktop, Cursor, VS Code, Claude
 * Code) gets approval for that server's tools. Messages pass unchanged,
 * except `tools/call`, which reaches the server only when the gate lets it
 * (`mcp-gate.ts`); a call that does not pass is answered with a tool error
 * the model can read.
 *
 * The stdio transport is one JSON-RPC message per line. A line from the
 * client is parsed once and the server gets exactly what was judged, written
 * out again, so a message the proxy reads one way cannot reach the server
 * as another. A line that is not JSON is refused, never passed on.
 */
import type { Gate } from "./mcp-gate.js";
import type { PinCheck } from "./mcp-pins.js";
/** A running MCP server. */
export interface ServerProcess {
    /** Closes the server's stdin, which tells a stdio server to stop. */
    end: () => void;
    /** Resolves the server's exit code once it has stopped. */
    exited: Promise<number>;
    /** Lines the server prints on stdout. */
    lines: AsyncIterable<string>;
    /** Stops the server at once. */
    stop: () => void;
    /** Writes one line to the server's stdin. */
    write: (line: string) => void;
}
/** The pipes the proxy works through, so tests can stand in. */
export interface McpPipes {
    /** Lines the MCP client sends on stdin. */
    input: () => AsyncIterable<string>;
    /** Starts the server. */
    start: (command: string, args: string[]) => ServerProcess;
}
/** What the proxy needs around it. */
export interface Relay {
    gate: Pick<Gate, "nameAgent" | "rule">;
    /** With `--pin-tools`: shows only tools a person approved. */
    pins?: PinCheck;
    /** Reports how an approved call went; best effort. */
    report: (requestId: string, failed: boolean) => void;
    /** Writes one line to the MCP client. */
    send: (line: string) => void;
    server: ServerProcess;
}
/** Relays both ways until the server stops, and resolves its exit code. */
export declare function relay(input: AsyncIterable<string>, parts: Relay, stopAfterInputMs: number, wait: (ms: number) => Promise<void>): Promise<number>;
