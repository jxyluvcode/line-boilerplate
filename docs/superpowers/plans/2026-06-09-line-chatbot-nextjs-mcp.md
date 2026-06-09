# LINE Chatbot Next.js MCP Boilerplate Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build a Next.js App Router boilerplate for a LINE chatbot with webhook handling and MCP configuration for `@line/line-bot-mcp-server`.

**Architecture:** The Next.js app owns incoming webhook traffic and immediate LINE replies. LINE-specific behavior is isolated under `src/line`, environment validation is centralized in `src/env.ts`, and MCP usage is documented/configured as a separate agent-facing runtime rather than embedded in the web app.

**Tech Stack:** Next.js, React, TypeScript, Tailwind CSS, shadcn/ui, `@line/bot-sdk`, Vitest, Node.js v22, `@line/line-bot-mcp-server`.

---

## File Structure

- Create `package.json`: scripts, dependencies, dev dependencies.
- Create `next.config.ts`: minimal Next.js config.
- Create `tsconfig.json`: TypeScript settings with `@/*` path alias.
- Create `vitest.config.ts`: test config for TypeScript and path alias.
- Create `components.json`: shadcn/ui project configuration.
- Create `lib/utils.ts`: shadcn `cn()` utility.
- Create `components/ui/button.tsx`: shadcn Button component.
- Create `components/ui/card.tsx`: shadcn Card components.
- Create `components/ui/badge.tsx`: shadcn Badge component.
- Create `components/ui/separator.tsx`: shadcn Separator component.
- Create `app/layout.tsx`: root app shell.
- Create `app/page.tsx`: setup/status page composed with shadcn/ui.
- Create `app/globals.css`: shadcn/Tailwind theme styles.
- Create `app/api/health/route.ts`: health endpoint.
- Create `app/api/line/webhook/route.ts`: LINE webhook endpoint.
- Create `src/env.ts`: environment parsing and readiness helpers.
- Create `src/line/client.ts`: LINE client factory and signature helper.
- Create `src/line/messages.ts`: message builders.
- Create `src/line/handlers.ts`: event handlers.
- Create `tests/env.test.ts`: env behavior tests.
- Create `tests/health.test.ts`: health route tests.
- Create `tests/line-handlers.test.ts`: handler tests.
- Create `tests/line-client.test.ts`: signature validation tests.
- Create `mcp/line-bot.json.example`: MCP server config example.
- Create `.env.example`: required and optional env variables.
- Create `.gitignore`: generated files and secrets.
- Create `README.md`: setup and operation guide.

---

### Task 1: Scaffold Project Metadata

**Files:**
- Create: `package.json`
- Create: `next.config.ts`
- Create: `tsconfig.json`
- Create: `vitest.config.ts`
- Create: `.gitignore`

- [ ] **Step 1: Create `package.json`**

```json
{
  "name": "line-chatbot-nextjs-mcp-boilerplate",
  "version": "0.1.0",
  "private": true,
  "scripts": {
    "dev": "next dev",
    "build": "next build",
    "start": "next start",
    "lint": "next lint",
    "test": "vitest run",
    "test:watch": "vitest"
  },
  "dependencies": {
    "@line/bot-sdk": "^10.0.0",
    "lucide-react": "^0.468.0",
    "next": "^15.3.0",
    "react": "^19.0.0",
    "react-dom": "^19.0.0"
  },
  "devDependencies": {
    "@types/node": "^22.15.0",
    "@types/react": "^19.0.0",
    "@types/react-dom": "^19.0.0",
    "typescript": "^5.8.0",
    "vitest": "^3.1.0"
  },
  "engines": {
    "node": ">=22"
  }
}
```

- [ ] **Step 2: Create `next.config.ts`**

```ts
import type { NextConfig } from "next";

const nextConfig: NextConfig = {};

export default nextConfig;
```

- [ ] **Step 3: Create `tsconfig.json`**

