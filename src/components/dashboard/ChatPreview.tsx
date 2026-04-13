import type { Database } from "@/integrations/supabase/types";
import EmbeddableChatWindow from "@/components/chat/EmbeddableChatWindow";
import { Smartphone, Monitor, MessageCircle, X } from "lucide-react";
import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";

type Business = Database["public"]["Tables"]["businesses"]["Row"];

interface ChatPreviewProps {
  business: Business;
}

const ChatPreview = ({ business }: ChatPreviewProps) => {
  const [mode, setMode] = useState<"mobile" | "desktop">("mobile");
  const [chatOpen, setChatOpen] = useState(false);

  const gradient = `linear-gradient(135deg, ${business.primary_color}, ${business.secondary_color})`;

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
          className={`relative border-2 border-border rounded-2xl overflow-hidden shadow-lg transition-all duration-300 ${
            mode === "mobile" ? "w-[360px] h-[640px]" : "w-full max-w-[700px] h-[600px]"
          }`}
          style={{ background: "#f8fafc" }}
        >
          {/* Simulated website content */}
          <div className="absolute inset-0 p-6 overflow-hidden pointer-events-none select-none" dir="rtl">
            {/* Fake navbar */}
            <div className="flex items-center justify-between mb-6 px-4 py-3 rounded-xl bg-white shadow-sm">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-lg" style={{ background: gradient }} />
                <div className="w-20 h-3 rounded bg-gray-200" />
              </div>
              <div className="flex gap-3">
                <div className="w-12 h-2.5 rounded bg-gray-200" />
                <div className="w-12 h-2.5 rounded bg-gray-200" />
                <div className="w-12 h-2.5 rounded bg-gray-200" />
              </div>
            </div>

            {/* Fake hero */}
            <div className="text-center mb-6">
              <div className="w-48 h-5 rounded bg-gray-200 mx-auto mb-3" />
              <div className="w-64 h-3 rounded bg-gray-100 mx-auto mb-2" />
              <div className="w-56 h-3 rounded bg-gray-100 mx-auto mb-4" />
              <div className="w-32 h-9 rounded-lg mx-auto" style={{ background: gradient, opacity: 0.6 }} />
            </div>

            {/* Fake content cards */}
            <div className={`grid gap-3 ${mode === "desktop" ? "grid-cols-3" : "grid-cols-2"}`}>
              {[1, 2, 3, 4].map((i) => (
                <div key={i} className="bg-white rounded-xl p-3 shadow-sm">
                  <div className="w-full h-16 rounded-lg bg-gray-100 mb-2" />
                  <div className="w-3/4 h-2.5 rounded bg-gray-200 mb-1.5" />
                  <div className="w-1/2 h-2 rounded bg-gray-100" />
                </div>
              ))}
            </div>
          </div>

          {/* Chat window (positioned like real widget) */}
          <AnimatePresence>
            {chatOpen && (
              <motion.div
                initial={{ opacity: 0, y: 20, scale: 0.95 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: 20, scale: 0.95 }}
                transition={{ type: "spring", stiffness: 300, damping: 25 }}
                className="absolute z-20 rounded-2xl overflow-hidden shadow-2xl"
                style={{
                  left: 16,
                  bottom: 80,
                  width: mode === "mobile" ? "calc(100% - 32px)" : 380,
                  height: mode === "mobile" ? "calc(100% - 100px)" : 460,
                  boxShadow: `0 25px 60px rgba(0,0,0,0.3)`,
                }}
              >
                <EmbeddableChatWindow
                  business={business}
                  previewMode
                  key={JSON.stringify(business.chat_steps) + JSON.stringify(business.promotions)}
                />
              </motion.div>
            )}
          </AnimatePresence>

          {/* Toggle button (like real widget) */}
          <motion.button
            onClick={() => setChatOpen(!chatOpen)}
            className="absolute z-30 flex items-center justify-center cursor-pointer"
            style={{
              left: 16,
              bottom: 16,
              width: 56,
              height: 56,
              borderRadius: "50%",
              background: gradient,
              boxShadow: `0 8px 25px ${business.primary_color}66`,
              border: "none",
              color: "#fff",
            }}
            whileHover={{ scale: 1.1 }}
            whileTap={{ scale: 0.95 }}
          >
            <AnimatePresence mode="wait">
              {chatOpen ? (
                <motion.div
                  key="close"
                  initial={{ rotate: -90, opacity: 0 }}
                  animate={{ rotate: 0, opacity: 1 }}
                  exit={{ rotate: 90, opacity: 0 }}
                  transition={{ duration: 0.15 }}
                >
                  <X className="w-6 h-6" />
                </motion.div>
              ) : (
                <motion.div
                  key="open"
                  initial={{ rotate: 90, opacity: 0 }}
                  animate={{ rotate: 0, opacity: 1 }}
                  exit={{ rotate: -90, opacity: 0 }}
                  transition={{ duration: 0.15 }}
                >
                  <MessageCircle className="w-6 h-6" />
                </motion.div>
              )}
            </AnimatePresence>
          </motion.button>
        </div>
      </div>
    </div>
  );
};

export default ChatPreview;
