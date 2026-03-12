import { useState, useEffect, useRef, useCallback } from "react";
import { MessageCircle, X } from "lucide-react";
import type { BusinessType, ChatOption, ChatStep } from "@/data/chatFlows";
import { chatFlows } from "@/data/chatFlows";
import ChatBubble from "./ChatBubble";
import TypingIndicator from "./TypingIndicator";
import QuickReplyChips from "./QuickReplyChips";

interface Message {
  id: string;
  text: string;
  sender: "bot" | "user";
}

interface ChatWindowProps {
  businessType: BusinessType;
  /** If true, show as full page instead of widget */
  fullPage?: boolean;
}

const ChatWindow = ({ businessType, fullPage = false }: ChatWindowProps) => {
  const flow = chatFlows[businessType];
  const [messages, setMessages] = useState<Message[]>([]);
  const [currentStep, setCurrentStep] = useState<ChatStep | null>(null);
  const [isTyping, setIsTyping] = useState(false);
  const [collected, setCollected] = useState<Record<string, string>>({});
  const [idleTimer, setIdleTimer] = useState<ReturnType<typeof setTimeout> | null>(null);
  const [idleSent, setIdleSent] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = useCallback(() => {
    setTimeout(() => {
      scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: "smooth" });
    }, 50);
  }, []);

  const addBotMessages = useCallback(
    (step: ChatStep) => {
      setIsTyping(true);
      setCurrentStep(null);

      let delay = 0;
      step.messages.forEach((msg, i) => {
        delay += i === 0 ? 600 : 800;
        setTimeout(() => {
          setMessages((prev) => [
            ...prev,
            { id: `bot-${Date.now()}-${i}`, text: msg, sender: "bot" },
          ]);
          scrollToBottom();
          if (i === step.messages.length - 1) {
            setTimeout(() => {
              setIsTyping(false);
              setCurrentStep(step);
              scrollToBottom();
            }, 200);
          }
        }, delay);
      });
    },
    [scrollToBottom]
  );

  // Init
  useEffect(() => {
    const startStep = flow.steps.find((s) => s.id === "start");
    if (startStep) addBotMessages(startStep);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [businessType]);

  // Idle reminder
  useEffect(() => {
    if (idleTimer) clearTimeout(idleTimer);
    if (idleSent) return;

    const timer = setTimeout(() => {
      setMessages((prev) => [
        ...prev,
        { id: `idle-${Date.now()}`, text: flow.idleReminderMessage, sender: "bot" },
      ]);
      setIdleSent(true);
      scrollToBottom();
    }, 30000);

    setIdleTimer(timer);
    return () => clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [messages.length]);

  const handleSelect = useCallback(
    (option: ChatOption) => {
      // Reset idle
      setIdleSent(false);

      // Add user bubble
      setMessages((prev) => [
        ...prev,
        { id: `user-${Date.now()}`, text: option.label, sender: "user" },
      ]);
      scrollToBottom();

      // Collect value
      if (option.value && currentStep?.collectField) {
        setCollected((prev) => ({ ...prev, [currentStep.collectField!]: option.value! }));
      }

      // WhatsApp
      if (option.nextStepId === "whatsapp") {
        const summary = Object.entries(collected)
          .map(([k, v]) => `${k}: ${v}`)
          .join(", ");
        const text = encodeURIComponent(
          `שלום, אני מעוניין ב${flow.businessName}. ${summary ? `פרטים: ${summary}` : ""}`
        );
        window.open(`https://wa.me/${flow.whatsappNumber}?text=${text}`, "_blank");
        return;
      }

      // Navigate to next step
      const nextStep = flow.steps.find((s) => s.id === option.nextStepId);
      if (nextStep) {
        if (option.nextStepId === "start") {
          setCollected({});
        }
        addBotMessages(nextStep);
      }
    },
    [currentStep, collected, flow, addBotMessages, scrollToBottom]
  );

  const containerClass = fullPage
    ? "flex flex-col h-screen max-w-lg mx-auto bg-chat-widget-bg"
    : "flex flex-col h-[500px] w-[380px] bg-chat-widget-bg rounded-2xl shadow-2xl overflow-hidden border border-border";

  return (
    <div className={containerClass}>
      {/* Header */}
      <div className="flex items-center gap-3 px-4 py-3 bg-primary text-primary-foreground" dir="rtl">
        <div className="text-2xl">{flow.businessEmoji}</div>
        <div className="flex-1">
          <div className="font-semibold text-sm">{flow.businessName}</div>
          <div className="text-xs opacity-80">מחובר • עונים תוך דקה</div>
        </div>
      </div>

      {/* Messages */}
      <div ref={scrollRef} className="flex-1 overflow-y-auto chat-scrollbar px-4 py-3 space-y-2">
        {messages.map((msg) => (
          <ChatBubble key={msg.id} text={msg.text} sender={msg.sender} />
        ))}
        {isTyping && <TypingIndicator />}
      </div>

      {/* Quick reply chips */}
      {currentStep && !isTyping && (
        <QuickReplyChips options={currentStep.options} onSelect={handleSelect} />
      )}
    </div>
  );
};

export default ChatWindow;

// Widget wrapper with floating button
export const ChatWidget = ({ businessType }: { businessType: BusinessType }) => {
  const [open, setOpen] = useState(false);

  return (
    <div className="fixed bottom-6 left-6 z-50" dir="ltr">
      {open && (
        <div className="mb-3 animate-slide-up">
          <div className="relative">
            <button
              onClick={() => setOpen(false)}
              className="absolute -top-2 -right-2 z-10 w-7 h-7 rounded-full bg-foreground text-background flex items-center justify-center shadow-lg hover:scale-110 transition-transform"
            >
              <X className="w-4 h-4" />
            </button>
            <ChatWindow businessType={businessType} />
          </div>
        </div>
      )}
      {!open && (
        <button
          onClick={() => setOpen(true)}
          className="w-14 h-14 rounded-full bg-primary text-primary-foreground shadow-xl flex items-center justify-center hover:scale-110 transition-transform animate-fade-in"
        >
          <MessageCircle className="w-6 h-6" />
        </button>
      )}
    </div>
  );
};
