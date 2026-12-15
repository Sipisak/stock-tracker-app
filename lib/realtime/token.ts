import { createHmac, timingSafeEqual } from "node:crypto";

// Short-lived HS256 JWT that the Next.js app issues to a signed-in user and the
// realtime server verifies on the socket handshake. Shared secret: REALTIME_TOKEN_SECRET.

const HEADER = Buffer.from(JSON.stringify({ alg: "HS256", typ: "JWT" })).toString("base64url");

function sign(data: string, secret: string) {
    return createHmac("sha256", secret).update(data).digest("base64url");
}

export function signRealtimeToken(userId: string, secret: string, ttlSeconds = 60) {
    if (!secret) throw new Error("Realtime token secret is missing");
    const exp = Math.floor(Date.now() / 1000) + ttlSeconds;
    const payload = Buffer.from(JSON.stringify({ sub: userId, exp })).toString("base64url");
    return `${HEADER}.${payload}.${sign(`${HEADER}.${payload}`, secret)}`;
}

/** Returns the userId for a valid, unexpired token signed with `secret`, otherwise null. */
export function verifyRealtimeToken(token: unknown, secret: string): string | null {
    if (!secret || typeof token !== "string") return null;

    const [header, payload, signature, ...rest] = token.split(".");
    // Only accept our exact header, so no alg switching ("none", RS256, ...).
    if (rest.length || header !== HEADER || !payload || !signature) return null;

    const expected = Buffer.from(sign(`${header}.${payload}`, secret));
    const actual = Buffer.from(signature);
    if (actual.length !== expected.length || !timingSafeEqual(actual, expected)) return null;

    try {
        const { sub, exp } = JSON.parse(Buffer.from(payload, "base64url").toString());
        if (typeof sub !== "string" || !sub || typeof exp !== "number") return null;
        if (exp <= Math.floor(Date.now() / 1000)) return null;
        return sub;
    } catch {
        return null;
    }
}
