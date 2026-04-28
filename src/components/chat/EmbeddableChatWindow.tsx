import { useState, useEffect, useRef, useCallback, useMemo } from "react";
import { MessageCircle, Send, Sparkles } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import type { Database } from "@/integrations/supabase/types";
import { supabase } from "@/integrations/supabase/client";
import { chatFlows, type BusinessType } from "@/data/chatFlows";
import CategoryAvatar from "./CategoryAvatar";

type Business = Database["public"]["Tables"]["businesses"]["Row"];

interface ChatStep {
  id: string;
  messages: string[];
  options: { label: string; nextStepId: string; value?: string }[];
  collectField?: string;
  freeTextNextStepId?: string;
  freeTextPlaceholder?: string;
}

interface Message {
  id: string;
  text: string;
  sender: "bot" | "user";
}

interface EmbeddableChatWindowProps {
  business: Business;
  previewMode?: boolean;
}

/** Compute a lighter/darker variant for contrast */
function lightenHex(hex: string, amount: number): string {
  const num = parseInt(hex.replace("#", ""), 16);
  const r = Math.min(255, ((num >> 16) & 0xff) + amount);
  const g = Math.min(255, ((num >> 8) & 0xff) + amount);
  const b = Math.min(255, (num & 0xff) + amount);
  return `#${((r << 16) | (g << 8) | b).toString(16).padStart(6, "0")}`;
}

function isLightColor(hex: string): boolean {
  const num = parseInt(hex.replace("#", ""), 16);
  const r = (num >> 16) & 0xff;
  const g = (num >> 8) & 0xff;
  const b = num & 0xff;
  return (r * 299 + g * 587 + b * 114) / 1000 > 128;
}

function isValidPhoneNumber(value: string): boolean {
  const normalized = value.trim().replace(/[\s\-().]/g, "");
  const digits = normalized.replace(/\D/g, "");
  if (digits.length < 9 || digits.length > 15) return false;
  if (/^(\d)\1+$/.test(digits)) return false;

  const isIsraeliLocal = /^0[2-9]\d{7,8}$/.test(digits);
  const isIsraeliInternational = /^972[2-9]\d{7,8}$/.test(digits);
  const hasInternationalPrefix = normalized.startsWith("+") || digits.startsWith("00");
  const isInternational = hasInternationalPrefix && digits.length >= 10 && digits.length <= 15;

  return isIsraeliLocal || isIsraeliInternational || isInternational;
}

function isValidEmailAddress(value: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(value.trim());
}

function firstLeadValue(data: Record<string, string>, keys: string[]): string {
  return keys.map((key) => data[key]).find((value) => Boolean(value?.trim())) || "";
}

function normalizeLeadPayload(data: Record<string, string>): Record<string, string> {
  const customerName = firstLeadValue(data, ["customer_name", "שם", "name", "שם מלא"]);
  const customerPhone = firstLeadValue(data, ["customer_phone", "טלפון", "phone", "מספר טלפון", "נייד"]);
  const customerEmail = firstLeadValue(data, ["customer_email", "אימייל", "email", "מייל"]);

  return {
    ...data,
    customer_name: customerName,
    customer_phone: customerPhone,
    customer_email: customerEmail,
    "שם": customerName,
    "טלפון": customerPhone,
    "אימייל": customerEmail,
  };
}

