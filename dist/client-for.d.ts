/** The approvals client for the key this computer has, if it has one. */
import type { Io } from "./cli.js";
import { ApprovalClient } from "./client.js";
import { type KeyLookup } from "./credentials.js";
/**
 * The client for VARIANTGATE_KEY, or else the key `variantgate login` saved.
 * With `lenient`, a saved key that cannot be read counts as none.
 */
export declare function clientFor(io: Io, agent?: string, lenient?: boolean): Promise<ApprovalClient>;
/** The client for a key found, or the reason none was. */
export declare function clientOf(io: Io, found: KeyLookup, agent?: string): ApprovalClient;
