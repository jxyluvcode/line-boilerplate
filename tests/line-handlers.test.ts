import { describe, expect, it, vi } from "vitest";
import { webhook } from "@line/bot-sdk";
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
    } as webhook.Event;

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
    } as webhook.Event;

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
    } as webhook.Event;

    await handleLineEvent(event, client);

    expect(client.replyMessage).not.toHaveBeenCalled();
  });
});