```json
{
  "compilerOptions": {
    "target": "ES2022",
    "lib": ["dom", "dom.iterable", "es2022"],
    "allowJs": false,
    "skipLibCheck": true,
    "strict": true,
    "noEmit": true,
    "esModuleInterop": true,
    "module": "esnext",
    "moduleResolution": "bundler",
    "resolveJsonModule": true,
    "isolatedModules": true,
    "jsx": "preserve",
    "incremental": true,
    "plugins": [{ "name": "next" }],
    "paths": {
      "@/*": ["./*"]
    }
  },
  "include": ["next-env.d.ts", "**/*.ts", "**/*.tsx", ".next/types/**/*.ts"],
  "exclude": ["node_modules"]
}
```

- [ ] **Step 4: Create `vitest.config.ts`**

```ts
import { defineConfig } from "vitest/config";

export default defineConfig({
  test: {
    environment: "node",
    globals: false
  },
  resolve: {
    alias: {
      "@": new URL(".", import.meta.url).pathname
    }
  }
});
```

- [ ] **Step 5: Create `.gitignore`**

```gitignore
node_modules
.next
out
dist
coverage
.env
.env*.local
npm-debug.log*
yarn-debug.log*
yarn-error.log*
pnpm-debug.log*
```

- [ ] **Step 6: Install dependencies**

Run: `npm install`

Expected: `package-lock.json` is created and dependencies install without errors.

- [ ] **Step 7: Commit scaffold metadata**

Run:

```bash
git add package.json package-lock.json next.config.ts tsconfig.json vitest.config.ts .gitignore
git commit -m "chore: scaffold nextjs project metadata"
```

Expected: Git creates a commit. If Git is unavailable on the machine, record that and continue without deleting any files.

---

### Task 2: Environment Validation

**Files:**
- Create: `src/env.ts`
- Create: `.env.example`
- Test: `tests/env.test.ts`

- [ ] **Step 1: Write failing env tests**

```ts
import { describe, expect, it } from "vitest";
import { getEnvReadiness, parseEnv } from "@/src/env";

describe("parseEnv", () => {
  it("returns validated LINE settings", () => {
    const env = parseEnv({
      LINE_CHANNEL_ACCESS_TOKEN: "token",
      LINE_CHANNEL_SECRET: "secret",
      DESTINATION_USER_ID: "U123",
      PORT: "4000"
    });

    expect(env).toEqual({
      lineChannelAccessToken: "token",
      lineChannelSecret: "secret",
      destinationUserId: "U123",
      port: 4000
    });
  });

  it("throws when required LINE values are missing", () => {
    expect(() => parseEnv({})).toThrow("Missing required environment variables: LINE_CHANNEL_ACCESS_TOKEN, LINE_CHANNEL_SECRET");
  });
});

describe("getEnvReadiness", () => {
  it("reports required and optional setup without exposing secrets", () => {
    const readiness = getEnvReadiness({
      LINE_CHANNEL_ACCESS_TOKEN: "token",
      LINE_CHANNEL_SECRET: "",
      DESTINATION_USER_ID: "U123"
    });

    expect(readiness).toEqual([
      { name: "LINE_CHANNEL_ACCESS_TOKEN", required: true, configured: true },
      { name: "LINE_CHANNEL_SECRET", required: true, configured: false },
      { name: "DESTINATION_USER_ID", required: false, configured: true }
    ]);
  });
});
```

- [ ] **Step 2: Run env tests and verify failure**

Run: `npm test -- tests/env.test.ts`

Expected: FAIL because `src/env.ts` does not exist.

- [ ] **Step 3: Implement `src/env.ts`**

