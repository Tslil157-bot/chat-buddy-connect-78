const TypingIndicator = () => (
  <div className="flex items-start gap-2 animate-fade-in" dir="rtl">
    <div className="bg-chat-bot-bg text-chat-bot-fg rounded-2xl rounded-tr-sm px-4 py-3 flex items-center gap-1">
      <span className="w-2 h-2 rounded-full bg-muted-foreground animate-typing-dot-1" />
      <span className="w-2 h-2 rounded-full bg-muted-foreground animate-typing-dot-2" />
      <span className="w-2 h-2 rounded-full bg-muted-foreground animate-typing-dot-3" />
    </div>
  </div>
);

export default TypingIndicator;
