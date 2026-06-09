# LINE Chatbot Next.js MCP Boilerplate Design

## Goal

Create a reusable Next.js boilerplate for a LINE chatbot that supports both incoming LINE webhook events and agent-driven outbound LINE actions through the `line/line-bot-mcp-server` package.

The project should be easy to run locally, easy to deploy, and clear enough for another developer to extend without reading every file.

## Scope

The boilerplate will include:

- A Next.js App Router application written in TypeScript.
- A LINE webhook route for receiving and replying to LINE events.
- A health route for deployment checks.
- A small status page that shows setup readiness.
- Environment validation for required LINE credentials.
- A sample MCP config for `@line/line-bot-mcp-server`.
- Documentation for local development, webhook setup, tunnel setup, and MCP usage.
- Focused tests for reusable handler logic and health behavior.

The boilerplate will not include:

- A full AI chat agent implementation.
- Database persistence.
- User account authentication.
- Production observability beyond basic logging and health checks.
- Rich menu authoring UI.

## Architecture

The app uses Next.js App Router. Incoming LINE webhook requests are handled by `app/api/line/webhook/route.ts`. The route verifies the LINE signature, parses webhook events, and delegates event-specific behavior to functions in `src/line/handlers.ts`.

LINE SDK setup lives in `src/line/client.ts` so API route code does not need to know how credentials are loaded. Message construction lives in `src/line/messages.ts` so handlers stay focused on behavior.

Environment parsing lives in `src/env.ts`. Required credentials are `LINE_CHANNEL_ACCESS_TOKEN` and `LINE_CHANNEL_SECRET`. `DESTINATION_USER_ID` is optional and is mainly used by MCP examples for push-message workflows.

The MCP integration is represented by `mcp/line-bot.json.example` and README instructions. The MCP server is not embedded inside the Next.js runtime. Instead, developers configure their agent or MCP-capable client to run `@line/line-bot-mcp-server` separately with the same LINE access token.

## Components

- `app/api/line/webhook/route.ts`: Receives LINE webhook requests, verifies signatures, returns LINE-compatible responses, and calls event handlers.
- `app/api/health/route.ts`: Returns a JSON health payload for local and deployment checks.
- `app/page.tsx`: Shows setup readiness and concise operational status.
- `src/env.ts`: Loads and validates environment variables.
- `src/line/client.ts`: Creates LINE Messaging API clients and exposes webhook validation helpers.
- `src/line/handlers.ts`: Handles message, follow, and postback events.
- `src/line/messages.ts`: Builds reusable LINE message payloads.
- `mcp/line-bot.json.example`: Shows how to configure `@line/line-bot-mcp-server`.
- `.env.example`: Documents required and optional environment variables.
- `README.md`: Explains setup, local development, webhook registration, deployment notes, and MCP usage.

## Data Flow

1. A LINE user sends an event to the bot.
2. LINE Platform sends a POST request to `/api/line/webhook`.
3. The route verifies `x-line-signature` using `LINE_CHANNEL_SECRET`.
4. The route parses webhook events and calls `handleLineEvent`.
5. Message events get a simple reply through the LINE Messaging API.
6. Follow and postback events return starter responses.
7. Agent-driven outbound actions use the separate MCP server configuration.

## MCP Usage

The MCP example will configure `@line/line-bot-mcp-server` with:

- `CHANNEL_ACCESS_TOKEN`
- Optional `DESTINATION_USER_ID`

This lets MCP-capable agents call LINE Messaging API tools such as push messages, broadcast messages, profile lookups, quota checks, flex messages, and rich menu operations. The exact available tool set depends on the MCP server package version.

## Error Handling

The webhook route rejects invalid signatures with `401`.

Malformed requests return a clear JSON error and an appropriate status code.

Handler errors are logged and return a safe response so LINE does not receive unnecessary implementation details.

Environment errors are surfaced early through validation, and the status page shows whether required values are present without exposing secret values.

## Testing

Tests should cover:

- Health route response shape.
- Environment validation behavior.
- Event handler behavior for text, follow, and unsupported events.
- Webhook signature validation through a small focused unit test if the SDK helper is practical to exercise.

## Acceptance Criteria

- `npm run dev` starts the Next.js app.
- `/api/health` returns a JSON health response.
- `/api/line/webhook` verifies LINE signatures before handling requests.
- Text messages receive a sample LINE reply.
- `.env.example` includes all required and optional LINE values.
- `mcp/line-bot.json.example` shows how to run `@line/line-bot-mcp-server`.
- README documents LINE webhook setup and MCP setup.
- Tests pass where the local environment supports dependency installation.
