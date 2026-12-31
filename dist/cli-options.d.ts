import type { parseArgs } from "node:util";
import type { ApprovalRequest } from "./types.js";
export declare const OPTIONS: {
    readonly action: {
        readonly type: "string";
    };
    readonly agent: {
        readonly type: "string";
    };
    readonly amount: {
        readonly type: "string";
    };
    readonly currency: {
        readonly type: "string";
    };
    readonly details: {
        readonly type: "string";
    };
    readonly file: {
        readonly type: "string";
    };
    readonly json: {
        readonly type: "boolean";
    };
    readonly "look-only": {
        readonly multiple: true;
        readonly type: "string";
    };
    readonly name: {
        readonly type: "string";
    };
    readonly "no-browser": {
        readonly type: "boolean";
    };
    readonly note: {
        readonly type: "string";
    };
    readonly "pin-tools": {
        readonly type: "boolean";
    };
    readonly print: {
        readonly type: "boolean";
    };
    readonly run: {
        readonly type: "string";
    };
    readonly summary: {
        readonly type: "string";
    };
    readonly timeout: {
        readonly type: "string";
    };
    readonly undo: {
        readonly type: "boolean";
    };
    readonly wait: {
        readonly type: "string";
    };
};
export declare const MS_PER_SECOND = 1000;
export type Values = ReturnType<typeof parseArgs<{
    options: typeof OPTIONS;
}>>["values"];
/** The request the options describe. */
export declare function requestFrom(values: Values): ApprovalRequest;
export declare function seconds(text: string | undefined): number;
