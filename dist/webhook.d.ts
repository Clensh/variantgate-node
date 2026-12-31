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
export declare const WEBHOOK_TOLERANCE_SECONDS: number;
/** What a request event says. The fields have the API's names. */
export interface WebhookRequestData {
    action: string;
    agent: string;
    amount: string | null;
    approved_amount: string | null;
    approved_summary: string | null;
    by_rule: boolean;
    changed: boolean;
    created_at: string;
    currency: string | null;
    decided_at: string | null;
    decided_by: string | null;
    decision_note: string | null;
    expires_at: string;
    key_name: string | null;
    outcome: "succeeded" | "failed" | null;
    outcome_note: string | null;
    request_id: string;
    rule_id: string | null;
    status: "pending" | "approved" | "denied" | "expired" | "withdrawn";
    summary: string;
    /** The request in the inbox, when the server knows the website's address. */
    url?: string;
}
/** One event, as checked and parsed by `verifyWebhook`. */
export type WebhookEvent = {
    data: WebhookRequestData;
    id: string;
    timestamp: string;
    type: "request.waiting" | "request.approved" | "request.denied" | "request.expired" | "request.withdrawn" | "request.outcome";
    workspace_id: string;
} | {
    data: {
        endpoint_id: string;
        message: string;
    };
    id: string;
    timestamp: string;
    type: "webhook.test";
    workspace_id: string;
};
/** The message did not come from VariantGate, or not recently. */
export declare class WebhookVerificationError extends Error {
    constructor(message: string);
}
/** Request headers: a `Headers`, or a plain object such as Node's. */
export type WebhookHeaders = Headers | Record<string, string | string[] | undefined>;
export interface VerifyWebhookOptions {
    /** The clock in milliseconds, for tests. Defaults to `Date.now`. */
    now?: () => number;
    /** Defaults to five minutes. */
    toleranceSeconds?: number;
}
/**
 * Checks that `body` was signed with `secret` within the last five minutes,
 * and returns the event it holds. Pass the body exactly as it arrived,
 * before any JSON parsing. Throws `WebhookVerificationError` otherwise.
 * Signatures are compared in constant time by Web Crypto's `verify`.
 */
export declare function verifyWebhook(secret: string, headers: WebhookHeaders, body: string | Uint8Array, options?: VerifyWebhookOptions): Promise<WebhookEvent>;
