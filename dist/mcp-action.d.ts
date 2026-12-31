/**
 * The action an MCP tool call is asked about as: `mcp.<server>.<tool>`, the
 * same shape for every hook client.
 */
/** A name as one part of an action: no dots, no wildcards. */
export declare function escapePart(name: string): string;
/** A short, stable stand-in for `text`, which never reveals it. */
export declare function fingerprint(text: string): string;
/**
 * The action for a tool from an MCP server, from the client's own record of
 * both names. Each part is escaped, dots and stars included, so two pairs
 * never share an action and no name reads as a wildcard. A part too long for
 * the action is fingerprinted rather than cut, so two tools never merge.
 */
export declare function mcpAction(server: string, tool: string): string;
/**
 * `prefix` and the escaped name as one action, or a fingerprint of a name
 * too long for an action, so two long names never merge.
 */
export declare function namedAction(prefix: string, name: string): string;
