/** This package's version and the command that runs exactly it. */
/** Kept equal to package.json's version by a test. */
export declare const VERSION = "0.33.0";
/** The hosted website, which serves the package until it is on npm. */
export declare const PACKAGE_SITE = "https://variantgate.com";
/**
 * `npx` with this exact version. npx keeps whatever a URL gave it the first
 * time, so a URL that always means "the newest" would go on running an old
 * copy on any computer that ran it before.
 */
export declare const NPX_COMMAND = "npx -y https://variantgate.com/sdk/variantgate-agent-0.33.0.tgz";
