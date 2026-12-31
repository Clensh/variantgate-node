/** The real computer, for `bin.ts`: Node's file system, network and clock. */
import type { System } from "./command.js";
/** This computer, with `env` as the process sees it. */
export declare function nodeSystem(): System;
