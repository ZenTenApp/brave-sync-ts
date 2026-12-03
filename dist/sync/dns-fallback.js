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
export function detectRuntime() {
    // React Native: navigator is defined and product is "ReactNative"
    if (typeof navigator !== "undefined" &&
        navigator.product === "ReactNative") {
        return "react-native";
    }
    // Node.js: process.versions.node exists and there is no browser window
    if (typeof process !== "undefined" &&
        typeof process.versions?.node === "string" &&
        typeof window === "undefined") {
        return "node";
    }
    // Browser: both window and document are present
    if (typeof window !== "undefined" && typeof document !== "undefined") {
        return "browser";
    }
    return "unknown";
}
// ---------------------------------------------------------------------------
// DNS error detection
// ---------------------------------------------------------------------------
/**
 * Returns true if the error looks like a DNS resolution failure.
 *
 * Node.js fetch() wraps the underlying dns error in a cause chain:
 *   TypeError: fetch failed
 *     cause: Error: getaddrinfo ENOTFOUND sync-v2.brave.com
 *
 * @param err - Error to inspect
 */
export function isDnsError(err) {
    if (!(err instanceof Error))
        return false;
    const DNS_RE = /EAI_AGAIN|EAI_NONAME|ENOTFOUND/i;
    if (DNS_RE.test(err.message))
        return true;
    // Check cause chain (Node.js fetch wraps the real error in err.cause)
    if (err.cause instanceof Error && DNS_RE.test(err.cause.message))
        return true;
    // Also check the error code if present (Node.js system errors)
    const code = err.code ?? err.cause?.code;
    if (code && DNS_RE.test(code))
        return true;
    // React Native (Hermes) throws "Network request failed" for all network-level
    // errors including DNS failures — it does not expose POSIX error codes.
    // Treat this as a DNS/network error so Tier 3 (NetworkAdapter) is attempted.
    if (/Network request failed/i.test(err.message))
        return true;
    return false;
}
//# sourceMappingURL=dns-fallback.js.map