/** Parse AI response bullet points OR inline comma-separated options into clickable buttons */
function parseAiBulletOptions(text: string): {
  cleanText: string;
  bulletOptions: { label: string; nextStepId: string; value: string }[];
} {
  const sanitizeInlineOption = (value: string) => value
    .replace(/^[-–—•*\s]+/, "")
    .replace(/[.?!…]+$/g, "")
    .replace(/^ו(?=[\u0590-\u05FF])/, "")
    .replace(/^(?:או|וגם|גם|למשל|כמו|בעיקר|אם זה|האם זה|זה|אולי|או אולי)\s+/i, "")
    .replace(/\s*וכו['׳]?\s*$/u, "")
    .replace(/\s*ועוד\s*$/u, "")
    .replace(/\s{2,}/g, " ")
    .trim();

  const toBulletOptions = (items: string[]) => {
    const uniqueItems = Array.from(new Set(items.map(sanitizeInlineOption).filter((item) => item.length >= 2 && item.length <= 30)));

    return uniqueItems.map((label) => ({
      label,
      nextStepId: "ai-answer",
      value: label,
    }));
  };

  const stripMarkdown = (value: string) => value
    .replace(/\*\*(.*?)\*\*/g, "$1")
    .replace(/__(.*?)__/g, "$1")
    .replace(/`([^`]+)`/g, "$1")
    .trim();

  const shouldKeepBulletAsOption = (value: string) => {
    const cleaned = stripMarkdown(sanitizeInlineOption(value));
    if (cleaned.length < 2 || cleaned.length > 34) return false;
    if (/[:：]/.test(cleaned)) return false;
    if (/[.!?…]$/.test(cleaned)) return false;
    const wordCount = cleaned.split(/\s+/).filter(Boolean).length;
    return wordCount <= 5;
  };

  // PRIORITY 1: Look for inline comma-separated options inside parentheses anywhere in text
  // e.g. "(בשר, דגים, צמחוני, פסטה וכו')"
  const parenMatch = text.match(/\(([^)]{6,})\)/);
  if (parenMatch) {
    const inner = parenMatch[1].replace(/\s*וכו['׳]?\s*/u, "").replace(/\s*ועוד\s*/u, "");
    const bulletOptions = toBulletOptions(inner.split(/[,،]\s*|\s+או\s+/));

    if (bulletOptions.length >= 2) {
      const cleanText = text
        .replace(/\s*\([^)]{6,}\)\s*/g, " ")
        .replace(/\s{2,}/g, " ")
        .trim();

      return { cleanText, bulletOptions };
    }
  }

  // PRIORITY 2: Look for bullet/numbered list lines
  const lines = text.split("\n");
  const bulletLines: string[] = [];
  const textLines: string[] = [];

  for (const line of lines) {
    const trimmed = line.trim();
    const bulletMatch = trimmed.match(/^(?:[*•\-]|\d+[.)]\s*)\s*(.+)/);
    if (bulletMatch && shouldKeepBulletAsOption(bulletMatch[1])) {
      bulletLines.push(stripMarkdown(bulletMatch[1].trim()));
    } else {
      textLines.push(line);
    }
  }

  if (bulletLines.length >= 2) {
    const bulletOptions = toBulletOptions(bulletLines.map((label) => label.replace(/[?？🔹🔸▪️▫️]/g, "").trim()));

    const cleanText = textLines
      .join("\n")
      .replace(/^למשל:?\s*$/gmu, "")
      .replace(/\n{3,}/g, "\n\n")
      .trim();

    return { cleanText, bulletOptions };
  }

  // PRIORITY 3: Look for inline comma/"או"-separated options in free text
  // e.g. "האם זה לנשנוש בריא, לסלט פירות, או למשהו ספציפי אחר?"
  // Only extract when the segment looks like a real question with chooseable options
  const candidateSegments = text
    .split(/[\n]/)
    .map((segment) => segment.replace(/[()]/g, " ").replace(/\s{2,}/g, " ").trim())
    .filter(Boolean);

  for (const segment of candidateSegments) {
    if (!segment.includes(",") && !segment.includes("،") && !/\s+או\s+/.test(segment)) continue;

    // Only split on commas if the segment looks like it's presenting choices
    // (contains a question word or ends with ?)
    const isQuestionContext = /[?？]/.test(segment) || /(?:האם|מה |איזה|איזו|מעדיפ|תרצ|בא לכם|מחפש|רוצ|איך |לאיזה|באיזה)/.test(segment);
    if (!isQuestionContext) continue;

    const listMatch = segment.match(/(?:האם זה|זה|אולי|או אולי|מה אתם אוהבים|מה אתה אוהב|מה את אוהבת|מעדיפים|מעדיפות|בא לכם|תרצו|תרצי|מחפש(?:ים)?|מחפשת|מחפשים|מחפשות)?\s*(.+)/);
    const candidate = (listMatch?.[1] || segment)
      .replace(/^[^\u0590-\u05FFA-Za-z0-9]*(?=(?:ל|עם|בלי|על|של|ב|מ)?[\u0590-\u05FFA-Za-z0-9])/u, "")
      .trim();

    const parts = candidate.split(/\s*[,،]\s*|\s+או\s+/);
    // All parts must look like short chooseable options (not sentence fragments)
    const allLookLikeOptions = parts.every((p) => shouldKeepBulletAsOption(p));
    if (!allLookLikeOptions) continue;

    const bulletOptions = toBulletOptions(parts);

    if (bulletOptions.length >= 2) {
      return { cleanText: text, bulletOptions };
    }
  }

  return { cleanText: text, bulletOptions: [] };
}

const EmbeddableChatWindow = ({ business, previewMode = false }: EmbeddableChatWindowProps) => {
  const fallbackFlow = chatFlows[business.business_type as BusinessType];

  // Built-in exit-intent conversion flow
  const exitIntentSteps = useMemo<ChatStep[]>(() => [
    {
      id: "exit-greeting",
      messages: [
        "👋 רגע לפני שעוזבים!",
        `יש לנו משהו מיוחד בשבילך ב${business.name} 🎁`
      ],
      options: [
        { label: "כן, מעוניין לשמוע! 😍", nextStepId: "ai-generate-offer", value: "interested" },
        { label: "רוצה לדבר עם נציג 💬", nextStepId: "sales-collect-name", value: "want_rep" },
        { label: "לא עכשיו", nextStepId: "exit-end", value: "not_now" },
      ],
      collectField: "exit_response",
    },
    {
      id: "exit-offer",
      messages: [
        `🎉 הנה הצעה בלעדית רק למי שכאן עכשיו!`,
        "דברו איתנו ונדאג לכם להצעה הכי טובה — בלי התחייבות."
      ],
      options: [
        { label: "שלחו לי הצעה בוואטסאפ 📲", nextStepId: "sales-collect-name", value: "accepted_offer" },
        { label: "קחו אותי לתפריט הראשי 📋", nextStepId: "start", value: "start_order" },
        { label: "יש לי שאלה לפני ❓", nextStepId: "ai-ask-again", value: "has_question" },
      ],
      collectField: "offer_response",
    },
    {
      id: "exit-feedback",
      messages: [
        "בטח! 💬 כתבו לנו את השאלה שלכם ונחזור אליכם עם תשובה:"
      ],
      options: [],
      freeTextNextStepId: "exit-feedback-response",
      freeTextPlaceholder: "מה השאלה שלכם? ✍️",
      collectField: "user_question",
    },
    {
      id: "exit-feedback-response",
      messages: [
        "תודה על השאלה! 🙏",
        "נשמח לענות לכם — שלחו לנו הודעה בוואטסאפ ונחזור אליכם מיד 💬"
      ],
      options: [
        { label: "שלחו את השאלה בוואטסאפ 📲", nextStepId: "sales-collect-name", value: "send_question" },
        { label: "קחו אותי לתפריט הראשי 📋", nextStepId: "start", value: "start_order" },
      ],
      collectField: "feedback_response",
    },
    {
      id: "exit-value",
      messages: [
        `ב${business.name} אנחנו מתאימים לכל לקוח את ההצעה הטובה ביותר 🌟`,
        "שלחו לנו הודעה ונחזור אליכם עם כל הפרטים!"
      ],
      options: [
        { label: "שלחו לי הצעה בוואטסאפ 📲", nextStepId: "sales-collect-name", value: "convinced" },
        { label: "קחו אותי לתפריט הראשי 📋", nextStepId: "start", value: "start_order" },
      ],
      collectField: "final_decision",
    },
    {
      id: "exit-end",
      messages: [
        "בסדר גמור! 😊",
        `אנחנו כאן בכל עת — אם תרצו לחזור, נשמח לעזור ב${business.name} 💛`
      ],
      options: [
        { label: "בעצם, כן — רוצה לשמוע 😄", nextStepId: "ai-generate-offer", value: "changed_mind" },
      ],
      collectField: "final_decision",
    },
  ], [business.name]);

  const steps = useMemo<ChatStep[]>(() => {
    const storedSteps = (business.chat_steps as unknown as ChatStep[]) || [];
    if (storedSteps.length > 0) return storedSteps;
    return fallbackFlow?.steps.map((step) => ({
      id: step.id,
      messages: [...step.messages],
      options: step.options.map((option) => ({
        label: option.label,
        nextStepId: option.nextStepId,
        value: option.value,
      })),
      collectField: step.collectField,
    })) || [];
  }, [business.chat_steps, business.business_type, fallbackFlow]);

  const isEmbeddedIframe = useMemo(() => window.self !== window.top, []);
  const [messages, setMessages] = useState<Message[]>([]);
  const [currentStep, setCurrentStep] = useState<ChatStep | null>(null);
  const [isTyping, setIsTyping] = useState(false);
  const [collected, setCollected] = useState<Record<string, string>>({});
  const [triggerType, setTriggerType] = useState<"chat" | "exit_intent">("chat");
  const [freeTextValue, setFreeTextValue] = useState("");
  const [isAiThinking, setIsAiThinking] = useState(false);
  const [showAlwaysInput, setShowAlwaysInput] = useState(true);
  const [logoLoadFailed, setLogoLoadFailed] = useState(false);
  const [leadLimitReached, setLeadLimitReached] = useState(false);
  const leadNotifiedRef = useRef(false);

  const notifyNewLead = useCallback((collectedData: Record<string, string>, tType: string, srcUrl: string) => {
    if (leadNotifiedRef.current) return;
    leadNotifiedRef.current = true;
    supabase.functions.invoke("notify-new-lead", {
      body: {
        business_id: business.id,
        collected_data: collectedData,
        trigger_type: tType,
        source_url: srcUrl,
      },
    }).catch((e) => console.error("Lead notification error:", e));
  }, [business.id]);
  const [isWidgetInitialized, setIsWidgetInitialized] = useState(previewMode || !isEmbeddedIframe);
  const [isVisualReady, setIsVisualReady] = useState(previewMode || !isEmbeddedIframe);
  const scrollRef = useRef<HTMLDivElement>(null);
  const pageLoadTime = useRef(Date.now());
  const scrollTimeoutsRef = useRef<number[]>([]);
  const hasInitialized = useRef(false);
  const startChatRef = useRef<(useReminder?: boolean, entryPoint?: string) => void>();
  const hasPostedReady = useRef(false);
  const shouldUseLogo = Boolean(business.logo_url && (business as any).avatar_display_mode !== "avatar" && !logoLoadFailed);

  const bgIsLight = useMemo(() => isLightColor(business.background_color), [business.background_color]);
  const primaryIsLight = useMemo(() => isLightColor(business.primary_color), [business.primary_color]);
  const secondaryIsLight = useMemo(() => isLightColor(business.secondary_color), [business.secondary_color]);

  // Header gradient uses primary→secondary, detect if text should be dark or light
  const headerIsLight = useMemo(() => primaryIsLight || secondaryIsLight, [primaryIsLight, secondaryIsLight]);
  const headerTextColor = useMemo(() => headerIsLight ? "#1a1a1a" : "#ffffff", [headerIsLight]);
  const headerSubTextColor = useMemo(() => headerIsLight ? "rgba(0,0,0,0.7)" : "#ffffff", [headerIsLight]);
  const headerTextShadow = useMemo(() => headerIsLight ? "none" : "0 1px 3px rgba(0,0,0,0.4)", [headerIsLight]);
  const headerBadgeBg = useMemo(() => headerIsLight ? "rgba(0,0,0,0.1)" : "rgba(255,255,255,0.25)", [headerIsLight]);
  const headerIconFallbackBg = useMemo(() => headerIsLight ? "rgba(0,0,0,0.08)" : "rgba(255,255,255,0.15)", [headerIsLight]);
  const headerIconColor = useMemo(() => headerIsLight ? "#1a1a1a" : "#ffffff", [headerIsLight]);

  // Compute derived colors
  const botBubbleBg = useMemo(() => {
    return bgIsLight
      ? lightenHex(business.primary_color, 200)
      : `${business.primary_color}20`;
  }, [business.primary_color, bgIsLight]);

  const optionTextColor = useMemo(() => {
    return bgIsLight ? business.primary_color : lightenHex(business.primary_color, 80);
  }, [business.primary_color, bgIsLight]);

  const optionBorderColor = useMemo(() => {
    return bgIsLight ? `${business.primary_color}60` : `${business.primary_color}80`;
  }, [business.primary_color, bgIsLight]);

  const scrollToBottom = useCallback(() => {
    scrollTimeoutsRef.current.forEach((timeoutId) => window.clearTimeout(timeoutId));

    scrollTimeoutsRef.current = [0, 80, 180, 320, 520].map((delay, index) =>
      window.setTimeout(() => {
        const container = scrollRef.current;
        if (!container) return;

        container.scrollTo({
          top: container.scrollHeight,
          behavior: index === 0 ? "auto" : "smooth",
        });
      }, delay)
    );
  }, []);

  const addBotMessages = useCallback((step: ChatStep) => {
    setIsTyping(true);
    setCurrentStep(null);

    let delay = 0;
    step.messages.forEach((msg, i) => {
      delay += i === 0 ? 600 : 800;
      setTimeout(() => {
        setMessages((prev) => [...prev, { id: `bot-${Date.now()}-${i}`, text: msg, sender: "bot" }]);
        scrollToBottom();
        if (i === step.messages.length - 1) {
          setTimeout(() => {
            setIsTyping(false);
            setCurrentStep(step);
            scrollToBottom();
          }, 200);
        }
      }, delay);
    });
  }, [scrollToBottom]);

  const [isExitIntentMode, setIsExitIntentMode] = useState(false);

  const startChat = useCallback((useReminder = false, entryPoint?: string) => {
    setMessages([]);
    setCurrentStep(null);
    setCollected({});
    setIsTyping(false);

    if (useReminder) {
      // Use the dedicated exit-intent conversion flow
      setIsExitIntentMode(true);
      // Pick the right entry step based on the entry point from the overlay
      if (entryPoint === "offer") {
        // Generate AI offer directly instead of static step
        setIsExitIntentMode(false);
        setMessages([{ id: `bot-${Date.now()}`, text: "🎁 רגע, מכין לך הצעה מיוחדת...", sender: "bot" }]);
        setIsTyping(true);
        setIsAiThinking(true);
        setCurrentStep(null);

        supabase.functions.invoke("chat-ai", {
          body: {
            question: "צור הצעה מפתה ללקוח",
            businessName: business.name,
            businessType: business.business_type,
            mode: "offer",
            aiContext: (business as any).ai_context || "",
            promotions: business.promotions || [],
          },
        }).then(({ data }) => {
          const offer = data?.answer || "יש לנו הצעה מיוחדת בשבילך! דברו איתנו לפרטים 🎁";
          // Find active promotion to show coupon/code
          const promos = (business.promotions as any[]) || [];
          const activePromo = promos.find((p: any) => p.active);
          const couponMsg = activePromo?.discount
            ? `\n\n🎟️ קוד ההטבה שלך: **${activePromo.discount}**\nהזינו אותו בעת ההזמנה כדי לממש!`
            : "";
          setMessages((prev) => [...prev, { id: `offer-${Date.now()}`, text: offer + couponMsg, sender: "bot" }]);
          scrollToBottom();
          setTimeout(() => {
            setIsTyping(false);
            setCurrentStep({
              id: "offer-collect-name",
              messages: [],
              options: [],
              freeTextNextStepId: "offer-collect-phone",
              freeTextPlaceholder: "הזינו את שמכם כדי לממש את ההטבה ✍️",
              collectField: "customer_name",
            });
            setIsAiThinking(false);
            scrollToBottom();
          }, 300);
        }).catch((e) => {
          console.error("AI offer error:", e);
          setMessages((prev) => [...prev, { id: `offer-err-${Date.now()}`, text: "יש לנו הצעה מיוחדת! דברו איתנו בוואטסאפ לפרטים 🎁", sender: "bot" }]);
          setIsTyping(false);
          setIsAiThinking(false);
          scrollToBottom();
        });
        return;
      }
      if (entryPoint === "question") {
        // Show AI question menu instead of old exit-feedback flow
        setIsExitIntentMode(false);
        setMessages([{ id: `bot-${Date.now()}`, text: "בטח! הנה כמה שאלות נפוצות, או כתבו שאלה משלכם 😊", sender: "bot" }]);
        setCurrentStep({
          id: "ai-questions-menu",
          messages: [],
          options: [
            { label: "מה שעות הפעילות שלכם? 🕐", nextStepId: "ai-answer", value: "מה שעות הפעילות שלכם?" },
            { label: "מה המחירים שלכם? 💰", nextStepId: "ai-answer", value: "מה המחירים שלכם?" },
            { label: "איפה אתם נמצאים? 📍", nextStepId: "ai-answer", value: "איפה אתם נמצאים?" },
            { label: "מה השירותים שאתם מציעים? 🛎️", nextStepId: "ai-answer", value: "מה השירותים שאתם מציעים?" },
            { label: "איך אפשר לקבוע תור? 📅", nextStepId: "ai-answer", value: "איך אפשר לקבוע תור?" },
            { label: "יש לכם מבצעים? 🎁", nextStepId: "ai-answer", value: "יש לכם מבצעים כרגע?" },
            { label: "מה מומלץ אצלכם? ⭐", nextStepId: "ai-answer", value: "מה הכי מומלץ אצלכם?" },
            { label: "שאלה אחרת... ✏️", nextStepId: "ai-ask-freetext", value: "freetext" },
          ],
          collectField: "question_choice",
        });
        return;
      }
      else if (entryPoint === "value") {
        // "value" entry → go directly to main menu with order/question options
        setIsExitIntentMode(false);
        const startStep = steps.find((step) => step.id === "start") || steps[0];
        if (startStep) {
          const aiOptions = [
            { label: "רוצה להזמין / להצטרף 🛒", nextStepId: "sales-collect-name", value: "want_to_order" },
            { label: "יש לי שאלה ❓", nextStepId: "ai-ask-again", value: "ask_question" },
          ];
          const augmented: ChatStep = {
            ...startStep,
            options: [
              ...startStep.options.filter(o => o.nextStepId !== "ai-ask-again" && o.nextStepId !== "sales-collect-name"),
              ...aiOptions,
            ],
          };
          addBotMessages(augmented);
        }
        return;
      }
      const firstStep = exitIntentSteps[0];
      if (firstStep) addBotMessages(firstStep);
      return;
    }

    setIsExitIntentMode(false);
    if (steps.length === 0) {
      setMessages([{ id: "welcome", text: business.welcome_message, sender: "bot" }]);
      return;
    }
    const startStep = steps.find((step) => step.id === "start") || steps[0];
    if (startStep) addBotMessages(startStep);
  }, [business, steps, exitIntentSteps, addBotMessages, scrollToBottom]);

  // Keep ref always pointing to latest startChat
  useEffect(() => {
    startChatRef.current = startChat;
  }, [startChat]);


  useEffect(() => {
    if (hasInitialized.current) return;
    hasInitialized.current = true;

    if (previewMode || !isEmbeddedIframe) {
      setIsWidgetInitialized(true);
      startChat(false);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isEmbeddedIframe, previewMode]);

  // Post chatflow-ready to parent only after the styled shell is painted
  useEffect(() => {
    if (previewMode || !isEmbeddedIframe || hasPostedReady.current) {
      return;
    }
    if (!isVisualReady) {
      return;
    }
    hasPostedReady.current = true;
    const raf1 = window.requestAnimationFrame(() => {
      const raf2 = window.requestAnimationFrame(() => {
        if (window.parent !== window) {
          window.parent.postMessage({ type: "chatflow-ready" }, "*");
        }
      });

      return () => window.cancelAnimationFrame(raf2);
    });

    return () => window.cancelAnimationFrame(raf1);
  }, [isEmbeddedIframe, isVisualReady, previewMode]);

  useEffect(() => {
    if (previewMode || !isEmbeddedIframe) {
      setIsVisualReady(true);
      return;
    }

    let cancelled = false;

    const markReady = async () => {
      try {
        if ("fonts" in document) {
          await (document as Document & { fonts?: FontFaceSet }).fonts?.ready;
        }
      } catch {
        // Ignore font readiness failures and continue with paint sync.
      }

      await new Promise<void>((resolve) => {
        window.requestAnimationFrame(() => {
          window.requestAnimationFrame(() => resolve());
        });
      });

      if (!cancelled) {
        setIsVisualReady(true);
      }
    };

    setIsVisualReady(false);
    hasPostedReady.current = false;
    markReady();

    return () => {
      cancelled = true;
    };
  }, [business.id, isEmbeddedIframe, previewMode]);

  // Auto-scroll when options appear so user never needs to scroll manually
  useEffect(() => {
    if (currentStep && !isTyping) {
      scrollToBottom();
    }
  }, [currentStep, isTyping, scrollToBottom]);

  // Listen for parent widget commands — use ref to always get latest startChat
  useEffect(() => {
    const handler = (e: MessageEvent) => {
      if (e.data?.type === "chatflow-open") {
        setTriggerType("chat");
        setIsWidgetInitialized(true);
        startChatRef.current?.(false);
        return;
      }

      if (e.data?.type === "chatflow-exit-intent") {
        setTriggerType("exit_intent");
        setIsWidgetInitialized(true);
        if (e.data.timeOnPage) {
          pageLoadTime.current = Date.now() - (e.data.timeOnPage * 1000);
        }
        startChatRef.current?.(true, e.data.entryPoint);
      }
    };
    window.addEventListener("message", handler);
    return () => window.removeEventListener("message", handler);
  }, []); // no deps — handler uses ref

  useEffect(() => {
    setLogoLoadFailed(false);
  }, [business.logo_url, business.id, (business as any).avatar_display_mode]);

  // Check lead limit on mount
  useEffect(() => {
    supabase.rpc("check_business_lead_limit", { p_business_id: business.id })
      .then(({ data }) => {
        const result = data as any;
        if (result && !result.allowed) {
          setLeadLimitReached(true);
        }
      });
  }, [business.id]);

  useEffect(() => {
    return () => {
      scrollTimeoutsRef.current.forEach((timeoutId) => window.clearTimeout(timeoutId));
    };
  }, []);

  const handleSelect = useCallback(async (option: { label: string; nextStepId: string; value?: string }) => {
    const nextCollected = option.value && currentStep?.collectField
      ? { ...collected, [currentStep.collectField]: option.label }
      : collected;

    setMessages((prev) => [...prev, { id: `user-${Date.now()}`, text: option.label, sender: "user" }]);
    scrollToBottom();

    if (option.value && currentStep?.collectField) {
      setCollected(nextCollected);
    }

    if (option.nextStepId === "whatsapp") {
      // Exit-intent: ensure name + phone are collected before opening WhatsApp
      const hasName = nextCollected["customer_name"] || nextCollected["שם"] || nextCollected["name"];
      const hasPhone = nextCollected["customer_phone"] || nextCollected["טלפון"] || nextCollected["phone"];
      if (triggerType === "exit_intent" && (!hasName || !hasPhone)) {
        setMessages((prev) => [...prev, { id: `bot-${Date.now()}`, text: `מעולה! 🎉 נשמח לעזור לך להצטרף ל${business.name}.\nמה השם שלך?`, sender: "bot" }]);
        setCurrentStep({
          id: "sales-collect-name",
          messages: [],
          options: [],
          freeTextNextStepId: "sales-collect-phone",
          freeTextPlaceholder: "הקלידו את שמכם ✍️",
          collectField: "customer_name",
        });
        scrollToBottom();
        return;
      }
      const timeOnPage = Math.round((Date.now() - pageLoadTime.current) / 1000);
      const chatHistory = [...messages, { id: `user-${Date.now()}`, text: option.label, sender: "user" }]
        .map(m => ({ text: m.text, sender: m.sender }));
      
      const answers = Object.values(nextCollected);
      const summary = answers.length > 0
        ? "\n\nהבחירות שלי:\n" + answers.map((v, i) => `${i + 1}. ${v}`).join("\n")
        : "";
      const waUrl = `https://wa.me/${business.whatsapp_number}?text=${encodeURIComponent(`שלום, אני מעוניין/ת בשירות מ${business.name}.${summary}`)}`;

      // Save lead FIRST, then open WhatsApp (fixes mobile where page navigates away)
      if (!leadLimitReached) {
        try {
          const leadPayload = {
            ...nextCollected,
            "שם": nextCollected["שם"] || nextCollected.customer_name || nextCollected.name || "",
            "טלפון": nextCollected["טלפון"] || nextCollected.customer_phone || nextCollected.phone || "",
            "אימייל": nextCollected["אימייל"] || nextCollected.customer_email || nextCollected.email || "",
          };
          await supabase.from("leads").insert({
            business_id: business.id,
            collected_data: leadPayload,
            source_url: window.location.href,
            trigger_type: triggerType,
            time_on_page_seconds: timeOnPage,
            chat_history: chatHistory,
          } as any);
          notifyNewLead(leadPayload, triggerType, window.location.href);
        } catch (e) {
          console.error("Lead insert error:", e);
        }
      }
      window.open(waUrl, "_blank");
      return;
    }

    // "Ask again" — show common question options as clickable buttons
    if (option.nextStepId === "ai-ask-again") {
      setMessages((prev) => [...prev, { id: `bot-${Date.now()}`, text: "בטח! הנה כמה שאלות נפוצות, או כתבו שאלה משלכם 😊", sender: "bot" }]);
      setCurrentStep({
        id: "ai-questions-menu",
        messages: [],
        options: [
          { label: "מה שעות הפעילות שלכם? 🕐", nextStepId: "ai-answer", value: "מה שעות הפעילות שלכם?" },
          { label: "מה המחירים שלכם? 💰", nextStepId: "ai-answer", value: "מה המחירים שלכם?" },
          { label: "איפה אתם נמצאים? 📍", nextStepId: "ai-answer", value: "איפה אתם נמצאים?" },
          { label: "מה השירותים שאתם מציעים? 🛎️", nextStepId: "ai-answer", value: "מה השירותים שאתם מציעים?" },
          { label: "איך אפשר לקבוע תור? 📅", nextStepId: "ai-answer", value: "איך אפשר לקבוע תור?" },
          { label: "יש לכם מבצעים? 🎁", nextStepId: "ai-answer", value: "יש לכם מבצעים כרגע?" },
          { label: "מה מומלץ אצלכם? ⭐", nextStepId: "ai-answer", value: "מה הכי מומלץ אצלכם?" },
          { label: "שאלה אחרת... ✏️", nextStepId: "ai-ask-freetext", value: "freetext" },
        ],
        collectField: "question_choice",
        freeTextNextStepId: undefined,
      });
      scrollToBottom();
      return;
    }

    // "Ask freetext" — open free text input
    if (option.nextStepId === "ai-ask-freetext") {
      setMessages((prev) => [...prev, { id: `bot-${Date.now()}`, text: "כתבו את השאלה שלכם ואענה מיד 😊", sender: "bot" }]);
      setCurrentStep(null);
      scrollToBottom();
      return;
    }

    // "Sales collect name" — start sales flow by collecting name
    if (option.nextStepId === "sales-collect-name") {
      setMessages((prev) => [...prev, { id: `bot-${Date.now()}`, text: `מעולה! 🎉 נשמח לעזור לך להצטרף ל${business.name}.\nמה השם שלך?`, sender: "bot" }]);
      setCurrentStep({
        id: "sales-collect-name",
        messages: [],
        options: [],
        freeTextNextStepId: "sales-collect-phone",
        freeTextPlaceholder: "הקלידו את שמכם ✍️",
        collectField: "customer_name",
      });
      scrollToBottom();
      return;
    }

    if (option.nextStepId === "ai-answer") {
      setIsAiThinking(true);
      setIsTyping(true);
      setCurrentStep(null);

      try {
        const chatHistory = [...messages, { id: `user-${Date.now()}`, text: option.label, sender: "user" as const }]
          .map(m => ({ text: m.text, sender: m.sender }));
        const { data } = await supabase.functions.invoke("chat-ai", {
          body: {
            question: option.value || option.label,
            businessName: business.name,
            businessType: business.business_type,
            chatHistory,
            aiContext: (business as any).ai_context || "",
            promotions: business.promotions || [],
          },
        });

        const answer = data?.answer || "סליחה, לא הצלחתי לענות. נסו לשאול שוב 🙏";
        const { cleanText, bulletOptions } = parseAiBulletOptions(answer);
        const uniqueFollowupOptions = Array.from(new Map([
          ...bulletOptions,
          { label: "רוצה להזמין / להצטרף 🛒", nextStepId: "sales-collect-name", value: "want_to_order" },
          { label: "יש לי עוד שאלה ❓", nextStepId: "ai-ask-again", value: "more_questions" },
          { label: "דברו איתי בוואטסאפ 📲", nextStepId: "whatsapp", value: "whatsapp" },
          { label: "חזרה לתפריט 📋", nextStepId: "start", value: "back_to_menu" },
        ].map((item) => [item.label, item])).values());
        
        setMessages((prev) => [...prev, { id: `ai-${Date.now()}`, text: cleanText || answer, sender: "bot" }]);
        scrollToBottom();

        setTimeout(() => {
          setIsTyping(false);
          setCurrentStep({
            id: "ai-followup",
            messages: [],
            options: uniqueFollowupOptions,
            collectField: "ai_followup",
          });
          setIsAiThinking(false);
          scrollToBottom();
        }, 300);
      } catch (e) {
        console.error("AI answer error:", e);
        setMessages((prev) => [...prev, { id: `ai-err-${Date.now()}`, text: "משהו השתבש, נסו שוב 🙏", sender: "bot" }]);
        setIsTyping(false);
        setIsAiThinking(false);
        scrollToBottom();
      }
      return;
    }

    // AI-generated offer
    if (option.nextStepId === "ai-generate-offer") {
      setIsAiThinking(true);
      setIsTyping(true);
      setCurrentStep(null);

      try {
        const { data } = await supabase.functions.invoke("chat-ai", {
          body: {
            question: "צור הצעה מפתה ללקוח",
            businessName: business.name,
            businessType: business.business_type,
            mode: "offer",
            aiContext: (business as any).ai_context || "",
            promotions: business.promotions || [],
          },
        });

        const offer = data?.answer || "יש לנו הצעה מיוחדת בשבילך! דברו איתנו לפרטים 🎁";

        setMessages((prev) => [...prev, { id: `offer-${Date.now()}`, text: offer, sender: "bot" }]);
        scrollToBottom();

        setTimeout(() => {
          setIsTyping(false);
          setCurrentStep({
            id: "offer-followup",
            messages: [],
            options: [
              { label: "מעוניין! שלחו לי בוואטסאפ 📲", nextStepId: "whatsapp", value: "accepted_offer" },
              { label: "יש לי שאלה לפני ❓", nextStepId: "ai-ask-again", value: "has_question" },
              { label: "חזרה לתפריט 📋", nextStepId: "start", value: "back_to_menu" },
            ],
            collectField: "offer_response",
          });
          setIsAiThinking(false);
          scrollToBottom();
        }, 300);
      } catch (e) {
        console.error("AI offer error:", e);
        setMessages((prev) => [...prev, { id: `offer-err-${Date.now()}`, text: "יש לנו הצעה מיוחדת! דברו איתנו בוואטסאפ לפרטים 🎁", sender: "bot" }]);
        setIsTyping(false);
        setIsAiThinking(false);
        scrollToBottom();
      }
      return;
    }

    // Search both exit intent and regular steps so the flow can transition
    const allSteps = [...exitIntentSteps, ...steps];
    const nextStep = allSteps.find((step) => step.id === option.nextStepId);
    if (nextStep) {
      if (option.nextStepId === "start") setCollected({});
      // Augment the start step with AI Q&A options so users can ask questions
      if (option.nextStepId === "start") {
        const aiOptions = [
          { label: "רוצה להזמין / להצטרף 🛒", nextStepId: "sales-collect-name", value: "want_to_order" },
          { label: "יש לי שאלה ❓", nextStepId: "ai-ask-again", value: "ask_question" },
        ];
        const augmented: ChatStep = {
          ...nextStep,
          options: [
            ...nextStep.options.filter(o => o.nextStepId !== "ai-ask-again" && o.nextStepId !== "sales-collect-name"),
            ...aiOptions,
          ],
        };
        addBotMessages(augmented);
      } else {
        // Check if this is a "dead-end" info step — all options lead to whatsapp/start only
        // Also check 2 levels deep (e.g. services→summary→whatsapp)
        const terminalIds = new Set(["whatsapp", "start"]);
        const isStepTerminal = (s: ChatStep) => s.options.length > 0 && s.options.every(
          o => terminalIds.has(o.nextStepId)
        );
        // A step is dead-end if all its options lead to terminal IDs or to other terminal steps
        const isDeadEnd = nextStep.options.length > 0 && nextStep.options.every(o => {
          if (terminalIds.has(o.nextStepId)) return true;
          const target = allSteps.find(s => s.id === o.nextStepId);
          return target ? isStepTerminal(target) : false;
        });
        if (isDeadEnd) {
          // Instead of showing generic static text, use AI to answer based on the user's selection
          setIsAiThinking(true);
          setIsTyping(true);
          setCurrentStep(null);

          supabase.functions.invoke("chat-ai", {
            body: {
              question: option.label,
              businessName: business.name,
              businessType: business.business_type,
              chatHistory: messages.map(m => ({ text: m.text, sender: m.sender })),
              aiContext: (business as any).ai_context || "",
              promotions: business.promotions || [],
            },
          }).then(({ data }) => {
            const answer = data?.answer || "סליחה, לא הצלחתי לענות. נסו לשאול שוב 🙏";
            const { cleanText, bulletOptions } = parseAiBulletOptions(answer);
            const uniqueFollowupOptions = Array.from(new Map([
              ...bulletOptions,
              { label: "רוצה להזמין / להצטרף 🛒", nextStepId: "sales-collect-name", value: "want_to_order" },
              { label: "יש לי עוד שאלה ❓", nextStepId: "ai-ask-again", value: "more_questions" },
              { label: "דברו איתי בוואטסאפ 📲", nextStepId: "whatsapp", value: "whatsapp" },
              { label: "חזרה לתפריט 📋", nextStepId: "start", value: "back_to_menu" },
            ].map((item) => [item.label, item])).values());
            
            setMessages((prev) => [...prev, { id: `ai-${Date.now()}`, text: cleanText || answer, sender: "bot" }]);
            scrollToBottom();

            setTimeout(() => {
              setIsTyping(false);
              setCurrentStep({
                id: "ai-followup",
                messages: [],
                options: uniqueFollowupOptions,
                collectField: "ai_followup",
              });
              setIsAiThinking(false);
              scrollToBottom();
            }, 300);
          }).catch((e) => {
            console.error("AI dead-end answer error:", e);
            // Fallback to original static step
            setIsTyping(false);
            setIsAiThinking(false);
            addBotMessages(nextStep);
          });
        } else {
          addBotMessages(nextStep);
        }
      }
    }
  }, [currentStep, collected, business, steps, exitIntentSteps, isExitIntentMode, addBotMessages, scrollToBottom, triggerType, messages]);

  const handleFreeTextSubmit = useCallback(async () => {
    const text = freeTextValue.trim();
    if (!text) return;

    const fieldKey = (currentStep?.collectField || "").toLowerCase();
    const isPhoneField = /phone|טלפון|נייד|מספר/.test(fieldKey);
    const isEmailField = /email|מייל|אימייל|דוא"?ל/.test(fieldKey);

    if (isPhoneField && !isValidPhoneNumber(text)) {
      setMessages((prev) => [
        ...prev,
        { id: `user-${Date.now()}`, text, sender: "user" },
        { id: `bot-err-${Date.now()}`, text: "מספר הטלפון לא נראה תקין 📱 אנא הזינו מספר אמיתי, לדוגמה: 0501234567", sender: "bot" },
      ]);
      setFreeTextValue("");
      scrollToBottom();
      return;
    }

    if (isEmailField && !isValidEmailAddress(text)) {
      setMessages((prev) => [
        ...prev,
        { id: `user-${Date.now()}`, text, sender: "user" },
        { id: `bot-err-${Date.now()}`, text: "כתובת המייל לא נראית תקינה ✉️ אנא הזינו מייל תקין, לדוגמה: name@example.com", sender: "bot" },
      ]);
      setFreeTextValue("");
      scrollToBottom();
      return;
    }

    setMessages((prev) => [...prev, { id: `user-${Date.now()}`, text, sender: "user" }]);
    if (currentStep?.collectField) {
      setCollected((prev) => ({ ...prev, [currentStep.collectField!]: text }));
    }
    setFreeTextValue("");
    scrollToBottom();

    // If the current step collects structured data (name, phone, email), use the old flow
    // Otherwise, treat free text as a question and route to AI
    const structuredFields = ["name", "phone", "email", "address", "שם", "טלפון", "מייל", "אימייל", "נייד", "customer"];
    const isStructuredInput = currentStep?.collectField && structuredFields.some(f => 
      currentStep.collectField!.toLowerCase().includes(f)
    );
    if (isStructuredInput && currentStep?.freeTextNextStepId) {
      // Handle offer collection steps inline
      if (currentStep.freeTextNextStepId === "offer-collect-phone") {
        setMessages((prev) => [...prev, { id: `bot-${Date.now()}`, text: "תודה! 📱 עכשיו הזינו את מספר הטלפון שלכם:", sender: "bot" }]);
        setCurrentStep({
          id: "offer-collect-phone",
          messages: [],
          options: [],
          freeTextNextStepId: "offer-done",
          freeTextPlaceholder: "מספר טלפון 📱",
          collectField: "customer_phone",
        });
        scrollToBottom();
        return;
      }
      // Handle sales collection steps inline
      if (currentStep.freeTextNextStepId === "sales-collect-phone") {
        setMessages((prev) => [...prev, { id: `bot-${Date.now()}`, text: "תודה! 📱 עכשיו הזינו את מספר הטלפון שלכם:", sender: "bot" }]);
        setCurrentStep({
          id: "sales-collect-phone",
          messages: [],
          options: [],
          freeTextNextStepId: "sales-collect-email",
          freeTextPlaceholder: "מספר טלפון 📱",
          collectField: "customer_phone",
        });
        scrollToBottom();
        return;
      }
      if (currentStep.freeTextNextStepId === "sales-collect-email") {
        setMessages((prev) => [...prev, { id: `bot-${Date.now()}`, text: "מעולה! 📧 ולבסוף, מה כתובת המייל שלכם?", sender: "bot" }]);
        setCurrentStep({
          id: "sales-collect-email",
          messages: [],
          options: [],
          freeTextNextStepId: "sales-done",
          freeTextPlaceholder: "כתובת מייל 📧",
          collectField: "customer_email",
        });
        scrollToBottom();
        return;
      }
      if (currentStep.freeTextNextStepId === "sales-done") {
        setMessages((prev) => [...prev, { id: `bot-${Date.now()}`, text: `🎉 תודה רבה! הפרטים שלכם נשמרו בהצלחה.\nצוות ${business.name} ייצור איתכם קשר בהקדם!`, sender: "bot" }]);
        // Save lead with all collected data
        const timeOnPage = Math.round((Date.now() - pageLoadTime.current) / 1000);
        const chatHistory = [...messages, { id: `user-${Date.now()}`, text, sender: "user" as const }]
          .map(m => ({ text: m.text, sender: m.sender }));
        const salesCollected = { ...collected, [currentStep.collectField!]: text };
        const leadPayload = {
          ...salesCollected,
          "שם": salesCollected["שם"] || salesCollected.customer_name || salesCollected.name || "",
          "טלפון": salesCollected["טלפון"] || salesCollected.customer_phone || salesCollected.phone || "",
          "אימייל": salesCollected["אימייל"] || salesCollected.customer_email || salesCollected.email || "",
        };
        supabase.from("leads").insert({
          business_id: business.id,
          collected_data: leadPayload,
          chat_history: chatHistory,
          trigger_type: triggerType,
          time_on_page_seconds: timeOnPage,
          source_url: window.location.href,
        }).then(() => notifyNewLead(leadPayload, triggerType, window.location.href));
        setTimeout(() => {
          setCurrentStep({
            id: "sales-followup",
            messages: [],
            options: [
              { label: "שלחו לי גם בוואטסאפ 📲", nextStepId: "whatsapp", value: "send_whatsapp" },
              { label: "יש לי שאלה ❓", nextStepId: "ai-ask-again", value: "has_question" },
              { label: "חזרה לתפריט 📋", nextStepId: "start", value: "back_to_menu" },
            ],
            collectField: "sales_followup",
          });
          scrollToBottom();
        }, 300);
        return;
      }
      if (currentStep.freeTextNextStepId === "offer-done") {
        setMessages((prev) => [...prev, { id: `bot-${Date.now()}`, text: "מעולה! 🎉 הפרטים שלכם נשמרו. נחזור אליכם בהקדם עם ההטבה!", sender: "bot" }]);
        // Save lead
        const timeOnPage = Math.round((Date.now() - pageLoadTime.current) / 1000);
        const chatHistory = [...messages, { id: `user-${Date.now()}`, text, sender: "user" as const }]
          .map(m => ({ text: m.text, sender: m.sender }));
        const offerCollected = { ...collected, [currentStep.collectField!]: text };
        const leadPayload = {
          ...offerCollected,
          "שם": offerCollected["שם"] || offerCollected.customer_name || offerCollected.name || "",
          "טלפון": offerCollected["טלפון"] || offerCollected.customer_phone || offerCollected.phone || "",
        };
        supabase.from("leads").insert({
          business_id: business.id,
          collected_data: leadPayload,
          chat_history: chatHistory,
          trigger_type: triggerType,
          time_on_page_seconds: timeOnPage,
          source_url: window.location.href,
        }).then(() => notifyNewLead(leadPayload, triggerType, window.location.href));
        setTimeout(() => {
          setCurrentStep({
            id: "offer-followup",
            messages: [],
            options: [
              { label: "שלחו לי גם בוואטסאפ 📲", nextStepId: "whatsapp", value: "accepted_offer" },
              { label: "יש לי שאלה ❓", nextStepId: "ai-ask-again", value: "has_question" },
              { label: "חזרה לתפריט 📋", nextStepId: "start", value: "back_to_menu" },
            ],
            collectField: "offer_response",
          });
          scrollToBottom();
        }, 300);
        return;
      }
      const allSteps = [...exitIntentSteps, ...steps];
      const nextStep = allSteps.find((s) => s.id === currentStep.freeTextNextStepId);
      if (nextStep) addBotMessages(nextStep);
      return;
    }

    // Otherwise, use AI to answer the question
    setIsAiThinking(true);
    setIsTyping(true);
    setCurrentStep(null);

    try {
      const chatHistory = messages.map(m => ({ text: m.text, sender: m.sender }));
      const { data, error } = await supabase.functions.invoke("chat-ai", {
        body: {
          question: text,
          businessName: business.name,
          businessType: business.business_type,
          chatHistory,
          aiContext: (business as any).ai_context || "",
          promotions: business.promotions || [],
        },
      });

      const answer = data?.answer || "סליחה, לא הצלחתי לענות. נסו לשאול שוב 🙏";
      const { cleanText, bulletOptions } = parseAiBulletOptions(answer);
      
      setMessages((prev) => [...prev, { id: `ai-${Date.now()}`, text: cleanText || answer, sender: "bot" }]);
      scrollToBottom();

      const followupOptions = [
        ...bulletOptions,
        { label: "רוצה להזמין / להצטרף 🛒", nextStepId: "sales-collect-name", value: "want_to_order" },
        { label: "יש לי עוד שאלה ❓", nextStepId: "ai-ask-again", value: "more_questions" },
        { label: "דברו איתי בוואטסאפ 📲", nextStepId: "whatsapp", value: "whatsapp" },
        { label: "חזרה לתפריט 📋", nextStepId: "start", value: "back_to_menu" },
      ];

      // After AI answers, show options to continue or go to WhatsApp
      setTimeout(() => {
        setIsTyping(false);
        setCurrentStep({
          id: "ai-followup",
          messages: [],
          options: followupOptions,
          collectField: "ai_followup",
        });
        setIsAiThinking(false);
        scrollToBottom();
      }, 300);
    } catch (e) {
      console.error("AI chat error:", e);
      setMessages((prev) => [...prev, { id: `ai-err-${Date.now()}`, text: "משהו השתבש, נסו שוב 🙏", sender: "bot" }]);
      setIsTyping(false);
      setIsAiThinking(false);
      scrollToBottom();
    }
  }, [freeTextValue, currentStep, exitIntentSteps, steps, addBotMessages, scrollToBottom, messages, business]);

  if (!isVisualReady) {
    return (
      <div
        style={{
          height: "100%",
          width: "100%",
          background: business.background_color,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        <div
          style={{
            width: 28,
            height: 28,
            borderRadius: 9999,
            border: `2px solid ${business.primary_color}33`,
            borderTopColor: business.primary_color,
            animation: "spin 0.8s linear infinite",
          }}
        />
      </div>
    );
  }

  return (
    <div
      className="flex flex-col h-full w-full overflow-hidden"
      style={{
        background: business.background_color,
        color: business.text_color,
        fontFamily: "'Heebo', 'Segoe UI', sans-serif",
      }}
    >
      {/* Header */}
      <div
        className="px-4 py-3.5 flex items-center gap-3 shrink-0"
        dir="rtl"
        style={{
          background: `linear-gradient(135deg, ${business.primary_color}, ${business.secondary_color})`,
        }}
      >
        {shouldUseLogo ? (
          <div
            className="w-11 h-11 rounded-xl overflow-hidden flex items-center justify-center shrink-0"
            style={{
              background: "rgba(255,255,255,0.9)",
              border: "2px solid rgba(255,255,255,0.3)",
              boxShadow: "0 2px 8px rgba(0,0,0,0.1)",
            }}
          >
            <img
              src={business.logo_url || undefined}
              alt={business.name}
              className="w-full h-full object-contain p-1"
              onError={() => setLogoLoadFailed(true)}
            />
          </div>
        ) : (
          <CategoryAvatar businessType={business.business_type} variant={(business as any).avatar_variant || "default"} size={64} className="border-2 border-white/30" />
        )}
        <div className="flex-1 min-w-0">
          <div className="font-extrabold text-lg truncate flex items-center gap-2" style={{ color: headerTextColor }}>
            {business.name}
            <span
              className="text-xs font-bold px-2.5 py-1 rounded-full tracking-wide flex items-center gap-1"
              style={{ background: headerBadgeBg, color: headerTextColor, boxShadow: "0 2px 8px rgba(0,0,0,0.15)" }}
            >
              <Sparkles className="w-3 h-3" />
              צ'אט חכם AI
            </span>
          </div>
          <div className="text-sm font-semibold flex items-center gap-1.5 mt-0.5" style={{ color: headerSubTextColor, textShadow: headerTextShadow }}>
            <span className="w-2.5 h-2.5 rounded-full inline-block" style={{ background: "#4ade80", boxShadow: "0 0 6px #4ade80" }} />
            מחובר עכשיו • עונים מיד
          </div>
        </div>
      </div>

      {/* Messages */}
      <div
        ref={scrollRef}
        className="flex-1 overflow-y-auto px-4 py-4 space-y-3"
        dir="rtl"
        style={{ minHeight: 0 }}
      >
        <AnimatePresence>
          {messages.map((msg) => (
            <motion.div
              key={msg.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ type: "spring", stiffness: 300, damping: 25 }}
            >
              <div className={`flex items-end gap-2 ${msg.sender === "bot" ? "justify-end" : "justify-start flex-row-reverse"}`}>
                {msg.sender === "bot" && (
                  shouldUseLogo ? (
                    <div className="w-10 h-10 rounded-xl overflow-hidden flex items-center justify-center shrink-0" style={{ background: "rgba(255,255,255,0.9)", border: `1.5px solid ${business.primary_color}30` }}>
                      <img src={business.logo_url || undefined} alt={business.name} className="w-full h-full object-contain p-0.5" onError={() => setLogoLoadFailed(true)} />
                    </div>
                  ) : (
                    <CategoryAvatar businessType={business.business_type} variant={(business as any).avatar_variant || "default"} size={56} />
                  )
                )}
                <div
                  className="max-w-[72%] px-4 py-2.5 text-sm leading-relaxed whitespace-pre-line"
                  style={{
                    background: msg.sender === "bot" ? botBubbleBg : business.primary_color,
                    color: msg.sender === "bot" ? business.text_color : (primaryIsLight ? "#1a1a1a" : "#fff"),
                    borderRadius: msg.sender === "bot" ? "16px 16px 4px 16px" : "16px 16px 16px 4px",
                  }}
                >
                  {msg.text}
                </div>
              </div>
            </motion.div>
          ))}
        </AnimatePresence>

        {isTyping && (
          <div className="flex items-end gap-2 justify-end" dir="rtl">
            <div className="rounded-2xl px-4 py-3 flex gap-1" style={{ background: botBubbleBg }}>
              {[0, 1, 2].map((i) => (
                <span
                  key={i}
                  className="w-2 h-2 rounded-full animate-bounce"
                  style={{ background: business.primary_color, animationDelay: `${i * 0.15}s` }}
                />
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Free text input for specific freeTextNextStepId steps */}
      <AnimatePresence>
        {currentStep && !isTyping && currentStep.freeTextNextStepId && (() => {
          const fieldKey = (currentStep?.collectField || "").toLowerCase();
          const isPhoneField = /phone|טלפון|נייד|מספר/.test(fieldKey);
          const isEmailField = /email|מייל|אימייל|דוא"?ל/.test(fieldKey);
          const trimmed = freeTextValue.trim();
          const phoneInvalid = isPhoneField && trimmed.length > 0 && !isValidPhoneNumber(trimmed);
          const emailInvalid = isEmailField && trimmed.length > 0 && !isValidEmailAddress(trimmed);
          const invalid = phoneInvalid || emailInvalid;
          const errorColor = "#ef4444";
          return (
          <motion.div
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 15 }}
            className="shrink-0 px-4 pb-4 pt-2"
            dir="rtl"
            style={{
              borderTop: `1px solid ${business.primary_color}15`,
              background: business.background_color,
            }}
          >
            <div className="flex gap-2 items-center">
              <input
                type={isEmailField ? "email" : isPhoneField ? "tel" : "text"}
                inputMode={isPhoneField ? "tel" : isEmailField ? "email" : "text"}
                value={freeTextValue}
                onChange={(e) => setFreeTextValue(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && !invalid && handleFreeTextSubmit()}
                placeholder={currentStep.freeTextPlaceholder || "כתבו כאן..."}
                aria-invalid={invalid}
                className="flex-1 px-4 py-2.5 rounded-xl text-sm transition-colors"
                style={{
                  border: `1.5px solid ${invalid ? errorColor : optionBorderColor}`,
                  background: "transparent",
                  color: invalid ? errorColor : business.text_color,
                  outline: "none",
                }}
              />
              <button
                onClick={handleFreeTextSubmit}
                disabled={!freeTextValue.trim() || invalid}
                className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0 transition-opacity"
                style={{
                  background: `linear-gradient(135deg, ${business.primary_color}, ${business.secondary_color})`,
                  color: primaryIsLight ? "#1a1a1a" : "#fff",
                  opacity: freeTextValue.trim() && !invalid ? 1 : 0.4,
                }}
              >
                <Send className="w-4 h-4" />
              </button>
            </div>
            {invalid && (
              <p className="text-xs mt-1.5 px-1" style={{ color: errorColor }}>
                {phoneInvalid
                  ? "מספר הטלפון לא תקין 📱 לדוגמה: 0501234567"
                  : "כתובת המייל לא תקינה ✉️ לדוגמה: name@example.com"}
              </p>
            )}
          </motion.div>
          );
        })()}
      </AnimatePresence>

      {/* Quick reply options */}
      <AnimatePresence>
        {currentStep && !isTyping && !currentStep.freeTextNextStepId && currentStep.options.length > 0 && (
          <motion.div
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 15 }}
            className="shrink-0 px-4 pb-2 pt-2 flex flex-wrap gap-2 justify-end"
            dir="rtl"
            style={{
              borderTop: `1px solid ${business.primary_color}15`,
              background: business.background_color,
            }}
          >
            {currentStep.options.map((opt, i) => (
              <motion.button
                key={i}
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: i * 0.05 }}
                onClick={() => handleSelect(opt)}
                className="px-4 py-2.5 rounded-xl text-sm font-medium transition-all"
                style={{
                  border: `1.5px solid ${optionBorderColor}`,
                  color: optionTextColor,
                  background: "transparent",
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.background = business.primary_color;
                  e.currentTarget.style.color = primaryIsLight ? "#1a1a1a" : "#fff";
                  e.currentTarget.style.borderColor = business.primary_color;
                  e.currentTarget.style.transform = "scale(1.03)";
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.background = "transparent";
                  e.currentTarget.style.color = optionTextColor;
                  e.currentTarget.style.borderColor = optionBorderColor;
                  e.currentTarget.style.transform = "scale(1)";
                }}
              >
                {opt.label}
              </motion.button>
            ))}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Always-visible AI input bar (when no specific freeText step is active) */}
      {!isTyping && !(currentStep?.freeTextNextStepId) && (
        <div
          className="shrink-0 px-4 pb-4 pt-2"
          dir="rtl"
          style={{
            borderTop: `1px solid ${business.primary_color}15`,
            background: business.background_color,
          }}
        >
          <div className="flex gap-2 items-center">
            <input
              type="text"
              value={freeTextValue}
              onChange={(e) => setFreeTextValue(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && handleFreeTextSubmit()}
              placeholder="יש לכם שאלה? כתבו כאן... 💬"
              className="flex-1 px-4 py-2.5 rounded-xl text-sm"
              style={{
                border: `1.5px solid ${optionBorderColor}`,
                background: "transparent",
                color: business.text_color,
                outline: "none",
              }}
            />
            <button
              onClick={handleFreeTextSubmit}
              disabled={!freeTextValue.trim() || isAiThinking}
              className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0 transition-opacity"
              style={{
                background: `linear-gradient(135deg, ${business.primary_color}, ${business.secondary_color})`,
                color: primaryIsLight ? "#1a1a1a" : "#fff",
                opacity: freeTextValue.trim() && !isAiThinking ? 1 : 0.4,
              }}
            >
              <Send className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}
      {/* NXTCHAT branding */}
      <div className="px-3 py-1.5 text-center border-t" style={{ borderColor: `${business.primary_color}22` }}>
        <a
          href="https://chat-buddy-connect-78.lovable.app"
          target="_blank"
          rel="noopener noreferrer"
          className="text-[10px] font-medium opacity-50 hover:opacity-80 transition-opacity"
          style={{ color: business.text_color }}
        >
          ⚡ Powered by <span className="font-bold">NXTCHAT</span>
        </a>
      </div>
    </div>
  );
};

export default EmbeddableChatWindow;
