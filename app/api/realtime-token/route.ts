import { headers } from "next/headers";
import { auth } from "@/lib/better-auth/auth";
import { signRealtimeToken } from "@/lib/realtime/token";

// Issues a short-lived token the realtime server uses to identify the socket's user.
// The middleware skips /api, so the session is checked here.
export async function GET() {
    const session = await auth.api.getSession({ headers: await headers() });
    if (!session?.user) {
        return Response.json({ error: "Unauthorized" }, { status: 401 });
    }

    const secret = process.env.REALTIME_TOKEN_SECRET;
    if (!secret) {
        return Response.json({ error: "Realtime is not configured" }, { status: 500 });
    }

    return Response.json(
        { token: signRealtimeToken(session.user.id, secret) },
        { headers: { "Cache-Control": "no-store" } },
    );
}
