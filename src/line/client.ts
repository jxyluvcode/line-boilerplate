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
