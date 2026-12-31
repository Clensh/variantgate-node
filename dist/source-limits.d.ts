/**
 * Fits a list of inputs into what the API takes: at most `MAX_SOURCES`
 * entries, and excerpts small enough that the request stays well inside the
 * API's body limit. What is kept is chosen so the person deciding still sees
 * the untrusted text that could have steered the agent, and the person's own
 * words it can be compared with.
 */
import type { Source } from "./types.js";
/** The most inputs one request may list. */
export declare const MAX_SOURCES = 10;
/** The longest label the API takes, in characters. */
export declare const MAX_LABEL_LENGTH = 200;
/** The longest excerpt the API takes, in characters. */
export declare const MAX_EXCERPT_LENGTH = 2000;
/** The most UTF-8 bytes all excerpts of one request take together. */
export declare const MAX_EXCERPT_BYTES = 32000;
/**
 * Trims `text` and cuts it to at most `max` characters, counted as the API
 * counts them (code points), so a surrogate pair is never split. Cut text
 * ends in "…".
 */
export declare function clip(text: string, max: number): string;
/** The length of `text` in UTF-8 bytes. */
export declare function utf8Length(text: string): number;
/**
 * Cuts `text` to at most `maxBytes` UTF-8 bytes, never inside a surrogate
 * pair, ending in "…". Empty when not even one character fits.
 */
export declare function clipBytes(text: string, maxBytes: number): string;
/**
 * At most `MAX_SOURCES` entries. With more, `MAX_SOURCES - 1` are kept as
 * they are, in the order read: untrusted inputs with text first, then
 * trusted ones with text, then the rest, newest first within each. The
 * others become one entry first in the list.
 */
export declare function fewest(sources: Source[]): Source[];
/** Shortens excerpts until together they take at most `MAX_EXCERPT_BYTES`. */
export declare function withinBytes(sources: Source[]): Source[];
