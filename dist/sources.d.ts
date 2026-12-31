/**
 * Records what an agent read before it asks, so the person deciding sees
 * that an email or a web page came just before a request to move money.
 *
 * Every input but the person's own instruction counts as untrusted unless
 * your code vouches for it with `{ trusted: true }`. Untrusted input only
 * ever makes a request more cautious: no `allow` rule approves it on its own.
 */
import type { Source, SourceKind } from "./types.js";
export interface SourceOptions {
    /**
     * Vouch for this input. Only for text that neither an outsider nor a
     * model could have written, such as a row your own code looked up.
     */
    trusted?: boolean;
}
/**
 * The inputs an agent read, in the order it read them. Each method takes
 * a label saying which input and, optionally, the part of its text that led
 * to the request. `list()` gives what `ask` takes as `sources`.
 */
export declare class Sources {
    private readonly read;
    /** Records any input. Labels and excerpts too long are cut short. */
    add(kind: SourceKind, label: string, text?: string, options?: SourceOptions): this;
    /** The person's own instruction. Trusted unless you say otherwise. */
    user(text: string, label?: string, options?: SourceOptions): this;
    email(label: string, text?: string, options?: SourceOptions): this;
    /** A web page or search result, labelled with its address. */
    web(url: string, text?: string, options?: SourceOptions): this;
    document(name: string, text?: string, options?: SourceOptions): this;
    ticket(label: string, text?: string, options?: SourceOptions): this;
    /** A chat message from someone other than the person. */
    chat(label: string, text?: string, options?: SourceOptions): this;
    /** What another tool returned, labelled with the tool's name. */
    tool(name: string, output?: string, options?: SourceOptions): this;
    /** A message from another agent. */
    agent(name: string, text?: string, options?: SourceOptions): this;
    other(label: string, text?: string, options?: SourceOptions): this;
    /**
     * The inputs to send, fitted to what the API takes (see the README):
     * at most `MAX_SOURCES` entries, the untrusted text and the person's own
     * words kept first, and all excerpts together at most `MAX_EXCERPT_BYTES`.
     */
    list(): Source[];
}
