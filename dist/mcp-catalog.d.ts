/**
 * The MCP servers variantgate.com has run and sorted tool by tool, and which
 * of their tools only read. `variantgate setup` lets those tools through the
 * proxy unasked when a settings file starts one of these servers; any other
 * server asks before every call.
 */
import type { System } from "./command.js";
import type { Lookup } from "./mcp-wrap.js";
export declare const CATALOG_URL = "https://variantgate.com/mcp-servers/look-only.json";
/**
 * What a server's command runs, without its version: the npm or PyPI
 * package, the container image, or else the program itself; `undefined`
 * when the command uses options this cannot read safely.
 */
export declare function packageOf(command: string, args: string[]): string | undefined;
/**
 * The servers the website lists, as a lookup by package; `undefined` when
 * the list cannot be fetched or read, so every server asks about every call.
 */
export declare function fetchCatalog(system: System): Promise<Lookup | undefined>;
