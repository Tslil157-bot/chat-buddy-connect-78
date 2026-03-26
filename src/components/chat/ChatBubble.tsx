import CategoryAvatar from "./CategoryAvatar";

interface ChatBubbleProps {
  text: string;
  sender: "bot" | "user";
  businessEmoji?: string;
  businessType?: string;
  avatarVariant?: string;
}

const ChatBubble = ({ text, sender, businessEmoji, businessType, avatarVariant = "default" }: ChatBubbleProps) => {
  const isBot = sender === "bot";

  return (
    <div
      className={`flex items-end gap-2 ${isBot ? "justify-end" : "justify-start flex-row-reverse"}`}
      dir="rtl"
    >
      {isBot && (
        businessType ? (
          <CategoryAvatar businessType={businessType} variant={avatarVariant} size={40} />
        ) : (
          <div className="flex-shrink-0 w-10 h-10 rounded-full gradient-primary flex items-center justify-center text-base mb-0.5 shadow-chip">
            <span className="text-sm">{businessEmoji || "🤖"}</span>
          </div>
        )
      )}
      <div
        className={`max-w-[78%] rounded-2xl px-4 py-2.5 text-sm leading-relaxed whitespace-pre-line ${
          isBot
            ? "bg-card text-card-foreground rounded-br-sm border border-border/50"
            : "gradient-cta text-primary-foreground rounded-bl-sm"
        }`}
      >
        {text}
      </div>
    </div>
  );
};

export default ChatBubble;
