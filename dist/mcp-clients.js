/**
 * The MCP clients whose settings file `variantgate setup` can rewrite, so
 * each server they start runs behind `variantgate mcp-proxy`.
 */
import { join } from "node:path";
import { ranThroughNpx } from "./command-name.js";
import { installed } from "./setup-program.js";
import { PACKAGE_SITE, VERSION } from "./version.js";
export const MCP_CLIENTS = ["claude-desktop", "vscode", "mcp"];
/** The folder desktop apps keep their settings in, on macOS and Linux. */
function appFolder({ env, home, platform }) {
    if (platform === "darwin") {
        return join(home, "Library", "Application Support");
    }
    return env.XDG_CONFIG_HOME || join(home, ".config");
}
export const MCP_CLIENT_INFO = {
    "claude-desktop": {
        key: "mcpServers",
        name: "Claude Desktop",
        next: "Quit Claude Desktop completely (not only its window) and open it again.",
        path: (system) => join(appFolder(system), "Claude", "claude_desktop_config.json"),
    },
    mcp: {
        name: "your MCP client",
        next: "Restart your MCP client, or its MCP servers.",
    },
    vscode: {
        key: "servers",
        name: "VS Code",
        next: "In VS Code, restart each server from the MCP: List Servers command, or reload the window.",
        path: (system) => join(appFolder(system), "Code", "User", "mcp.json"),
    },
};
export function isMcpClient(value) {
    return MCP_CLIENTS.includes(value);
}
/**
 * What the client starts in the server's place: the installed `variantgate`
 * by its absolute path when this is it, else this exact version through npx.
 */
export async function proxyCommand(io) {
    const path = ranThroughNpx(io) ? undefined : await installed(io);
    if (path) {
        return { command: path, prefix: [] };
    }
    return {
        command: "npx",
        prefix: ["-y", `${PACKAGE_SITE}/sdk/variantgate-agent-${VERSION}.tgz`],
    };
}
