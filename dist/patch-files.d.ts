/**
 * The files a long tool argument names, read before it is cut, so the
 * person deciding and the API's self-edit guard see every file a patch or
 * a long command touches, not only those in its first thousand characters.
 */
/**
 * The words of `text` that look like paths: a dot or a slash, no flag, no
 * web address.
 */
export declare function pathWords(text: string): string[];
/**
 * The files a cut argument names, at most 50, each once: the files a patch
 * in it changes, then every word that looks like a path.
 */
export declare function cutPaths(text: string): string[];
/** The files `text` names as a patch, at most 50, each once. */
export declare function patchedFiles(text: string): string[];
