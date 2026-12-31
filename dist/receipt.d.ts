/**
 * Checking an approval receipt in the tool that does the work.
 *
 * When a person approves a request, the agent's read of it carries
 * `receipt`: a short-lived note VariantGate signed with Ed25519. Hand it to
 * the tool. Before acting, the tool checks that the receipt is for its own
 * workspace, this action, exactly these details and at most this amount.
 * The check needs no network call: pin the keys from
 * `GET https://api.variantgate.com/v1/receipt-keys` in the tool's settings.
 */
/** How far the tool's clock may be from VariantGate's, in seconds. */
export declare const RECEIPT_CLOCK_SKEW_SECONDS = 30;
/** What a receipt says, with the API's short names. */
export interface ReceiptClaims {
    act: string;
    amt: string | null;
    cur: string | null;
    dig: string;
    exp: number;
    iat: number;
    key: string | null;
    kid: string;
    rid: string;
    v: number;
    ws: string;
}
/** The keys as `/v1/receipt-keys` serves them, or kid to raw key bytes. */
export type ReceiptKeys = {
    keys: {
        alg: string;
        kid: string;
        public_key: string;
    }[];
} | Record<string, Uint8Array>;
/** What the tool is about to do, and what it insists on. */
export interface ReceiptExpectation {
    action: string;
    /** The agent key the receipt must be for, when the tool cares. */
    agentKey?: string;
    /** The money it will move, as a decimal string such as `30.00`. */
    amount?: string;
    currency?: string;
    /** The details it will run with. Missing means `{}`. */
    details?: unknown;
    keys: ReceiptKeys;
    /** Unix seconds. Defaults to the clock. */
    now?: number;
    /** Request ids already used; a used one is refused, a new one added. */
    seen?: {
        add: (id: string) => unknown;
        has: (id: string) => boolean;
    };
    /** The tool's own workspace id. Always required. */
    workspace: string;
}
export type ReceiptCheck = {
    claims: ReceiptClaims;
    ok: true;
} | {
    ok: false;
    reason: string;
};
/**
 * Writes `value` the one way details are written before they are hashed.
 *
 * Object keys sorted by UTF-16 code unit, no whitespace, strings escaped as
 * `JSON.stringify` escapes them, whole numbers without a fraction. The
 * VariantGate API and the Python SDK write the same bytes. Numbers
 * JavaScript cannot hold exactly may come out differently in another
 * language, which makes a check fail, never pass: keep big or fractional
 * money values in strings.
 */
export declare function canonicalJson(value: unknown): string;
/** Lowercase hex SHA-256 of `details` in canonical form. */
export declare function detailsDigest(details: unknown): string;
/**
 * Checks `receipt` against what the tool is about to do. Act only on
 * `{ ok: true }`; otherwise refuse, and say `reason`.
 */
export declare function verifyReceipt(receipt: string, expected: ReceiptExpectation): ReceiptCheck;
