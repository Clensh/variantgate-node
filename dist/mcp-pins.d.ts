/**
 * `variantgate mcp-proxy --pin-tools`: the agent sees an MCP server's tool
 * only once a person in the workspace approved that exact definition.
 *
 * Every `tools/list` result is reported to the API, which hashes each
 * definition itself. Tools a person approved pass; a new or changed one is
 * left out of the list, and a call to it is refused, while a review request
 * waits in the inbox showing the old and new definitions. Once a person
 * approves it, the proxy tells the client the list changed, and the client
 * lists again. One approval counts for every machine in the workspace.
 *
 * When the API cannot be asked, nothing new is shown: an unreviewed tool is
 * never let through because the check failed.
 */
import type { Connect } from "./mcp-gate.js";
/** How the proxy pins tools. */
export interface PinOptions {
    /** Called once a review a person approved lets more tools be shown. */
    onApproved: () => void;
    /** How long to wait between looks at a waiting review, in ms. */
    pollMs: number;
    /** The run the proxy belongs to. */
    run?: string;
    /** The server's name, as given with `--name`. */
    server: string;
    stderr: (line: string) => void;
    wait: (ms: number) => Promise<void>;
}
/** What the relay needs from the pins. */
export interface PinCheck {
    /** Whether a call to `tool` may go on to the gate. */
    allows: (tool: string) => boolean;
    /** The tools of one `tools/list` result a person approved. */
    filter: (tools: readonly unknown[]) => Promise<unknown[]>;
    /** Hides every tool until the next list is checked. */
    forget: () => void;
}
export declare class Pins implements PinCheck {
    private agent;
    /** Tools of the last list that a person approved. */
    private readonly shown;
    /** Reviews being watched for a decision. */
    private readonly watched;
    private stopped;
    private readonly options;
    private readonly connect;
    constructor(options: PinOptions, connect: Connect);
    /** Names the agent reviews are asked for. */
    nameAgent(name: string): void;
    allows(tool: string): boolean;
    forget(): void;
    filter(tools: readonly unknown[]): Promise<unknown[]>;
    /** Stops watching reviews. */
    stop(): void;
    private ask;
    /** Watches review `id`, and says so once a person approved it. */
    private watch;
    private follow;
    /** Looks at review `id` after a while, again until it is decided. */
    private look;
    private isStopped;
}
