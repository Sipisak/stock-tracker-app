import { test } from "node:test";
import assert from "node:assert/strict";
import { signRealtimeToken, verifyRealtimeToken } from "@/lib/realtime/token";

const SECRET = "test-secret";

test("valid token returns the user id", () => {
    assert.equal(verifyRealtimeToken(signRealtimeToken("user-123", SECRET), SECRET), "user-123");
});

test("token signed with another secret is rejected", () => {
    assert.equal(verifyRealtimeToken(signRealtimeToken("user-123", "other-secret"), SECRET), null);
});

test("forged userId in the payload is rejected", () => {
    const [header, , signature] = signRealtimeToken("user-123", SECRET).split(".");
    const forged = Buffer.from(JSON.stringify({ sub: "victim", exp: 9999999999 })).toString("base64url");
    assert.equal(verifyRealtimeToken(`${header}.${forged}.${signature}`, SECRET), null);
});

test("expired token is rejected", () => {
    assert.equal(verifyRealtimeToken(signRealtimeToken("user-123", SECRET, -1), SECRET), null);
});

test("alg=none and malformed tokens are rejected", () => {
    const none = Buffer.from(JSON.stringify({ alg: "none", typ: "JWT" })).toString("base64url");
    const payload = Buffer.from(JSON.stringify({ sub: "victim", exp: 9999999999 })).toString("base64url");
    for (const token of [`${none}.${payload}.`, `${none}.${payload}.x`, "garbage", "", undefined, 42, { userId: "victim" }]) {
        assert.equal(verifyRealtimeToken(token, SECRET), null);
    }
});

test("truncated signature is rejected without throwing", () => {
    const token = signRealtimeToken("user-123", SECRET);
    assert.equal(verifyRealtimeToken(token.slice(0, -5), SECRET), null);
});

test("empty secret never verifies", () => {
    assert.throws(() => signRealtimeToken("user-123", ""));
    assert.equal(verifyRealtimeToken(signRealtimeToken("user-123", SECRET), ""), null);
});
