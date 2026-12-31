/**
 * Which command to tell a person to type. A run through npx has no
 * `variantgate` on the PATH, so messages name the npx form instead, and a
 * plugin's bundled runner (scripts/build-hook-runner.mjs) names itself.
 */
import type { Io } from "./cli.js";
/** Whether this run came through npx, so `variantgate` is not on the PATH. */
export declare function ranThroughNpx(io: Io): boolean;
/**
 * The command to type next: the plugin's own runner when this is one, so
 * nothing is downloaded; the npx form when this run came through npx,
 * where `variantgate` is not on the PATH, and the API is the hosted one,
 * whose website serves the package.
 */
export declare function commandName(io: Io, apiUrl: string): string;
/** `text` with `variantgate login` named as the command that works here. */
export declare function withLoginCommand(io: Io, apiUrl: string, text: string): string;
