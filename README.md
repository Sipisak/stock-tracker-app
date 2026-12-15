# Signalist — stock tracker with realtime price alerts

A stock market app built with Next.js, Better Auth, MongoDB and Inngest: search stocks, keep a watchlist, view company charts, and get notified in realtime (and by email) when a price alert fires.

## Credits

This project started from the **Signalist** stock market app course by [JavaScript Mastery](https://www.youtube.com/@javascriptmastery) ([video](https://youtu.be/gu4pafNCXng), [original repository](https://github.com/adrianhajdin/signalist_stock-tracker-app)). The first commit in this repository is the course code.

**From the course:** the Next.js app shell and UI (Shadcn, Tailwind), email/password sign-in with Better Auth, stock search, the watchlist, stock detail pages with TradingView widgets, and the Inngest workflows for the sign-up welcome email and the AI (Gemini) news summary.

**What I built on top of it:**

- **Price alerts** — create, edit, enable/disable and delete alerts per stock (absolute price or percent move, above/below, with a cooldown), plus an alert history view. MongoDB models for alerts, alert events and notification attempts.
- **Alert engine** — threshold-crossing and percent-move evaluation with cooldowns, and an atomic database update that prevents the same alert from firing twice (`lib/alerts/`).
- **Realtime server** (`realtime-server/`) — a separate Node.js service that streams trades from the Finnhub WebSocket API, keeps its symbol subscriptions in sync with the enabled alerts, evaluates alerts on every trade and pushes fired alerts to the user's browser over Socket.IO. Sockets are authenticated with a short-lived token issued by the Next.js app.
- **Alert notifications** — Inngest workflow that emails the user when an alert fires (with retries), and a weekly cron job that cleans up old alert events. The news summary was changed from daily to weekly.
- **Microsoft sign-in** (Microsoft 365 / Entra ID via Better Auth) and a forgot-password flow.

## Tech stack

[Next.js](https://nextjs.org/), [TypeScript](https://www.typescriptlang.org/), [Better Auth](https://www.better-auth.com/), [MongoDB](https://www.mongodb.com/) with Mongoose, [Inngest](https://www.inngest.com/), [Socket.IO](https://socket.io/), [Finnhub](https://finnhub.io/), [Nodemailer](https://nodemailer.com/), [Gemini](https://ai.google.dev/), [Shadcn](https://ui.shadcn.com/) and [Tailwind CSS](https://tailwindcss.com/).

## Running it locally

Prerequisites: Node.js, npm and a MongoDB database. You need API keys for Finnhub and Gemini, and an Azure app registration if you want Microsoft sign-in.

```bash
git clone https://github.com/Sipisak/stock-tracker-app.git
cd stock-tracker-app
npm install
```

Create `.env` in the project root:

```env
NODE_ENV=development

MONGODB_URI=
BETTER_AUTH_SECRET=
BETTER_AUTH_URL=http://localhost:3000
MICROSOFT_CLIENT_ID=
MICROSOFT_CLIENT_SECRET=

NEXT_PUBLIC_FINNHUB_API_KEY=
GEMINI_API_KEY=
NODEMAILER_EMAIL=
NODEMAILER_PASSWORD=

# Realtime server
NEXT_PUBLIC_WS_URL=http://localhost:4001
# Shared with realtime-server/.env; generate with: openssl rand -base64 32
REALTIME_TOKEN_SECRET=
```

Create `realtime-server/.env`:

```env
PORT=4001
MONGODB_URI=
FINNHUB_API_KEY=
# The only browser origin allowed to connect; the server refuses to start without it
NEXT_PUBLIC_APP_URL=http://localhost:3000
# Same value as in the root .env
REALTIME_TOKEN_SECRET=
```

Run the app, Inngest and the realtime server (each in its own terminal):

```bash
npm run dev
npx inngest-cli@latest dev
cd realtime-server && npm install && npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

The realtime server's token check has a small self-test: `cd realtime-server && npm test`.
