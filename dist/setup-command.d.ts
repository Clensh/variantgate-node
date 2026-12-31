/**
 * `variantgate setup WHAT`: a coding agent's approval hook, or an MCP
 * client's servers behind the proxy.
 */
import type { Io } from "./cli.js";
/** The options `setup` reads. */
export interface SetupValues {
    file?: string;
    name?: string;
    "no-browser"?: boolean;
    print?: boolean;
    undo?: boolean;
}
export declare const NO_TOOL = "Name the agent: \"claude-code\", \"codex\", \"gemini\", \"cursor\", \"copilot\", \"cline\", \"opencode\", \"qwen-code\", \"kilo\", \"droid\", \"amp\", \"crush\" or \"pi\".";
export declare function setupFor(io: Io, [what, ...extra]: string[], values: SetupValues): Promise<number>;
