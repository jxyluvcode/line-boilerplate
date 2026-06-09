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
