import { useState, useRef, useEffect } from "react";
import { MessageCircle, X, Send, Loader2, Sparkles } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { useTranslation } from "react-i18next";
import { chatFn } from "@/lib/chat";

type Message = {
  role: "user" | "model";
  text: string;
};

export function Chatbot() {
  const { t, i18n } = useTranslation();
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const welcomeMessage = t(
    "chatbot.welcome",
    "Bonjour ! Je suis BluesBot, l'assistant officiel de The Village Podor et du festival Les Blues du Fleuve. Comment puis-je vous aider ?",
  );

  const quickQuestions = [
    {
      label: t("chatbot.q1Label", "🎶 Programme & Artistes"),
      query: t(
        "chatbot.q1Query",
        "Quel est le programme et quels artistes participent à la 18e édition du festival ?",
      ),
    },
    {
      label: t("chatbot.q2Label", "📅 Dates du Festival"),
      query: t(
        "chatbot.q2Query",
        "Quelles sont les dates et lieux de la 18e édition du festival Les Blues du Fleuve ?",
      ),
    },
    {
      label: t("chatbot.q3Label", "🎓 Formations NANN-K"),
      query: t(
        "chatbot.q3Query",
        "Quelles formations gratuites proposez-vous à The Village Podor ?",
      ),
    },
    {
      label: t("chatbot.q4Label", "📞 Nous contacter"),
      query: t("chatbot.q4Query", "Comment contacter l'équipe de The Village Podor ?"),
    },
  ];

  const displayedMessages: Message[] = [{ role: "model", text: welcomeMessage }, ...messages];

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    if (isOpen) {
      scrollToBottom();
    }
  }, [messages, isOpen]);

  const sendMessage = async (textToSend: string) => {
    const userMessage = textToSend.trim();
    if (!userMessage || isLoading) return;

    setInput("");

    // Gemini exige que l'historique commence par un message "user".
    const history = messages.map((m) => ({
      role: m.role,
      parts: [{ text: m.text }],
    }));

    setMessages((prev) => [...prev, { role: "user", text: userMessage }]);
    setIsLoading(true);

    try {
      const result = await chatFn({ data: { message: userMessage, history } });
      if (result.error) {
        setMessages((prev) => [...prev, { role: "model", text: result.error as string }]);
      } else if (result.response) {
        setMessages((prev) => [...prev, { role: "model", text: result.response as string }]);
      }
    } catch {
      setMessages((prev) => [
        ...prev,
        {
          role: "model",
          text: t("chatbot.error", "Une erreur est survenue lors de la communication."),
        },
      ]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleSend = async (e?: React.FormEvent) => {
    e?.preventDefault();
    await sendMessage(input);
  };

  return (
    <div className="fixed bottom-6 right-6 z-100" lang={i18n.language}>
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: 20, scale: 0.9 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.9 }}
            transition={{ duration: 0.2 }}
            className="absolute bottom-20 right-0 w-[92vw] sm:w-100 max-w-100 h-132 max-h-[75vh] bg-card border border-border shadow-2xl rounded-3xl flex flex-col overflow-hidden"
          >
            <div className="bg-linear-to-r from-[#04111f] via-primary to-sky-500 text-white p-5 flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-full bg-white/15 border border-white/25 flex items-center justify-center">
                  <Sparkles size={16} className="text-sky-300" />
                </div>
                <div>
                  <h3 className="font-bold font-display text-lg leading-tight">BluesBot</h3>
                  <p className="text-[10px] text-sky-200 uppercase tracking-widest font-semibold">
                    {t("chatbot.subtitle", "Assistant Officiel · En ligne")}
                  </p>
                </div>
              </div>
              <button
                onClick={() => setIsOpen(false)}
                aria-label="Fermer l'assistant"
                className="p-2 hover:bg-white/20 rounded-full transition-colors cursor-pointer"
              >
                <X size={20} />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-muted/30">
              {displayedMessages.map((msg, idx) => (
                <div
                  key={idx}
                  className={`flex ${msg.role === "user" ? "justify-end" : "justify-start"}`}
                >
                  <div
                    className={`max-w-[85%] p-3.5 rounded-2xl text-sm leading-relaxed shadow-sm whitespace-pre-line ${
                      msg.role === "user"
                        ? "bg-primary text-white rounded-br-sm"
                        : "bg-card border border-border text-foreground rounded-bl-sm"
                    }`}
                  >
                    {msg.text}
                  </div>
                </div>
              ))}

              {/* Suggestions rapides en 1 clic */}
              {messages.length <= 1 && !isLoading && (
                <div className="pt-1 space-y-2">
                  <p className="text-[10px] uppercase tracking-widest font-bold text-muted-foreground px-1">
                    {t("chatbot.faqHeading", "Questions fréquentes :")}
                  </p>
                  <div className="flex flex-wrap gap-1.5">
                    {quickQuestions.map((item) => (
                      <button
                        key={item.label}
                        type="button"
                        onClick={() => sendMessage(item.query)}
                        className="text-left text-xs font-medium px-3 py-1.5 rounded-full border border-primary/25 bg-primary/5 hover:bg-primary hover:text-white text-foreground transition-all cursor-pointer"
                      >
                        {item.label}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {isLoading && (
                <div className="flex justify-start">
                  <div className="max-w-[80%] p-3.5 rounded-2xl text-sm bg-card border border-border text-foreground rounded-bl-sm flex items-center gap-3 shadow-sm">
                    <Loader2 className="w-4 h-4 animate-spin text-primary" />
                    <span className="opacity-70 italic">
                      {t("chatbot.thinking", "En train de répondre...")}
                    </span>
                  </div>
                </div>
              )}
              <div ref={messagesEndRef} />
            </div>

            <div className="border-t border-border bg-card">
              <p className="px-3.5 pt-2 text-[10px] text-muted-foreground leading-snug">
                Assistant automatisé · Ne saisissez aucune donnée personnelle ou sensible (Art. 20,
                Loi n° 2008-12).
              </p>
              <form onSubmit={handleSend} className="p-3.5 pt-2 flex gap-2">
                <input
                  type="text"
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  placeholder={t("chatbot.placeholder", "Posez votre question...")}
                  className="flex-1 bg-muted/50 border border-border rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-primary/50 transition-all"
                  disabled={isLoading}
                />
                <button
                  type="submit"
                  disabled={isLoading || !input.trim()}
                  aria-label="Envoyer"
                  className="bg-primary text-white p-3 rounded-xl hover:bg-primary/90 transition-colors disabled:opacity-50 cursor-pointer flex items-center justify-center shadow-md"
                >
                  <Send size={18} />
                </button>
              </form>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <button
        onClick={() => setIsOpen(!isOpen)}
        aria-label={isOpen ? "Fermer BluesBot" : "Ouvrir BluesBot"}
        className="bg-linear-to-br from-[#04111f] via-primary to-sky-500 text-white w-15 h-15 rounded-full shadow-[0_10px_35px_rgba(14,165,233,0.45)] flex items-center justify-center transition-all hover:scale-105 cursor-pointer relative border border-sky-400/30"
      >
        {!isOpen && (
          <span className="absolute -top-0.5 -right-0.5 flex h-4 w-4">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-sky-300 opacity-75"></span>
            <span className="relative inline-flex rounded-full h-4 w-4 bg-sky-400 border-2 border-[#04111f]"></span>
          </span>
        )}
        <AnimatePresence mode="wait">
          <motion.div
            key={isOpen ? "close" : "open"}
            initial={{ rotate: -90, opacity: 0 }}
            animate={{ rotate: 0, opacity: 1 }}
            exit={{ rotate: 90, opacity: 0 }}
            transition={{ duration: 0.2 }}
          >
            {isOpen ? <X size={24} /> : <MessageCircle size={24} />}
          </motion.div>
        </AnimatePresence>
      </button>
    </div>
  );
}
