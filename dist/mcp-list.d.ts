/**
 * With `--pin-tools`, what the proxy changes in the server's lines: the
 * tools of a `tools/list` result are only those a person approved
 * (`mcp-pins.ts`), the `initialize` result says the tool list can change
 * (the proxy says so once a review is approved), and the server's own
 * `notifications/tools/list_changed` hides every tool until it is listed
 * and checked again.
 */
import type { PinCheck } from "./mcp-pins.js";
/** What the client is told when it calls a tool that is not shown. */
export declare const NOT_SHOWN = "Not run: this tool is new or its definition changed since a person approved it. It stays hidden until someone in the VariantGate workspace approves the new definition in the inbox.";
/** Requests of the client whose answers the proxy changes, by JSON-RPC id. */
export interface Asked {
    initializing: Set<string>;
    listing: Set<string>;
}
type Message = Record<string, unknown>;
/** Remembers the client's requests whose answers `pinned` changes. */
export declare function noteAsked(message: Message, asked: Asked): void;
/** `line` from the server, changed as the module comment says. */
export declare function pinned(line: string, asked: Asked, pins: PinCheck): Promise<string>;
export {};
