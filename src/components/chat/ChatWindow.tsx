import { useState, useEffect, useRef, useCallback } from "react";
import { MessageCircle, X, Phone, MoreVertical } from "lucide-react";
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

  useEffect(() => {
    setMessages([]);
    setCurrentStep(null);
    setCollected({});
    setIdleSent(false);
    const startStep = flow.steps.find((s) => s.id === "start");
    if (startStep) addBotMessages(startStep);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [businessType]);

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
      setIdleSent(false);
      setMessages((prev) => [
        ...prev,
        { id: `user-${Date.now()}`, text: option.label, sender: "user" },
      ]);
      scrollToBottom();

      if (option.value && currentStep?.collectField) {
        setCollected((prev) => ({ ...prev, [currentStep.collectField!]: option.value! }));
      }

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

      const nextStep = flow.steps.find((s) => s.id === option.nextStepId);
      if (nextStep) {
        if (option.nextStepId === "start") setCollected({});
        addBotMessages(nextStep);
      }
    },
    [currentStep, collected, flow, addBotMessages, scrollToBottom]
  );

  return (
    <div className={`flex flex-col ${fullPage ? "h-screen max-w-lg mx-auto" : "h-[520px] w-[400px]"} bg-chat-widget-bg rounded-2xl overflow-hidden shadow-chat`}>
      {/* Premium Header */}
        <div className="gradient-header px-4 py-3.5 flex items-center gap-3" dir="rtl">
        <div className="relative">
          <div className="w-10 h-10 rounded-full bg-primary-foreground/20 backdrop-blur-sm flex items-center justify-center text-xl border border-primary-foreground/20">
            {flow.businessEmoji}
          </div>
          <div className="absolute -bottom-0.5 -left-0.5 w-3.5 h-3.5 rounded-full bg-chat-online border-2 border-primary-foreground pulse-online" />
        </div>
        <div className="flex-1 min-w-0">
          <div className="font-semibold text-sm text-primary-foreground truncate">{flow.businessName}</div>
          <div className="text-[11px] text-primary-foreground/70 flex items-center gap-1.5">
            <span className="w-1.5 h-1.5 rounded-full bg-chat-online inline-block" />
            מחובר עכשיו • עונים מיד
          </div>
        </div>
        <div className="flex items-center gap-1">
          <button className="w-8 h-8 rounded-full hover:bg-primary-foreground/10 flex items-center justify-center transition-colors">
            <Phone className="w-4 h-4 text-primary-foreground/80" />
          </button>
          <button className="w-8 h-8 rounded-full hover:bg-primary-foreground/10 flex items-center justify-center transition-colors">
            <MoreVertical className="w-4 h-4 text-primary-foreground/80" />
          </button>
        </div>
      </div>

      {/* Chat area with subtle pattern */}
      <div
        ref={scrollRef}
        className="flex-1 overflow-y-auto chat-scrollbar px-4 py-4 space-y-3"
        style={{
          backgroundImage: `radial-gradient(circle at 20px 20px, hsl(var(--border) / 0.3) 1px, transparent 1px)`,
          backgroundSize: '32px 32px',
        }}
      >
        {messages.map((msg) => (
          <ChatBubble key={msg.id} text={msg.text} sender={msg.sender} businessEmoji={flow.businessEmoji} />
        ))}
        {isTyping && <TypingIndicator businessEmoji={flow.businessEmoji} />}
      </div>

      {/* Quick replies */}
      {currentStep && !isTyping && (
        <QuickReplyChips options={currentStep.options} onSelect={handleSelect} />
      )}
    </div>
  );
};

export default ChatWindow;

export const ChatWidget = ({ businessType }: { businessType: BusinessType }) => {
  const [open, setOpen] = useState(false);
  const flow = chatFlows[businessType];

  return (
    <div className="fixed bottom-6 left-6 z-50" dir="ltr">
      {open && (
        <div className="mb-3 animate-slide-up">
          <div className="relative">
            <button
              onClick={() => setOpen(false)}
              className="absolute -top-2 -right-2 z-10 w-8 h-8 rounded-full bg-foreground text-background flex items-center justify-center shadow-lg hover:scale-110 transition-transform"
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
          className="w-16 h-16 rounded-full gradient-primary text-primary-foreground shadow-float flex items-center justify-center hover:scale-110 transition-all duration-300 animate-fade-in group"
        >
          <MessageCircle className="w-7 h-7 group-hover:scale-110 transition-transform" />
          {/* Notification badge */}
          <span className="absolute -top-1 -right-1 w-5 h-5 rounded-full bg-destructive text-[10px] font-bold flex items-center justify-center text-destructive-foreground border-2 border-background">
            1
          </span>
        </button>
      )}
    </div>
  );
};
