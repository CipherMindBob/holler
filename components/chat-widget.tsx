"use client";
// Floating chat box shown on every page (added in app/layout.tsx).
import { useState } from "react";
import { useChat } from "@ai-sdk/react";
import { Button } from "@/components/ui/button";

const TOOL_LABELS: Record<string, string> = {
  "tool-listPages": "Looking at your pages…",
  "tool-getPage": "Reading the page…",
  "tool-savePage": "Publishing…",
};

export function ChatWidget() {
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState("");
  const [password, setPassword] = useState("");
  const { messages, sendMessage, status, error } = useChat();
  const busy = status === "submitted" || status === "streaming";

  if (!open) {
    return (
      <Button className="fixed bottom-5 right-5 rounded-full shadow-lg" size="lg" onClick={() => setOpen(true)}>
        Edit site
      </Button>
    );
  }

  return (
    <div className="fixed bottom-5 right-5 flex h-[520px] w-[360px] flex-col overflow-hidden rounded-lg border border-border bg-background shadow-2xl">
      <div className="flex items-center justify-between border-b border-border px-4 py-2">
        <span className="text-sm font-medium">Site editor</span>
        <Button variant="ghost" size="sm" onClick={() => setOpen(false)}>
          Close
        </Button>
      </div>

      <div className="flex-1 space-y-3 overflow-y-auto p-4 text-sm">
        {messages.length === 0 && (
          <p className="text-muted-foreground">Try: “Make a /launch page with a hero that says We’re live.”</p>
        )}
        {messages.map((m) => (
          <div key={m.id} className={m.role === "user" ? "text-right" : ""}>
            {m.parts.map((part, i) => {
              if (part.type === "text") {
                return (
                  <div
                    key={i}
                    className={`inline-block whitespace-pre-wrap rounded-lg px-3 py-2 ${
                      m.role === "user" ? "bg-primary text-primary-foreground" : "bg-muted"
                    }`}
                  >
                    {part.text}
                  </div>
                );
              }
              if (part.type in TOOL_LABELS && "state" in part) {
                const label =
                  part.state === "output-available"
                    ? part.type === "tool-savePage" ? "✓ Saved. Rebuilding (about a minute)." : "✓ Done"
                    : part.state === "output-error"
                      ? "✗ That didn’t work"
                      : TOOL_LABELS[part.type];
                return (
                  <div key={i} className="text-xs text-muted-foreground">
                    {label}
                  </div>
                );
              }
              return null;
            })}
          </div>
        ))}
        {error && <p className="text-xs text-red-600">Error: {error.message}</p>}
      </div>

      <form
        className="space-y-2 border-t border-border p-3"
        onSubmit={(e) => {
          e.preventDefault();
          if (!input.trim() || busy) return;
          sendMessage({ text: input }, { body: { password } });
          setInput("");
        }}
      >
        <input
          type="password"
          placeholder="Editor password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          className="w-full rounded-md border border-border px-3 py-1.5 text-xs"
        />
        <div className="flex gap-2">
          <input
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Ask for a change…"
            className="flex-1 rounded-md border border-border px-3 py-2"
          />
          <Button type="submit" disabled={busy}>
            Send
          </Button>
        </div>
      </form>
    </div>
  );
}