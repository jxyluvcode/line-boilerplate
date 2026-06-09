import { NextResponse } from "next/server";

export function GET() {
  return NextResponse.json({
    ok: true,
    service: "line-chatbot-nextjs-mcp",
    timestamp: new Date().toISOString()
  });
}
