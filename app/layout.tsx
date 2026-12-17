import "./globals.css";
import { ChatWidget } from "@/components/chat-widget";

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="min-h-screen antialiased">
        <main>{children}</main>
        <ChatWidget />
      </body>
    </html>
  );
}