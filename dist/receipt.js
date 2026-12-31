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
import { createHash, createPublicKey, verify } from "node:crypto";
import { amountWithin } from "./receipt-amount.js";
/** How far the tool's clock may be from VariantGate's, in seconds. */
export const RECEIPT_CLOCK_SKEW_SECONDS = 30;
const FORMAT = "vgr1";
const BASE64URL = /^[A-Za-z0-9_-]+$/u;
const PLAIN_TYPES = new Set(["boolean", "number", "string"]);
const MS_PER_SECOND = 1000;
/** Orders keys by UTF-16 code unit, as the API and Python SDK do. */
function byCodeUnit(a, b) {
    return a < b ? -1 : 1;
}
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
export function canonicalJson(value) {
    if (value === null || value === undefined) {
        return "null";
    }
    if (Array.isArray(value)) {
        return `[${value.map((item) => canonicalJson(item)).join(",")}]`;
    }
    if (typeof value === "object") {
        const prototype = Object.getPrototypeOf(value);
        if (prototype !== Object.prototype && prototype !== null) {
            throw new TypeError("details may hold only plain objects, arrays and JSON values");
        }
        const fields = value;
        const keys = Object.keys(fields)
            .filter((key) => fields[key] !== undefined)
            .sort(byCodeUnit);
        const written = keys.map((key) => `${JSON.stringify(key)}:${canonicalJson(fields[key])}`);
        return `{${written.join(",")}}`;
    }
    if (!PLAIN_TYPES.has(typeof value)) {
        throw new TypeError("details may hold only plain objects, arrays and JSON values");
    }
    if (typeof value === "number" && !Number.isFinite(value)) {
        throw new TypeError("details may not hold NaN or Infinity");
    }
    return JSON.stringify(value);
}
/** Lowercase hex SHA-256 of `details` in canonical form. */
export function detailsDigest(details) {
    return createHash("sha256")
        .update(canonicalJson(details ?? {}), "utf8")
        .digest("hex");
}
function publicKeyFor(keys, kid) {
    if (Array.isArray(keys.keys)) {
        const found = keys.keys.find((key) => key.kid === kid && key.alg === "Ed25519");
        return found ? Buffer.from(found.public_key, "base64url") : null;
    }
    const raw = keys[kid];
    return raw instanceof Uint8Array ? raw : null;
}
function signatureHolds(signed, signature, key) {
    if (key.length !== 32) {
        return false;
    }
    // Any 32 bytes import as a key, and a bad signature verifies as false.
    const publicKey = createPublicKey({
        format: "jwk",
        key: {
            crv: "Ed25519",
            kty: "OKP",
            x: Buffer.from(key).toString("base64url"),
        },
    });
    const bytes = Buffer.from(signature, "base64url");
    return verify(null, Buffer.from(signed, "ascii"), publicKey, bytes);
}
function readClaims(payload) {
    try {
        const claims = JSON.parse(Buffer.from(payload, "base64url").toString("utf8"));
        return claims && typeof claims === "object"
            ? claims
            : null;
    }
    catch {
        return null;
    }
}
function amountProblem(claims, expected) {
    if (claims.amt === null) {
        return expected.amount === undefined
            ? null
            : "this approval states no amount";
    }
    if (expected.amount === undefined) {
        return "this approval has an amount limit: pass the amount you will move";
    }
    if ((expected.currency ?? "").toUpperCase() !== claims.cur) {
        return "currency differs";
    }
    return amountWithin(expected.amount, claims.amt)
        ? null
        : "amount is above what was approved";
}
function digestMatches(digest, details) {
    try {
        return digest === detailsDigest(details);
    }
    catch {
        return false;
    }
}
function bindingProblem(claims, expected) {
    if (claims.v !== 1) {
        return "not a VariantGate receipt";
    }
    if (claims.ws !== expected.workspace.toLowerCase()) {
        return "receipt is for another workspace";
    }
    if (claims.act !== expected.action) {
        return "receipt is for another action";
    }
    if (!digestMatches(claims.dig, expected.details)) {
        return "details differ from what was approved";
    }
    const amount = amountProblem(claims, expected);
    if (amount) {
        return amount;
    }
    if (expected.agentKey !== undefined &&
        claims.key !== expected.agentKey.toLowerCase()) {
        return "approved for another agent key";
    }
    return null;
}
function timeProblem(claims, now) {
    if (now > claims.exp + RECEIPT_CLOCK_SKEW_SECONDS) {
        return "receipt has expired";
    }
    if (claims.iat > now + RECEIPT_CLOCK_SKEW_SECONDS) {
        return "receipt is from the future";
    }
    return null;
}
/** The payload and signature of a well-formed receipt, or null. */
function splitReceipt(receipt) {
    const parts = typeof receipt === "string" ? receipt.split(".") : [];
    const [format, payload = "", signature = ""] = parts;
    const encoded = BASE64URL.test(payload) && BASE64URL.test(signature);
    return parts.length === 3 && format === FORMAT && encoded
        ? { payload, signature }
        : null;
}
/**
 * Checks `receipt` against what the tool is about to do. Act only on
 * `{ ok: true }`; otherwise refuse, and say `reason`.
 */
export function verifyReceipt(receipt, expected) {
    const split = splitReceipt(receipt);
    const claims = split && readClaims(split.payload);
    if (!(split && claims)) {
        return { ok: false, reason: "not a VariantGate receipt" };
    }
    const { payload, signature } = split;
    const key = publicKeyFor(expected.keys, String(claims.kid));
    if (!key) {
        return { ok: false, reason: "signed by an unknown key" };
    }
    if (!signatureHolds(`${FORMAT}.${payload}`, signature, key)) {
        return { ok: false, reason: "signature does not match" };
    }
    const now = expected.now ?? Math.floor(Date.now() / MS_PER_SECOND);
    const problem = bindingProblem(claims, expected) ?? timeProblem(claims, now);
    if (problem) {
        return { ok: false, reason: problem };
    }
    if (expected.seen?.has(claims.rid)) {
        return { ok: false, reason: "receipt was already used" };
    }
    expected.seen?.add(claims.rid);
    return { claims, ok: true };
}
