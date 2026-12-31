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
import { messageOf } from "./client.js";
import { ApprovalApiError } from "./errors.js";
import { batches } from "./tool-pins.js";
const GONE = new Set([401, 403, 404]);
export class Pins {
    agent = "mcp-proxy";
    /** Tools of the last list that a person approved. */
    shown = new Set();
    /** Reviews being watched for a decision. */
    watched = new Set();
    stopped = false;
    options;
    connect;
    constructor(options, connect) {
        this.options = options;
        this.connect = connect;
    }
    /** Names the agent reviews are asked for. */
    nameAgent(name) {
        this.agent = name;
    }
    allows(tool) {
        return this.shown.has(tool);
    }
    forget() {
        this.shown.clear();
    }
    async filter(tools) {
        const split = batches(tools);
        const answers = await this.ask(split.batches);
        const kept = [];
        const hidden = [...split.refused];
        for (const batch of split.batches) {
            for (const tool of batch) {
                const pin = answers.get(tool.name);
                if (pin?.state === "approved") {
                    this.shown.add(tool.name);
                    kept.push(tool);
                    continue;
                }
                this.shown.delete(tool.name);
                hidden.push(tool.name);
                if (pin?.state === "waiting" && pin.request_id) {
                    this.watch(pin.request_id);
                }
            }
        }
        for (const name of split.refused) {
            this.shown.delete(name);
        }
        if (hidden.length > 0) {
            this.options.stderr(`variantgate mcp-proxy: ${hidden.length} tool(s) of ${this.options.server} are hidden until a person approves their definition in VariantGate: ${hidden.slice(0, 10).join(", ")}`);
        }
        return kept;
    }
    /** Stops watching reviews. */
    stop() {
        this.stopped = true;
    }
    async ask(reports) {
        const answers = new Map();
        if (reports.length === 0) {
            return answers;
        }
        try {
            const client = await this.connect(this.agent);
            const replies = await Promise.all(reports.map((tools) => client.reportTools(this.options.server, tools, this.options.run)));
            for (const pin of replies.flatMap((reply) => reply.tools)) {
                answers.set(pin.name, pin);
            }
        }
        catch (error) {
            answers.clear();
            this.options.stderr(`variantgate mcp-proxy: could not check tool definitions (${messageOf(error)}); tools not yet approved stay hidden.`);
        }
        return answers;
    }
    /** Watches review `id`, and says so once a person approved it. */
    watch(id) {
        if (this.watched.has(id)) {
            return;
        }
        this.watched.add(id);
        this.follow(id).finally(() => this.watched.delete(id));
    }
    async follow(id) {
        let client;
        try {
            client = await this.connect(this.agent);
        }
        catch {
            return;
        }
        await this.look(client, id);
    }
    /** Looks at review `id` after a while, again until it is decided. */
    async look(client, id) {
        await this.options.wait(this.options.pollMs);
        if (this.isStopped()) {
            return;
        }
        const status = await client.check(id).then((decision) => decision.status, (error) => (gone(error) ? "gone" : "pending"));
        if (status === "pending") {
            await this.look(client, id);
            return;
        }
        if (status === "approved" && !this.isStopped()) {
            this.options.onApproved();
        }
    }
    isStopped() {
        return this.stopped;
    }
}
/** The review cannot be read any more: the key or the request is gone. */
function gone(error) {
    return error instanceof ApprovalApiError && GONE.has(error.status);
}
