/**
 * What the API answers about the MCP tools the approval proxy reports, and
 * how a report is split to fit its limits.
 */
/** The most tools the API takes in one report. */
export const MAX_REPORT_TOOLS = 300;
/** The API refuses a definition over 32 KiB; a little is kept spare. */
export const MAX_DEFINITION_BYTES = 31 * 1024;
/** Under the API's 960 KiB for one report. */
export const MAX_REPORT_BYTES = 900 * 1024;
/** Whether `value` is a tool with a usable name. */
export function isNamedTool(value) {
    if (typeof value !== "object" || value === null || Array.isArray(value)) {
        return false;
    }
    const { name } = value;
    return typeof name === "string" && name !== "" && [...name].length <= 200;
}
const encoder = new TextEncoder();
function sizeOf(tool) {
    return encoder.encode(JSON.stringify(tool)).length;
}
/**
 * The tools the API can be asked about, split into reports that fit its
 * limits, and the names it cannot be asked about: too large, unnamed or
 * listed twice. Those stay hidden.
 */
export function batches(tools) {
    const named = tools.filter(isNamedTool);
    const counts = new Map();
    for (const tool of named) {
        counts.set(tool.name, (counts.get(tool.name) ?? 0) + 1);
    }
    const refused = new Set();
    const out = [];
    let current = [];
    let bytes = 0;
    for (const tool of named) {
        const size = sizeOf(tool);
        if ((counts.get(tool.name) ?? 0) > 1 || size > MAX_DEFINITION_BYTES) {
            refused.add(tool.name);
            continue;
        }
        if (current.length >= MAX_REPORT_TOOLS || bytes + size > MAX_REPORT_BYTES) {
            out.push(current);
            current = [];
            bytes = 0;
        }
        current.push(tool);
        bytes += size;
    }
    if (current.length > 0) {
        out.push(current);
    }
    return { batches: out, refused: [...refused] };
}
