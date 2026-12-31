/** How the API's answers become errors, for every call this package makes. */
import { ApprovalApiError } from "./errors.js";
/** The error for an API that could not be reached at all. */
export declare function unreachable(cause: unknown): ApprovalApiError;
/** The error for a refusal, from the API's error body and status. */
export declare function refusal(json: unknown, status: number): ApprovalApiError;
