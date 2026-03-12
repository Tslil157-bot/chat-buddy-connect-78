interface ChatBubbleProps {
  text: string;
  sender: "bot" | "user";
}

const ChatBubble = ({ text, sender }: ChatBubbleProps) => {
  const isBot = sender === "bot";

  return (
    <div
      className={`flex animate-slide-up ${isBot ? "justify-end" : "justify-start"}`}
      dir="rtl"
    >
      <div
        className={`max-w-[80%] rounded-2xl px-4 py-2.5 text-sm leading-relaxed whitespace-pre-line ${
          isBot
            ? "bg-chat-bot-bg text-chat-bot-fg rounded-tr-sm"
            : "bg-chat-user-bg text-chat-user-fg rounded-tl-sm"
        }`}
      >
        {text}
      </div>
    </div>
  );
};

export default ChatBubble;
