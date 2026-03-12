interface TypingIndicatorProps {
  businessEmoji?: string;
}

const TypingIndicator = ({ businessEmoji }: TypingIndicatorProps) => (
  <div className="flex items-end gap-2 animate-fade-in justify-end" dir="rtl">
    <div className="flex-shrink-0 w-7 h-7 rounded-full gradient-header flex items-center justify-center text-sm mb-0.5">
      <span className="text-xs">{businessEmoji || "🤖"}</span>
    </div>
    <div className="bg-card text-card-foreground rounded-2xl rounded-br-sm px-5 py-3 flex items-center gap-1.5 shadow-chip border border-border/50">
      <span className="w-2 h-2 rounded-full bg-primary/60 animate-typing-dot-1" />
      <span className="w-2 h-2 rounded-full bg-primary/60 animate-typing-dot-2" />
      <span className="w-2 h-2 rounded-full bg-primary/60 animate-typing-dot-3" />
    </div>
  </div>
);

export default TypingIndicator;
