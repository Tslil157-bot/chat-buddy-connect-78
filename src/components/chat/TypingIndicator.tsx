import CategoryAvatar from "./CategoryAvatar";

interface TypingIndicatorProps {
  businessEmoji?: string;
  businessType?: string;
  avatarVariant?: string;
}

const TypingIndicator = ({ businessEmoji, businessType, avatarVariant = "default" }: TypingIndicatorProps) => (
  <div className="flex items-end gap-2 animate-fade-in justify-end" dir="rtl">
    {businessType ? (
      <CategoryAvatar businessType={businessType} variant={avatarVariant} size={28} />
    ) : (
      <div className="flex-shrink-0 w-7 h-7 rounded-full gradient-primary flex items-center justify-center text-sm mb-0.5 shadow-chip">
        <span className="text-xs">{businessEmoji || "🤖"}</span>
      </div>
    )}
    <div className="bg-card text-card-foreground rounded-2xl rounded-br-sm px-5 py-3 flex items-center gap-1.5 border border-border/50">
      <span className="w-2 h-2 rounded-full bg-primary/60 animate-typing-dot-1" />
      <span className="w-2 h-2 rounded-full bg-primary/60 animate-typing-dot-2" />
      <span className="w-2 h-2 rounded-full bg-primary/60 animate-typing-dot-3" />
    </div>
  </div>
);

export default TypingIndicator;