```ts
export type AppEnv = {
  lineChannelAccessToken: string;
  lineChannelSecret: string;
  destinationUserId?: string;
  port: number;
};

export type EnvReadinessItem = {
  name: "LINE_CHANNEL_ACCESS_TOKEN" | "LINE_CHANNEL_SECRET" | "DESTINATION_USER_ID";
  required: boolean;
  configured: boolean;
};

type RawEnv = Record<string, string | undefined>;

const REQUIRED_ENV = ["LINE_CHANNEL_ACCESS_TOKEN", "LINE_CHANNEL_SECRET"] as const;

function hasValue(value: string | undefined): value is string {
  return typeof value === "string" && value.trim().length > 0;
}

export function parseEnv(rawEnv: RawEnv = process.env): AppEnv {
  const missing = REQUIRED_ENV.filter((name) => !hasValue(rawEnv[name]));

  if (missing.length > 0) {
    throw new Error(`Missing required environment variables: ${missing.join(", ")}`);
  }

  return {
    lineChannelAccessToken: rawEnv.LINE_CHANNEL_ACCESS_TOKEN as string,
    lineChannelSecret: rawEnv.LINE_CHANNEL_SECRET as string,
    destinationUserId: hasValue(rawEnv.DESTINATION_USER_ID) ? rawEnv.DESTINATION_USER_ID : undefined,
    port: Number.parseInt(rawEnv.PORT ?? "3000", 10)
  };
}

export function getEnvReadiness(rawEnv: RawEnv = process.env): EnvReadinessItem[] {
  return [
    {
      name: "LINE_CHANNEL_ACCESS_TOKEN",
      required: true,
      configured: hasValue(rawEnv.LINE_CHANNEL_ACCESS_TOKEN)
    },
    {
      name: "LINE_CHANNEL_SECRET",
      required: true,
      configured: hasValue(rawEnv.LINE_CHANNEL_SECRET)
    },
    {
      name: "DESTINATION_USER_ID",
      required: false,
      configured: hasValue(rawEnv.DESTINATION_USER_ID)
    }
  ];
}
```

- [ ] **Step 4: Create `.env.example`**

```dotenv
LINE_CHANNEL_ACCESS_TOKEN=
LINE_CHANNEL_SECRET=
DESTINATION_USER_ID=
PORT=3000
```

- [ ] **Step 5: Run env tests and verify pass**

Run: `npm test -- tests/env.test.ts`

Expected: PASS.

- [ ] **Step 6: Commit environment validation**

Run:

```bash
git add src/env.ts tests/env.test.ts .env.example
git commit -m "feat: add environment validation"
```

Expected: Git creates a commit. If Git is unavailable on the machine, record that and continue.

---

### Task 3: LINE Client and Signature Validation

**Files:**
- Create: `src/line/client.ts`
- Test: `tests/line-client.test.ts`

- [ ] **Step 1: Write failing LINE client tests**

```ts
import crypto from "node:crypto";
import { describe, expect, it } from "vitest";
import { createLineClient, isValidLineSignature } from "@/src/line/client";

describe("isValidLineSignature", () => {
  it("validates a LINE webhook signature", () => {
    const body = JSON.stringify({ events: [] });
    const secret = "channel-secret";
    const signature = crypto.createHmac("sha256", secret).update(body).digest("base64");

    expect(isValidLineSignature(body, signature, secret)).toBe(true);
    expect(isValidLineSignature(body, "bad-signature", secret)).toBe(false);
  });
});

describe("createLineClient", () => {
  it("creates a client object", () => {
    const client = createLineClient("channel-access-token");

    expect(client).toBeTruthy();
  });
});
```

- [ ] **Step 2: Run LINE client tests and verify failure**

Run: `npm test -- tests/line-client.test.ts`

Expected: FAIL because `src/line/client.ts` does not exist.

- [ ] **Step 3: Implement `src/line/client.ts`**

```ts
import crypto from "node:crypto";
import { messagingApi } from "@line/bot-sdk";

export type LineMessagingClient = messagingApi.MessagingApiClient;

export function createLineClient(channelAccessToken: string): LineMessagingClient {
  return new messagingApi.MessagingApiClient({
    channelAccessToken
  });
}

export function isValidLineSignature(body: string, signature: string | null, channelSecret: string): boolean {
  if (!signature) {
    return false;
  }

  const expected = crypto.createHmac("sha256", channelSecret).update(body).digest("base64");
  const actualBuffer = Buffer.from(signature);
  const expectedBuffer = Buffer.from(expected);

  if (actualBuffer.length !== expectedBuffer.length) {
    return false;
  }

  return crypto.timingSafeEqual(actualBuffer, expectedBuffer);
}
```

