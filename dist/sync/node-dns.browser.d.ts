/**
 * Browser build of ./node-dns.ts, swapped in by the package.json "browser"
 * field.
 *
 * Browsers have no `dns` or `https` modules and cannot choose which IP a
 * fetch() connects to, so Tier 2 is unavailable there. The Node.js module
 * already returns null outside Node.js at runtime; this stub gives the same
 * answer without shipping its dynamic `import("dns/promises")` and
 * `import("https")` in the bundle. MV3 extension service workers, for example,
 * reject dynamic import() outright, and dead Node.js code in a shipped bundle
 * makes review harder. Tier 3 (a caller-supplied NetworkAdapter) still runs.
 */
/** Tier 2 is Node.js-only: always null in a browser. */
export declare function resolveViaNodeDns(_hostname: string): Promise<string | null>;
/** Tier 2 is Node.js-only: always null in a browser. */
export declare function httpsPostWithIp(_url: URL, _headers: Record<string, string>, _body: Uint8Array, _ip: string): Promise<{
    status: number;
    data: Uint8Array;
} | null>;
//# sourceMappingURL=node-dns.browser.d.ts.map