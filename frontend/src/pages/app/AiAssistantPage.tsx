import { useEffect, useRef, useState } from "react";
import { PageHeader } from "@/components/shared/PageHelpers";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { aiApi } from "@/services/api";
import { cn } from "@/lib/utils";
import { Sparkles, Send, Bot, User } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

interface Message {
  role: "user" | "assistant";
  content: string;
}

const SUGGESTED_PROMPTS = [
  "Which QR type should I use for my restaurant?",
  "Why might my QR not be scanning?",
  "Suggest a CTA for a product QR code.",
  "Create a QR campaign strategy for a launch.",
  "How should I brand my QR codes?",
];

export default function AiAssistantPage() {
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [live, setLive] = useState<boolean | null>(null);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    aiApi.status().then((res) => setLive(res.live));
  }, []);

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: "smooth" });
  }, [messages, loading]);

  async function sendMessage(text: string) {
    if (!text.trim() || loading) return;
    const newMessages: Message[] = [...messages, { role: "user", content: text }];
    setMessages(newMessages);
    setInput("");
    setLoading(true);
    try {
      const res = await aiApi.chat(newMessages);
      setMessages([...newMessages, { role: "assistant", content: res.reply }]);
      setLive(res.live);
    } catch {
      setMessages([...newMessages, { role: "assistant", content: "Something went wrong reaching the assistant. Please try again." }]);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="flex flex-col h-[calc(100vh-8rem)] md:h-[calc(100vh-7rem)]">
      <PageHeader
        title="AI Assistant"
        subtitle="Ask about QR strategy, design, and troubleshooting."
        actions={live !== null && <Badge variant={live ? "success" : "secondary"}>{live ? "Live AI" : "Demo Mode"}</Badge>}
      />

      <Card className="flex-1 flex flex-col overflow-hidden">
        <div ref={scrollRef} className="flex-1 overflow-y-auto scrollbar-thin p-5 space-y-4">
          {messages.length === 0 && (
            <div className="h-full flex flex-col items-center justify-center text-center px-4">
              <div className="h-14 w-14 rounded-2xl bg-primary-50 dark:bg-primary-900/20 flex items-center justify-center mb-4">
                <Sparkles className="h-6 w-6 text-primary-600" />
              </div>
              <h3 className="font-semibold">QRForge AI Assistant</h3>
              <p className="text-sm text-muted-foreground mt-1 max-w-sm">
                Ask me about QR types, design best practices, readability troubleshooting, or campaign strategy.
              </p>
              <div className="flex flex-wrap gap-2 justify-center mt-5 max-w-lg">
                {SUGGESTED_PROMPTS.map((p) => (
                  <button
                    key={p}
                    onClick={() => sendMessage(p)}
                    className="text-xs rounded-full border border-border px-3 py-1.5 hover:bg-secondary transition-colors"
                  >
                    {p}
                  </button>
                ))}
              </div>
            </div>
          )}

          <AnimatePresence initial={false}>
            {messages.map((m, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                className={cn("flex gap-3", m.role === "user" && "flex-row-reverse")}
              >
                <div className={cn("h-8 w-8 rounded-lg flex items-center justify-center shrink-0", m.role === "user" ? "bg-primary-600 text-white" : "bg-secondary")}>
                  {m.role === "user" ? <User className="h-4 w-4" /> : <Bot className="h-4 w-4" />}
                </div>
                <div className={cn("max-w-[75%] rounded-xl px-4 py-2.5 text-sm whitespace-pre-wrap leading-relaxed", m.role === "user" ? "bg-primary-600 text-white" : "bg-secondary")}>
                  {m.content}
                </div>
              </motion.div>
            ))}
          </AnimatePresence>

          {loading && (
            <div className="flex gap-3">
              <div className="h-8 w-8 rounded-lg bg-secondary flex items-center justify-center shrink-0">
                <Bot className="h-4 w-4" />
              </div>
              <div className="rounded-xl px-4 py-3 bg-secondary flex gap-1">
                <TypingDot delay={0} />
                <TypingDot delay={0.15} />
                <TypingDot delay={0.3} />
              </div>
            </div>
          )}
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            sendMessage(input);
          }}
          className="border-t border-border p-3 flex gap-2"
        >
          <Input placeholder="Ask the AI Assistant..." value={input} onChange={(e) => setInput(e.target.value)} />
          <Button type="submit" size="icon" disabled={!input.trim() || loading}>
            <Send className="h-4 w-4" />
          </Button>
        </form>
      </Card>
    </div>
  );
}

function TypingDot({ delay }: { delay: number }) {
  return (
    <motion.div
      className="h-1.5 w-1.5 rounded-full bg-muted-foreground"
      animate={{ y: [0, -4, 0] }}
      transition={{ repeat: Infinity, duration: 0.8, delay }}
    />
  );
}