- [ ] **Step 4: Run LINE client tests and verify pass**

Run: `npm test -- tests/line-client.test.ts`

Expected: PASS.

- [ ] **Step 5: Commit LINE client helpers**

Run:

```bash
git add src/line/client.ts tests/line-client.test.ts
git commit -m "feat: add line client helpers"
```

Expected: Git creates a commit. If Git is unavailable on the machine, record that and continue.

---

### Task 4: LINE Messages and Event Handlers

**Files:**
- Create: `src/line/messages.ts`
- Create: `src/line/handlers.ts`
- Test: `tests/line-handlers.test.ts`

- [ ] **Step 1: Write failing handler tests**

```ts
import { describe, expect, it, vi } from "vitest";
import type { WebhookEvent } from "@line/bot-sdk";
import { handleLineEvent } from "@/src/line/handlers";

function createReplyClient() {
  return {
    replyMessage: vi.fn().mockResolvedValue({})
  };
}

describe("handleLineEvent", () => {
  it("replies to text messages", async () => {
    const client = createReplyClient();
    const event = {
      type: "message",
      replyToken: "reply-token",
      message: {
        type: "text",
        id: "message-id",
        text: "hello",
        quoteToken: "quote-token"
      }
    } as WebhookEvent;

    await handleLineEvent(event, client);

    expect(client.replyMessage).toHaveBeenCalledWith({
      replyToken: "reply-token",
      messages: [{ type: "text", text: "You said: hello" }]
    });
  });

  it("replies to follow events", async () => {
    const client = createReplyClient();
    const event = {
      type: "follow",
      replyToken: "reply-token"
    } as WebhookEvent;

    await handleLineEvent(event, client);

    expect(client.replyMessage).toHaveBeenCalledWith({
      replyToken: "reply-token",
      messages: [{ type: "text", text: "Thanks for adding this bot. Send a message to get started." }]
    });
  });

  it("ignores events without reply tokens", async () => {
    const client = createReplyClient();
    const event = {
      type: "unfollow"
    } as WebhookEvent;

    await handleLineEvent(event, client);

    expect(client.replyMessage).not.toHaveBeenCalled();
  });
});
```

- [ ] **Step 2: Run handler tests and verify failure**

Run: `npm test -- tests/line-handlers.test.ts`

Expected: FAIL because handler files do not exist.

- [ ] **Step 3: Implement `src/line/messages.ts`**

```ts
import type { TextMessage } from "@line/bot-sdk";

export function textMessage(text: string): TextMessage {
  return {
    type: "text",
    text
  };
}

export function echoTextMessage(text: string): TextMessage {
  return textMessage(`You said: ${text}`);
}

export function welcomeMessage(): TextMessage {
  return textMessage("Thanks for adding this bot. Send a message to get started.");
}

export function postbackMessage(data: string): TextMessage {
  return textMessage(`Postback received: ${data}`);
}
```

- [ ] **Step 4: Implement `src/line/handlers.ts`**

