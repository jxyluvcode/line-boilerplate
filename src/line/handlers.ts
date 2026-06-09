import type { webhook } from "@line/bot-sdk";
import type { LineMessagingClient } from "@/src/line/client";
import { echoTextMessage, postbackMessage, welcomeMessage } from "@/src/line/messages";

type WebhookEvent = webhook.Event;
type MessageEvent = webhook.MessageEvent;
type PostbackEvent = webhook.PostbackEvent;

function hasReplyToken(event: WebhookEvent): event is WebhookEvent & { replyToken: string } {
  return "replyToken" in event && typeof (event as { replyToken?: unknown }).replyToken === "string" && ((event as { replyToken?: string }).replyToken ?? "").length > 0;
}

async function reply(client: Pick<LineMessagingClient, "replyMessage">, replyToken: string, text: string) {
  await client.replyMessage({
    replyToken,
    messages: [{ type: "text", text }]
  });
}

async function handleMessageEvent(event: MessageEvent, client: Pick<LineMessagingClient, "replyMessage">) {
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

async function handlePostbackEvent(event: PostbackEvent, client: Pick<LineMessagingClient, "replyMessage">) {
  if (!hasReplyToken(event)) {
    return;
  }

  await client.replyMessage({
    replyToken: event.replyToken,
    messages: [postbackMessage(event.postback.data)]
  });
}

export async function handleLineEvent(event: WebhookEvent, client: Pick<LineMessagingClient, "replyMessage">): Promise<void> {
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
