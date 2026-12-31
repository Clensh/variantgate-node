# Human approval for Node.js agents

Ask before a tool acts. Review the proposed action in a browser or on your phone.
The JavaScript SDK, TypeScript declarations and CLI install together from GitHub.
Requires Node.js 20+ and npm. No runtime dependencies or install scripts.

## Install

Start in an empty directory on a computer you trust, with no existing VariantGate
login or `VARIANTGATE_KEY`. Run `npm init -y` and choose one install method.

**npm 12 or later** · Download [variantgate-agent-0.33.0.tgz](https://github.com/Clensh/variantgate-node/releases/download/v0.33.0/variantgate-agent-0.33.0.tgz)
into the project. Compare its SHA-256 with the [release checksum](https://github.com/Clensh/variantgate-node/releases/tag/v0.33.0)
before installing. This also works without Git or when npm reports `EALLOWGIT`.

```sh
npm install ./variantgate-agent-0.33.0.tgz
```

**npm with Git dependencies enabled** · If you have Git installed, use the tag directly.

```sh
npm install github:Clensh/variantgate-node#v0.33.0
```

## Try a denial

After installation succeeds, run these commands one at a time.

```sh
npx variantgate login --name node-github
npx variantgate demo
```

Login opens your browser. You can start as a guest. Check the computer name
and code before connecting. This saves an agent key on this computer.
Use a fresh workspace without automatic rules.

1. Choose **Deny** within two minutes. The command exits with code 1 and skips the greeting.
2. Run `npx variantgate demo` again. Approve without edits to see
   `Hello from VariantGate!` and a successful outcome in the inbox.
   An edited approval exits with code 3 and skips the greeting.

Each demo sends one real request. No model or payment service is involved.
Run `npx variantgate logout` to remove the saved key, then revoke **node-github**
under **Agents** in [your workspace](https://variantgate.com/login?from=node-github&utm_source=github&utm_medium=readme&utm_campaign=node_git).

## Gate a tool in your application

Save this as `ticket.mjs` in the same project. Create a separate key scoped to
`ticket.print` and supply it privately as `VARIANTGATE_KEY` to the process.
The SDK example reads only that environment variable. Keep the key out of chat,
source code and command arguments.

```js
import { ApprovalClient } from "@variantgate/agent";

const key = process.env.VARIANTGATE_KEY;
if (!key) throw new Error("Set VARIANTGATE_KEY first.");
const client = new ApprovalClient({
  agent: "node-ticket",
  apiUrl: "https://api.variantgate.com",
  key,
});

const ticket = "T-42";
await client.guard(
  { action: "ticket.print", summary: `Print ${ticket} in the terminal` },
  async () => {
    process.stdout.write(`${ticket}\n`);
  }
);
```

Run `node ticket.mjs`. Denying or changing the proposal rejects the promise
before it prints the ticket. An explicit approval or matching owner allow rule
can permit the original action. Only calls inside the callback are gated.
If reporting the outcome fails, the action may already have run. Check before retrying.

[SDK guide](https://variantgate.com/docs/sdk?utm_source=github&utm_medium=readme&utm_campaign=node_git)
· [TypeScript source and tests](https://github.com/Clensh/variantgate-agent/tree/v0.33.0/packages/agent)
· [MIT license](LICENSE)

Keep the local archive alongside your lockfile for repeat installs. With Git, the lockfile pins the resolved commit. To check the build,
compare `dist/` with `package/dist/` in the
[versioned SDK archive](https://variantgate.com/sdk/variantgate-agent-0.33.0.tgz).