```ts
import type { MessageEvent, PostbackEvent, WebhookEvent } from "@line/bot-sdk";
import type { LineMessagingClient } from "@/src/line/client";
import { echoTextMessage, postbackMessage, welcomeMessage } from "@/src/line/messages";

type ReplyableEvent = WebhookEvent & {
  replyToken?: string;
};

function hasReplyToken(event: WebhookEvent): event is ReplyableEvent & { replyToken: string } {
  return "replyToken" in event && typeof event.replyToken === "string" && event.replyToken.length > 0;
}

async function reply(client: LineMessagingClient, replyToken: string, text: string) {
  await client.replyMessage({
    replyToken,
    messages: [{ type: "text", text }]
  });
}

async function handleMessageEvent(event: MessageEvent, client: LineMessagingClient) {
  if (!hasReplyToken(event)) {
    return;
  }

  if (event.message.type === "text") {
    await client.replyMessage({
      replyToken: event.replyToken,
      messages: [echoTextMessage(event.message.text)]
    });
    return;
  }

  await reply(client, event.replyToken, "This boilerplate currently replies to text messages.");
}

async function handlePostbackEvent(event: PostbackEvent, client: LineMessagingClient) {
  if (!hasReplyToken(event)) {
    return;
  }

  await client.replyMessage({
    replyToken: event.replyToken,
    messages: [postbackMessage(event.postback.data)]
  });
}

export async function handleLineEvent(event: WebhookEvent, client: LineMessagingClient): Promise<void> {
  if (event.type === "message") {
    await handleMessageEvent(event, client);
    return;
  }

  if (event.type === "follow" && hasReplyToken(event)) {
    await client.replyMessage({
      replyToken: event.replyToken,
      messages: [welcomeMessage()]
    });
    return;
  }

  if (event.type === "postback") {
    await handlePostbackEvent(event, client);
  }
}
```

- [ ] **Step 5: Run handler tests and verify pass**

Run: `npm test -- tests/line-handlers.test.ts`

Expected: PASS.

- [ ] **Step 6: Commit LINE handlers**

Run:

```bash
git add src/line/messages.ts src/line/handlers.ts tests/line-handlers.test.ts
git commit -m "feat: add line event handlers"
```

Expected: Git creates a commit. If Git is unavailable on the machine, record that and continue.

---

### Task 5: Health API Route

**Files:**
- Create: `app/api/health/route.ts`
- Test: `tests/health.test.ts`

- [ ] **Step 1: Write failing health route test**

```ts
import { describe, expect, it } from "vitest";
import { GET } from "@/app/api/health/route";

describe("GET /api/health", () => {
  it("returns service status", async () => {
    const response = await GET();
    const body = await response.json();

    expect(response.status).toBe(200);
    expect(body).toEqual({
      ok: true,
      service: "line-chatbot-nextjs-mcp",
      timestamp: expect.any(String)
    });
  });
});
```

- [ ] **Step 2: Run health test and verify failure**

Run: `npm test -- tests/health.test.ts`

Expected: FAIL because the route does not exist.

- [ ] **Step 3: Implement `app/api/health/route.ts`**

```ts
import { NextResponse } from "next/server";

export function GET() {
  return NextResponse.json({
    ok: true,
    service: "line-chatbot-nextjs-mcp",
    timestamp: new Date().toISOString()
  });
}
```

- [ ] **Step 4: Run health test and verify pass**

Run: `npm test -- tests/health.test.ts`

Expected: PASS.

- [ ] **Step 5: Commit health route**

Run:

```bash
git add app/api/health/route.ts tests/health.test.ts
git commit -m "feat: add health endpoint"
```

Expected: Git creates a commit. If Git is unavailable on the machine, record that and continue.

---

### Task 6: LINE Webhook API Route

**Files:**
- Create: `app/api/line/webhook/route.ts`

- [ ] **Step 1: Create webhook route**

