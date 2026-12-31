/**
 * Run plans: a run says at its start which actions it will take, each at
 * most so many times. The plan is locked once declared, so text the agent
 * reads later cannot widen it. Anything the run asks that is off the plan
 * waits for a person whatever the rules say. A plan never approves
 * anything.
 */
import type { PlanRequest, RunPlan } from "./types.js";
/** The path of `run`'s plan. Throws when there is no run to plan. */
export declare function planPath(run: string | undefined): string;
/** The body the API takes: only the fields it knows. */
export declare function planBody(plan: PlanRequest): PlanRequest;
/**
 * The plan (or link), or `null` when the API answers 404: the run has none,
 * or, when declaring, the server is older than run plans (or links). The run then goes on under
 * the workspace's rules alone, which is no less cautious than before.
 */
export declare function planOrNull<T = RunPlan>(read: Promise<T>): Promise<T | null>;
