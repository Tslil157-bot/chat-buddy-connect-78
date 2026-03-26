import type { Database } from "@/integrations/supabase/types";
import EmbeddableChatWindow from "@/components/chat/EmbeddableChatWindow";
import { Smartphone, Monitor } from "lucide-react";
import { useState } from "react";

type Business = Database["public"]["Tables"]["businesses"]["Row"];

interface ChatPreviewProps {
  business: Business;
}

const ChatPreview = ({ business }: ChatPreviewProps) => {
  const [mode, setMode] = useState<"mobile" | "desktop">("mobile");

  return (
    <div className="space-y-3" dir="rtl">
      <div className="flex items-center justify-between">
        <h3 className="text-lg font-bold text-foreground">תצוגה מקדימה</h3>
        <div className="flex items-center gap-1 bg-muted rounded-lg p-1">
          <button
            onClick={() => setMode("mobile")}
            className={`p-1.5 rounded-md transition-colors ${mode === "mobile" ? "bg-background shadow-sm" : ""}`}
          >
            <Smartphone className="w-4 h-4" />
          </button>
          <button
            onClick={() => setMode("desktop")}
            className={`p-1.5 rounded-md transition-colors ${mode === "desktop" ? "bg-background shadow-sm" : ""}`}
          >
            <Monitor className="w-4 h-4" />
          </button>
        </div>
      </div>

      <div className="flex justify-center">
        <div
          className={`border-2 border-border rounded-2xl overflow-hidden shadow-lg transition-all duration-300 ${
            mode === "mobile" ? "w-[360px] h-[640px]" : "w-full max-w-[500px] h-[600px]"
          }`}
        >
          <EmbeddableChatWindow business={business} previewMode key={JSON.stringify(business.chat_steps) + JSON.stringify(business.promotions)} />
        </div>
      </div>
    </div>
  );
};

export default ChatPreview;