```ts
import type { WebhookRequestBody } from "@line/bot-sdk";
import { NextRequest, NextResponse } from "next/server";
import { createLineClient, isValidLineSignature } from "@/src/line/client";
import { handleLineEvent } from "@/src/line/handlers";
import { parseEnv } from "@/src/env";

export const runtime = "nodejs";

export async function POST(request: NextRequest) {
  let env;

  try {
    env = parseEnv();
  } catch (error) {
    return NextResponse.json(
      {
        ok: false,
        error: error instanceof Error ? error.message : "Invalid environment configuration"
      },
      { status: 500 }
    );
  }

  const bodyText = await request.text();
  const signature = request.headers.get("x-line-signature");

  if (!isValidLineSignature(bodyText, signature, env.lineChannelSecret)) {
    return NextResponse.json({ ok: false, error: "Invalid LINE signature" }, { status: 401 });
  }

  let payload: WebhookRequestBody;

  try {
    payload = JSON.parse(bodyText) as WebhookRequestBody;
  } catch {
    return NextResponse.json({ ok: false, error: "Malformed JSON body" }, { status: 400 });
  }

  const client = createLineClient(env.lineChannelAccessToken);

  try {
    await Promise.all(payload.events.map((event) => handleLineEvent(event, client)));
  } catch (error) {
    console.error("LINE webhook handler failed", error);
    return NextResponse.json({ ok: false, error: "Webhook handler failed" }, { status: 500 });
  }

  return NextResponse.json({ ok: true });
}

export function GET() {
  return NextResponse.json({
    ok: true,
    message: "LINE webhook endpoint is ready. Configure LINE Platform to POST to this URL."
  });
}
```

- [ ] **Step 2: Run TypeScript check through build**

Run: `npm run build`

Expected: Build completes or reports actionable TypeScript errors. Fix only errors introduced by the webhook route.

- [ ] **Step 3: Commit webhook route**

Run:

```bash
git add app/api/line/webhook/route.ts
git commit -m "feat: add line webhook endpoint"
```

Expected: Git creates a commit. If Git is unavailable on the machine, record that and continue.

---

### Task 7: shadcn/ui Setup

**Files:**
- Create: `components.json`
- Create: `lib/utils.ts`
- Create: `components/ui/button.tsx`
- Create: `components/ui/card.tsx`
- Create: `components/ui/badge.tsx`
- Create: `components/ui/separator.tsx`
- Modify: `app/globals.css`

- [ ] **Step 1: Initialize shadcn/ui non-interactively**

Run: `npx shadcn@latest init -d --base radix`

Expected: The command creates `components.json`, `lib/utils.ts`, updates `app/globals.css`, and installs shadcn/Tailwind helper dependencies such as `class-variance-authority`, `clsx`, and `tailwind-merge`.

- [ ] **Step 2: Add status page components**

Run: `npx shadcn@latest add button card badge separator`

Expected: The command creates these files:

```txt
components/ui/button.tsx
components/ui/card.tsx
components/ui/badge.tsx
components/ui/separator.tsx
```

- [ ] **Step 3: Verify `lib/utils.ts` exposes `cn`**

Expected file content:

```ts
import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}
```

- [ ] **Step 4: Verify `components.json` uses project aliases**

Expected file contains these aliases:

```json
{
  "aliases": {
    "components": "@/components",
    "utils": "@/lib/utils",
    "ui": "@/components/ui",
    "lib": "@/lib",
    "hooks": "@/hooks"
  }
}
```

- [ ] **Step 5: Run build after shadcn setup**

Run: `npm run build`

Expected: Build completes or reports only actionable setup errors from the shadcn/Tailwind initialization. Fix only setup errors introduced by this task.

- [ ] **Step 6: Commit shadcn setup**

Run:

```bash
git add components.json lib/utils.ts components/ui/button.tsx components/ui/card.tsx components/ui/badge.tsx components/ui/separator.tsx app/globals.css package.json package-lock.json
git commit -m "feat: add shadcn ui setup"
```

Expected: Git creates a commit. If Git is unavailable on the machine, record that and continue.

---

### Task 8: Status Page and App Shell

**Files:**
- Create: `app/layout.tsx`
- Create: `app/page.tsx`
- Modify: `app/globals.css`

- [ ] **Step 1: Create root layout**

```tsx
import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "LINE Chatbot MCP Boilerplate",
  description: "Next.js boilerplate for LINE webhook chatbots with MCP integration"
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
```

- [ ] **Step 2: Create status page**

