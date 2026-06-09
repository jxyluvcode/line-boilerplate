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
