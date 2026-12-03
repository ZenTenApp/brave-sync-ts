/**
 * Tier 2 DNS fallback for Node.js: bypasses the OS resolver when it fails
 * (e.g. an ISP blocking sync-v2.brave.com).
 *
 *   resolveViaNodeDns() — queries 8.8.8.8:53 directly via Node.js dns.Resolver
 *   httpsPostWithIp()   — sends an HTTPS POST using a pre-resolved IP while
 *                         keeping the original hostname for TLS SNI
 *
 * Browser bundlers (esbuild, webpack, Vite, Metro) replace this module with
 * ./node-dns.browser.ts through the package.json "browser" field. Keep the two
 * modules' exports in step: test/node-dns-browser.test.ts checks them.
 */
/**
 * Resolve a hostname by querying a public DNS server (8.8.8.8:53) directly
 * using Node.js's built-in `dns` module with a custom Resolver.
 *
 * Only runs in Node.js — returns `null` immediately in browser or React Native
 * environments. Also returns `null` if all public DNS servers fail.
 *
 * @param hostname - Hostname to resolve
 * @returns Resolved IPv4 address, or null if unavailable/failed
 */
export declare function resolveViaNodeDns(hostname: string): Promise<string | null>;
/**
 * Send an HTTPS POST request using Node.js's `https` module with a custom
 * `lookup` function that returns a pre-resolved IP address.
 *
 * This bypasses the OS DNS resolver while keeping the original hostname for
 * TLS SNI — exactly what `curl --connect-to` does.
 *
 * Returns `null` if the `https` module is unavailable (not in Node.js).
 *
 * @param url     - Target URL (hostname used for TLS SNI, path, query)
 * @param headers - Request headers
 * @param body    - Request body bytes
 * @param ip      - Pre-resolved IP address to connect to
 * @returns Response status + body bytes, or null if https module unavailable
 */
export declare function httpsPostWithIp(url: URL, headers: Record<string, string>, body: Uint8Array, ip: string): Promise<{
    status: number;
    data: Uint8Array;
} | null>;
//# sourceMappingURL=node-dns.d.ts.map