# LINE Chatbot Next.js MCP Boilerplate

Next.js App Router boilerplate for a LINE chatbot. It includes a LINE webhook endpoint, sample reply handlers, a shadcn/ui setup status page, and an MCP configuration example for `@line/line-bot-mcp-server`.

## Requirements

- Node.js v22 or newer
- LINE Official Account
- LINE Messaging API channel
- Channel access token
- Channel secret

## Setup

```bash
npm install
cp .env.example .env
npm run dev
```

Fill `.env` with:

```dotenv
LINE_CHANNEL_ACCESS_TOKEN=your_channel_access_token
LINE_CHANNEL_SECRET=your_channel_secret
DESTINATION_USER_ID=optional_user_id_for_mcp_push_examples
PORT=3000
```

Open `http://localhost:3000` to check setup readiness.

## LINE Webhook

The webhook endpoint is:

```txt
POST /api/line/webhook
```

For local development, expose your local server with a tunnel such as ngrok or cloudflared, then configure the LINE Developers console webhook URL:

```txt
https://your-tunnel.example.com/api/line/webhook
```

The route verifies `x-line-signature` before handling events.

## MCP Server

This project includes `mcp/line-bot.json.example` for `@line/line-bot-mcp-server`.

Copy the example into your MCP-capable client configuration and provide:

- `CHANNEL_ACCESS_TOKEN`
- `DESTINATION_USER_ID` for push-message examples

The MCP server is used by agents for outbound LINE actions such as push messages, broadcast messages, profile lookup, quota checks, flex messages, and rich menu operations.

## Scripts

```bash
npm run dev
npm run build
npm test
```

## Project Structure

```txt
app/api/health/route.ts
app/api/line/webhook/route.ts
app/page.tsx
components/ui
lib/utils.ts
src/env.ts
src/line/client.ts
src/line/handlers.ts
src/line/messages.ts
mcp/line-bot.json.example
```

## Deployment Notes

Set the same environment variables in your hosting provider. After deployment, configure the LINE webhook URL to:

```txt
https://your-domain.example.com/api/line/webhook
```