```tsx
import { AlertTriangle, CheckCircle2 } from "lucide-react";
import { getEnvReadiness } from "@/src/env";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";

export default function Home() {
  const readiness = getEnvReadiness();
  const requiredReady = readiness.filter((item) => item.required).every((item) => item.configured);

  return (
    <main className="min-h-screen bg-background px-4 py-10 text-foreground">
      <section className="mx-auto flex w-full max-w-3xl flex-col gap-6">
        <div className="flex flex-col gap-3">
          <Badge variant="secondary" className="w-fit">
            Next.js + LINE + MCP
          </Badge>
          <div className="space-y-2">
            <h1 className="text-3xl font-semibold tracking-normal">LINE Chatbot Boilerplate</h1>
            <p className="max-w-2xl text-sm leading-6 text-muted-foreground">
              Webhook endpoint, LINE reply handlers, and MCP config are ready to connect.
            </p>
          </div>
        </div>

        <Card>
          <CardHeader>
            <div className="flex items-start justify-between gap-4">
              <div>
                <CardTitle>Setup Readiness</CardTitle>
                <CardDescription>Required values are checked without exposing secret content.</CardDescription>
              </div>
              <Badge variant={requiredReady ? "default" : "destructive"} className="gap-1">
                {requiredReady ? <CheckCircle2 className="h-3.5 w-3.5" /> : <AlertTriangle className="h-3.5 w-3.5" />}
                {requiredReady ? "Ready" : "Needs env"}
              </Badge>
            </div>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="rounded-md border">
              {readiness.map((item, index) => (
                <div key={item.name}>
                  {index > 0 ? <Separator /> : null}
                  <div className="flex items-center justify-between gap-4 p-4">
                    <div>
                      <div className="font-mono text-sm font-medium">{item.name}</div>
                      <div className="text-xs text-muted-foreground">{item.required ? "Required" : "Optional for MCP push examples"}</div>
                    </div>
                    <Badge variant={item.configured ? "secondary" : item.required ? "destructive" : "outline"}>
                      {item.configured ? "Configured" : item.required ? "Missing" : "Optional"}
                    </Badge>
                  </div>
                </div>
              ))}
            </div>

            <div className="flex flex-wrap gap-2">
              <Button asChild>
                <a href="/api/health">Health</a>
              </Button>
              <Button asChild variant="outline">
                <a href="/api/line/webhook">Webhook Info</a>
              </Button>
            </div>
          </CardContent>
        </Card>
      </section>
    </main>
  );
}
```

- [ ] **Step 3: Keep `app/globals.css` on shadcn/Tailwind tokens**

```css
@import "tailwindcss";
@import "tw-animate-css";

@custom-variant dark (&:is(.dark *));

@theme inline {
  --color-background: var(--background);
  --color-foreground: var(--foreground);
  --color-card: var(--card);
  --color-card-foreground: var(--card-foreground);
  --color-popover: var(--popover);
  --color-popover-foreground: var(--popover-foreground);
  --color-primary: var(--primary);
  --color-primary-foreground: var(--primary-foreground);
  --color-secondary: var(--secondary);
  --color-secondary-foreground: var(--secondary-foreground);
  --color-muted: var(--muted);
  --color-muted-foreground: var(--muted-foreground);
  --color-accent: var(--accent);
  --color-accent-foreground: var(--accent-foreground);
  --color-destructive: var(--destructive);
  --color-border: var(--border);
  --color-input: var(--input);
  --color-ring: var(--ring);
  --radius-sm: calc(var(--radius) - 4px);
  --radius-md: calc(var(--radius) - 2px);
  --radius-lg: var(--radius);
  --radius-xl: calc(var(--radius) + 4px);
}

:root {
  --radius: 0.5rem;
  --background: oklch(0.985 0 0);
  --foreground: oklch(0.145 0 0);
  --card: oklch(1 0 0);
  --card-foreground: oklch(0.145 0 0);
  --popover: oklch(1 0 0);
  --popover-foreground: oklch(0.145 0 0);
  --primary: oklch(0.55 0.18 145);
  --primary-foreground: oklch(0.985 0 0);
  --secondary: oklch(0.967 0.001 286.375);
  --secondary-foreground: oklch(0.21 0.006 285.885);
  --muted: oklch(0.967 0.001 286.375);
  --muted-foreground: oklch(0.552 0.016 285.938);
  --accent: oklch(0.967 0.001 286.375);
  --accent-foreground: oklch(0.21 0.006 285.885);
  --destructive: oklch(0.577 0.245 27.325);
  --border: oklch(0.92 0.004 286.32);
  --input: oklch(0.92 0.004 286.32);
  --ring: oklch(0.55 0.18 145);
}

@layer base {
  * {
    @apply border-border outline-ring/50;
  }

  body {
    @apply bg-background text-foreground;
    font-family: Arial, Helvetica, sans-serif;
  }
}
```

