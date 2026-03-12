import type { ChatOption } from "@/data/chatFlows";

interface QuickReplyChipsProps {
  options: ChatOption[];
  onSelect: (option: ChatOption) => void;
  disabled?: boolean;
}

const QuickReplyChips = ({ options, onSelect, disabled }: QuickReplyChipsProps) => {
  return (
    <div className="px-3 py-3 border-t border-border bg-chat-widget-bg" dir="rtl">
      <div className="flex flex-wrap gap-2 justify-end">
        {options.map((option) => (
          <button
            key={option.label}
            onClick={() => onSelect(option)}
            disabled={disabled}
            className="min-h-[44px] px-4 py-2 rounded-full border border-chat-chip-border bg-chat-chip-bg text-chat-chip-fg text-sm font-medium
              transition-all duration-150 ease-out
              hover:bg-chat-chip-hover-bg hover:border-chat-chip-hover-border hover:text-chat-chip-hover-fg
              active:scale-95
              disabled:opacity-50 disabled:pointer-events-none
              focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            {option.label}
          </button>
        ))}
      </div>
    </div>
  );
};

export default QuickReplyChips;
