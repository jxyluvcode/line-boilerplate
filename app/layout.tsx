import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "LINE Chatbot Boilerplate",
  description: "Next.js LINE chatbot boilerplate with MCP",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
