/**
 * Sub-agent runs: an agent that hands part of its task to a sub-agent links
 * the sub-agent's run below its own. The family is then weighed as one:
 * what any run of it read counts for the trifecta guard, each request
 * answers to the plans above it too, and stopping a run stops the runs
 * below it. A link is locked once made and never approves anything.
 */
import { ApprovalApiError } from "./errors.js";
import { runId } from "./run.js";
/** `value` as a run id, or a refusal naming `what` when nothing is left. */
function checkedRun(value, what) {
    const id = runId(value);
    if (id === undefined) {
        throw new ApprovalApiError(`${what} needs a run id`, "invalid_request", 0);
    }
    return id;
}
/** The path that links `run` below its parent. */
export function linkPath(run) {
    return `/v1/runs/${encodeURIComponent(checkedRun(run, "the sub-agent"))}/parent`;
}
/** The body the API takes: the parent's run id. */
export function linkBody(parent) {
    return { parent: checkedRun(parent, "the parent") };
}
