/** Comparing decimal money strings without floating point. */
/**
 * True when `amount` is at most `limit`. Anything that is not a plain
 * non-negative decimal is never within.
 */
export declare function amountWithin(amount: string, limit: string): boolean;