- [ ] **Step 4: Run build**

Run: `npm run build`

Expected: Build completes without page or styling errors.

- [ ] **Step 5: Commit app shell and status page**

Run:

```bash
  git add app/layout.tsx app/page.tsx app/globals.css
git commit -m "feat: add setup status page"
```

Expected: Git creates a commit. If Git is unavailable on the machine, record that and continue.

---

### Task 9: MCP Config Example

**Files:**
- Create: `mcp/line-bot.json.example`

- [ ] **Step 1: Create MCP config example**

```json
{
  "mcpServers": {
    "line-bot": {
      "command": "npx",
      "args": ["-y", "@line/line-bot-mcp-server"],
      "env": {
        "CHANNEL_ACCESS_TOKEN": "${LINE_CHANNEL_ACCESS_TOKEN}",
        "DESTINATION_USER_ID": "${DESTINATION_USER_ID}"
      }
    }
  }
}
```

- [ ] **Step 2: Commit MCP config**

Run:

```bash
git add mcp/line-bot.json.example
git commit -m "feat: add line mcp server config example"
```

Expected: Git creates a commit. If Git is unavailable on the machine, record that and continue.

---

### Task 10: README Documentation

**Files:**
- Create: `README.md`

- [ ] **Step 1: Create README**

```md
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
```

- [ ] **Step 2: Commit README**

Run:

```bash
git add README.md
git commit -m "docs: add line chatbot setup guide"
```

Expected: Git creates a commit. If Git is unavailable on the machine, record that and continue.

---

### Task 11: Final Verification

**Files:**
- Modify only files that fail verification because of implementation mistakes.

- [ ] **Step 1: Run tests**

Run: `npm test`

Expected: All Vitest tests pass.

- [ ] **Step 2: Run production build**

Run: `npm run build`

Expected: Next.js production build completes.

- [ ] **Step 3: Start dev server**

Run: `npm run dev`

Expected: App starts on `http://localhost:3000` unless `PORT` changes the runtime.

- [ ] **Step 4: Check health endpoint**

Run: `curl http://localhost:3000/api/health`

Expected JSON:

```json
{
  "ok": true,
  "service": "line-chatbot-nextjs-mcp",
  "timestamp": "ISO timestamp string"
}
```

- [ ] **Step 5: Check status page**

Open: `http://localhost:3000`

Expected: Page renders setup readiness without exposing secret values.

- [ ] **Step 6: Commit final fixes**

Run:

```bash
git status --short
git add .
git commit -m "chore: verify line chatbot boilerplate"
```

Expected: Git creates a commit only if verification produced additional tracked changes. If there are no changes, skip this commit.

---

## Self-Review

- Spec coverage: The plan covers Next.js app setup, shadcn/ui setup, webhook route, health route, status page, env validation, MCP config, README, and tests.
- Deferred-work scan: The plan contains no skipped or vague implementation steps.
- Type consistency: Shared functions are consistently named `parseEnv`, `getEnvReadiness`, `createLineClient`, `isValidLineSignature`, `handleLineEvent`, and message builder helpers.
