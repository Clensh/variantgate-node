/** Writing a file so that a half-written one never takes the place of a good one. */
import type { System } from "./command.js";
/**
 * Writes `text` to a new file next to `path`, readable only as `mode` says,
 * then moves it over `path`. Makes the folder, private, if it is missing.
 */
export declare function replaceFile(system: System, path: string, text: string, mode: number): Promise<void>;
