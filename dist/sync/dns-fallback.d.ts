/**
 * Runtime-neutral DNS fallback helpers, used in every environment.
 *
 *   detectRuntime() — which JavaScript runtime this is
 *   isDnsError()    — detects DNS-related errors from fetch(), which decides
 *                     whether the Tier 2 and Tier 3 fallbacks are tried
 *
 * The Node.js-only Tier 2 bypass lives in ./node-dns.ts. It is kept in its own
 * module so browser bundlers can replace it with ./node-dns.browser.ts through
 * the package.json "browser" field, leaving no `dns` or `https` imports in a
 * browser bundle.
 */
/** Detected JavaScript runtime environment. */
export type RuntimeEnv = "node" | "browser" | "react-native" | "unknown";
/**
 * Detect the current JavaScript runtime environment.
 *
 * Detection order matters — React Native also exposes `navigator`, so we
 * check it before the generic browser check:
 *
 *   1. React Native — navigator.product === "ReactNative"
 *   2. Node.js      — process.versions.node exists, no window
 *   3. Browser      — window and document both exist
 *   4. Unknown      — none of the above matched
 */
export declare function detectRuntime(): RuntimeEnv;
/**
 * Returns true if the error looks like a DNS resolution failure.
 *
 * Node.js fetch() wraps the underlying dns error in a cause chain:
 *   TypeError: fetch failed
 *     cause: Error: getaddrinfo ENOTFOUND sync-v2.brave.com
 *
 * @param err - Error to inspect
 */
export declare function isDnsError(err: unknown): boolean;
//# sourceMappingURL=dns-fallback.d.ts.map