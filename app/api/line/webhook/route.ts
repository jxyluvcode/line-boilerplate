import type { webhook } from "@line/bot-sdk";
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

  let payload: webhook.CallbackRequest;

  try {
    payload = JSON.parse(bodyText) as webhook.CallbackRequest;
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
