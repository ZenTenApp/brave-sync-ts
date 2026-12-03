/**
 * The browser build swaps ./node-dns.ts for ./node-dns.browser.ts through the
 * package.json "browser" field. These checks keep that swap safe: the mapping
 * names real files, the stub exports exactly what the Node.js module exports,
 * and the stub never attempts Tier 2.
 */
import { existsSync, readFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import * as nodeDns from "../src/sync/node-dns.js";
import * as browserDns from "../src/sync/node-dns.browser.js";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const pkg = JSON.parse(readFileSync(resolve(root, "package.json"), "utf8")) as {
  browser: Record<string, string>;
};

/** `./dist/sync/x.js` → absolute path of `src/sync/x.ts`, the file it is built from. */
function sourceOf(distPath: string): string {
  return resolve(root, distPath.replace(/^\.\/dist\//, "src/").replace(/\.js$/, ".ts"));
}

describe("browser replacement of the Node.js DNS tier", () => {
  it("maps the Node.js module to the stub, both built from existing sources", () => {
    expect(pkg.browser).toEqual({ "./dist/sync/node-dns.js": "./dist/sync/node-dns.browser.js" });
    for (const [from, to] of Object.entries(pkg.browser)) {
      expect(existsSync(sourceOf(from)), from).toBe(true);
      expect(existsSync(sourceOf(to)), to).toBe(true);
    }
  });

  it("exports the same names as the Node.js module", () => {
    expect(Object.keys(browserDns).sort()).toEqual(Object.keys(nodeDns).sort());
  });

  it("never attempts Tier 2", async () => {
    expect(await browserDns.resolveViaNodeDns("sync-v2.brave.com")).toBeNull();
    expect(
      await browserDns.httpsPostWithIp(new URL("https://sync-v2.brave.com/v2/command/"), {}, new Uint8Array(), "1.2.3.4"),
    ).toBeNull();
  });

  it("contains no Node.js module imports", () => {
    // Comments removed first: the stub's doc comment names the imports it avoids.
    const stub = readFileSync(resolve(root, "src/sync/node-dns.browser.ts"), "utf8")
      .replace(/\/\*[\s\S]*?\*\//g, "")
      .replace(/\/\/.*$/gm, "");
    expect(stub).not.toMatch(/import\s*\(|from\s+["'](node:)?(dns|https)/);
  });
});
