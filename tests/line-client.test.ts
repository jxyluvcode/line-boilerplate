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
