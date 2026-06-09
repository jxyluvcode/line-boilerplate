import type { messagingApi } from "@line/bot-sdk";

type TextMessage = messagingApi.TextMessage;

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
