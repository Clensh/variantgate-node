/**
 * The API's limits on a consequence preview, checked before a request is
 * sent. A preview is never cut to fit: a shortened diff or email would show
 * the person less than the action will do, so one that does not fit is
 * refused with the reason instead.
 */
import type { Preview } from "./types.js";
/** The most addresses in each of `to`, `cc` and `bcc`. */
export declare const MAX_RECIPIENTS = 50;
/** The most rows a records preview shows. */
export declare const MAX_PREVIEW_ROWS = 50;
/** The most columns a records preview has. */
export declare const MAX_PREVIEW_COLUMNS = 20;
/** Why the API would refuse `preview`, or `undefined` when it fits. */
export declare function previewProblem(preview: Preview): string | undefined;
