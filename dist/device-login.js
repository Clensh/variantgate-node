/**
 * The two calls `variantgate login` makes. Neither uses an agent key: the
 * device code, which only this computer holds, collects the new key once.
 */
import { ApprovalApiError } from "./errors.js";
import { refusal, unreachable } from "./http.js";
const TOO_MANY_REQUESTS = 429;
const MS_PER_SECOND = 1000;
/** The API is busy: ask again later, after `retryAfterMs` if it said. */
export class BusyError extends ApprovalApiError {
    retryAfterMs;
    constructor(refused, retryAfterMs) {
        super(refused.message, refused.code, refused.status, { cause: refused });
        this.name = "BusyError";
        this.retryAfterMs = retryAfterMs;
    }
}
/** Starts a login for the computer called `name`. */
export function startLogin(send, apiUrl, name) {
    return post(send, `${apiUrl}/v1/device-logins`, { name });
}
/** Asks whether the login has been decided, and collects the key if so. */
export function collectLogin(send, apiUrl, deviceCode) {
    return post(send, `${apiUrl}/v1/device-logins/token`, {
        device_code: deviceCode,
    });
}
async function post(send, url, body) {
    let response;
    try {
        response = await send(url, {
            body: JSON.stringify(body),
            headers: { "content-type": "application/json" },
            method: "POST",
        });
    }
    catch (error) {
        throw unreachable(error);
    }
    const json = await response.json().catch(() => null);
    if (response.status === TOO_MANY_REQUESTS) {
        const after = parseRetryAfter(response.headers.get("retry-after"));
        throw new BusyError(refusal(json, response.status), after);
    }
    if (!response.ok) {
        throw refusal(json, response.status);
    }
    return json;
}
/** A `Retry-After` in seconds, as milliseconds; a date or nonsense is ignored. */
function parseRetryAfter(header) {
    const seconds = Number(header ?? "");
    return header && Number.isFinite(seconds) && seconds >= 0
        ? seconds * MS_PER_SECOND
        : undefined;
}
