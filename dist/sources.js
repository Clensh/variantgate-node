/**
 * Records what an agent read before it asks, so the person deciding sees
 * that an email or a web page came just before a request to move money.
 *
 * Every input but the person's own instruction counts as untrusted unless
 * your code vouches for it with `{ trusted: true }`. Untrusted input only
 * ever makes a request more cautious: no `allow` rule approves it on its own.
 */
import { clip, fewest, MAX_EXCERPT_LENGTH, MAX_LABEL_LENGTH, withinBytes, } from "./source-limits.js";
/** The label used when the one given is blank. */
const FALLBACK_LABELS = {
    agent: "Another agent",
    chat: "A chat message",
    document: "A document",
    email: "An email",
    other: "Another input",
    ticket: "A ticket",
    tool: "A tool's output",
    user: "The person's instruction",
    web: "A web page",
};
/**
 * The inputs an agent read, in the order it read them. Each method takes
 * a label saying which input and, optionally, the part of its text that led
 * to the request. `list()` gives what `ask` takes as `sources`.
 */
export class Sources {
    read = [];
    /** Records any input. Labels and excerpts too long are cut short. */
    add(kind, label, text, options = {}) {
        const trusted = options.trusted ?? kind === "user";
        const excerpt = text === undefined ? "" : clip(text, MAX_EXCERPT_LENGTH);
        this.read.push({
            kind,
            label: clip(label, MAX_LABEL_LENGTH) || FALLBACK_LABELS[kind],
            trust: trusted ? "trusted" : "untrusted",
            ...(excerpt ? { excerpt } : {}),
        });
        return this;
    }
    /** The person's own instruction. Trusted unless you say otherwise. */
    user(text, label = FALLBACK_LABELS.user, options = {}) {
        return this.add("user", label, text, options);
    }
    email(label, text, options) {
        return this.add("email", label, text, options);
    }
    /** A web page or search result, labelled with its address. */
    web(url, text, options) {
        return this.add("web", url, text, options);
    }
    document(name, text, options) {
        return this.add("document", name, text, options);
    }
    ticket(label, text, options) {
        return this.add("ticket", label, text, options);
    }
    /** A chat message from someone other than the person. */
    chat(label, text, options) {
        return this.add("chat", label, text, options);
    }
    /** What another tool returned, labelled with the tool's name. */
    tool(name, output, options) {
        return this.add("tool", name, output, options);
    }
    /** A message from another agent. */
    agent(name, text, options) {
        return this.add("agent", name, text, options);
    }
    other(label, text, options) {
        return this.add("other", label, text, options);
    }
    /**
     * The inputs to send, fitted to what the API takes (see the README):
     * at most `MAX_SOURCES` entries, the untrusted text and the person's own
     * words kept first, and all excerpts together at most `MAX_EXCERPT_BYTES`.
     */
    list() {
        return withinBytes(fewest(this.read.map((source) => ({ ...source }))));
    }
}
