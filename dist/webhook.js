/**
 * Checking a signed webhook from VariantGate before trusting it.
 *
 * Messages are signed the Standard Webhooks way (standardwebhooks.com):
 * HMAC-SHA256 over `{webhook-id}.{webhook-timestamp}.{body}`, keyed with the
 * bytes of the secret after `whsec_`, sent as `v1,<base64>` in
 * `webhook-signature`. It uses Web Crypto, so it runs on Node 20+, Deno,
 * Bun and edge runtimes alike.
 *
 * A webhook is a notification, never a permission. Before an agent acts on
 * one, it reads its request (`ApprovalClient.check`) and acts only when
 * `allowed` is true: that read also applies an emergency stop that came
 * after the decision.
 */
/** How far a message's timestamp may be from now, in seconds. */
export const WEBHOOK_TOLERANCE_SECONDS = 5 * 60;
const SECRET_PREFIX = "whsec_";
const MS_PER_SECOND = 1000;
const WHOLE_NUMBER = /^\d+$/u;
/** The message did not come from VariantGate, or not recently. */
export class WebhookVerificationError extends Error {
    constructor(message) {
        super(message);
        this.name = "WebhookVerificationError";
    }
}
function header(headers, name) {
    let value;
    if (headers instanceof Headers) {
        value = headers.get(name);
    }
    else {
        const key = Object.keys(headers).find((k) => k.toLowerCase() === name);
        value = key === undefined ? undefined : headers[key];
    }
    const text = Array.isArray(value) ? value.join(" ") : value;
    if (!text) {
        throw new WebhookVerificationError(`the ${name} header is missing`);
    }
    return text;
}
function fromBase64(text) {
    try {
        return Uint8Array.from(atob(text), (char) => char.charCodeAt(0));
    }
    catch {
        return null;
    }
}
function signingKey(secret) {
    const raw = secret.startsWith(SECRET_PREFIX)
        ? fromBase64(secret.slice(SECRET_PREFIX.length))
        : null;
    if (!raw || raw.length === 0) {
        throw new WebhookVerificationError("the secret is not a signing secret (whsec_…)");
    }
    const algorithm = { hash: "SHA-256", name: "HMAC" };
    return crypto.subtle.importKey("raw", raw, algorithm, false, ["verify"]);
}
function checkTime(timestamp, options) {
    if (!WHOLE_NUMBER.test(timestamp)) {
        throw new WebhookVerificationError("the webhook-timestamp is not a time");
    }
    const now = (options.now ?? Date.now)() / MS_PER_SECOND;
    const tolerance = options.toleranceSeconds ?? WEBHOOK_TOLERANCE_SECONDS;
    if (Math.abs(now - Number(timestamp)) > tolerance) {
        throw new WebhookVerificationError("the webhook-timestamp is too far from now");
    }
}
/**
 * Checks that `body` was signed with `secret` within the last five minutes,
 * and returns the event it holds. Pass the body exactly as it arrived,
 * before any JSON parsing. Throws `WebhookVerificationError` otherwise.
 * Signatures are compared in constant time by Web Crypto's `verify`.
 */
export async function verifyWebhook(secret, headers, body, options = {}) {
    const id = header(headers, "webhook-id");
    const timestamp = header(headers, "webhook-timestamp");
    const signatures = header(headers, "webhook-signature");
    checkTime(timestamp, options);
    const key = await signingKey(secret);
    const bytes = typeof body === "string" ? new TextEncoder().encode(body) : body;
    const prefix = new TextEncoder().encode(`${id}.${timestamp}.`);
    const signed = new Uint8Array(prefix.length + bytes.length);
    signed.set(prefix);
    signed.set(bytes, prefix.length);
    const checks = signatures.split(" ").map((entry) => {
        const [version, encoded = ""] = entry.split(",", 2);
        const signature = version === "v1" ? fromBase64(encoded) : null;
        return signature
            ? crypto.subtle.verify("HMAC", key, signature, signed)
            : Promise.resolve(false);
    });
    if ((await Promise.all(checks)).includes(true)) {
        return JSON.parse(new TextDecoder().decode(bytes));
    }
    throw new WebhookVerificationError("no signature matches the message");
}
