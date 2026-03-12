import { Bot } from "lucide-react";

interface ChatBubbleProps {
  text: string;
  sender: "bot" | "user";
  businessEmoji?: string;
}

const ChatBubble = ({ text, sender, businessEmoji }: ChatBubbleProps) => {
  const isBot = sender === "bot";

  return (
    <div
      className={`flex items-end gap-2 animate-slide-up ${isBot ? "justify-end" : "justify-start flex-row-reverse"}`}
      dir="rtl"
    >
      {isBot && (
        <div className="flex-shrink-0 w-7 h-7 rounded-full gradient-header flex items-center justify-center text-sm mb-0.5">
          {businessEmoji ? (
            <span className="text-xs">{businessEmoji}</span>
          ) : (
            <Bot className="w-3.5 h-3.5 text-primary-foreground" />
          )}
        </div>
      )}
      <div
        className={`max-w-[78%] rounded-2xl px-4 py-2.5 text-sm leading-relaxed whitespace-pre-line ${
          isBot
            ? "bg-card text-card-foreground rounded-br-sm shadow-chip border border-border/50"
            : "gradient-primary text-primary-foreground rounded-bl-sm shadow-chip"
        }`}
      >
        {text}
      </div>
    </div>
  );
};

export default ChatBubble;
