import type { ChatOption } from "@/data/chatFlows";

interface QuickReplyChipsProps {
  options: ChatOption[];
  onSelect: (option: ChatOption) => void;
  disabled?: boolean;
}

const QuickReplyChips = ({ options, onSelect, disabled }: QuickReplyChipsProps) => {
  return (
    <div className="px-4 py-3 bg-card/80 backdrop-blur-sm border-t border-border/50 animate-fade-in" dir="rtl">
      <p className="text-[11px] text-muted-foreground mb-2 font-medium">בחר תשובה 👇</p>
      <div className="flex flex-wrap gap-2 justify-start">
        {options.map((option) => (
          <button
            key={option.label}
            onClick={() => onSelect(option)}
            disabled={disabled}
            className="min-h-[44px] px-5 py-2.5 rounded-xl border-2 border-chat-chip-border bg-chat-chip-bg text-chat-chip-fg text-[13px] font-medium
              shadow-chip
              transition-all duration-200 ease-out
              hover:bg-chat-chip-hover-bg hover:border-chat-chip-hover-border hover:text-chat-chip-hover-fg hover:shadow-chip-hover hover:-translate-y-0.5
              active:scale-[0.97] active:translate-y-0
              disabled:opacity-50 disabled:pointer-events-none
              focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-1"
          >
            {option.label}
          </button>
        ))}
      </div>
    </div>
  );
};

export default QuickReplyChips;
