import { useState, useEffect, useRef, useCallback, useMemo } from "react";
import { MessageCircle, X, Phone, MoreVertical, Send } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { supabase } from "@/integrations/supabase/client";
import type { BusinessType, ChatOption, ChatStep, ChatFlow } from "@/data/chatFlows";
import { chatFlows } from "@/data/chatFlows";
import ChatBubble from "./ChatBubble";
import TypingIndicator from "./TypingIndicator";
import QuickReplyChips from "./QuickReplyChips";
import CategoryAvatar from "./CategoryAvatar";

interface Message {
  id: string;
  text: string;
  sender: "bot" | "user";
}

interface ChatWindowProps {
  businessType: BusinessType;
  fullPage?: boolean;
  onClose?: () => void;
  customFlow?: ChatFlow;
  exitIntentEntry?: ExitIntentEntryPoint;
}

export type ExitIntentEntryPoint = "offer" | "question" | "value";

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

function parseAiBulletOptions(text: string): {
  cleanText: string;
  bulletOptions: ChatOption[];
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
    const uniqueItems = Array.from(
      new Set(items.map(sanitizeInlineOption).filter((item) => item.length >= 2 && item.length <= 30))
    );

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
    return cleaned.split(/\s+/).filter(Boolean).length <= 5;
  };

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
    return {
      cleanText: textLines.join("\n").replace(/^למשל:?\s*$/gmu, "").replace(/\n{3,}/g, "\n\n").trim(),
      bulletOptions: toBulletOptions(bulletLines.map((label) => label.replace(/[?？🔹🔸▪️▫️]/g, "").trim())),
    };
  }

  return { cleanText: text, bulletOptions: [] };
}

const ChatWindow = ({ businessType, fullPage = false, onClose, customFlow, exitIntentEntry }: ChatWindowProps) => {
  const flow = customFlow || chatFlows[businessType];
  const exitIntentSteps = useMemo<ChatStep[]>(() => [
    {
      id: "exit-greeting",
      messages: [
        "👋 רגע לפני שעוזבים!",
        `יש לנו משהו מיוחד בשבילך ב${flow.businessName} 🎁`
      ],
      options: [
        { label: "כן, מעוניין לשמוע! 😍", nextStepId: "ai-generate-offer", value: "interested" },
        { label: "רוצה לדבר עם נציג 💬", nextStepId: "exit-collect-name", value: "want_rep" },
        { label: "לא עכשיו", nextStepId: "exit-end", value: "not_now" },
      ],
      collectField: "exit_response",
    },
    {
      id: "exit-offer",
      messages: [
        "🎉 הנה הצעה בלעדית רק למי שכאן עכשיו!",
        "דברו איתנו ונדאג לכם להצעה הכי טובה — בלי התחייבות."
      ],
      options: [
        { label: "שלחו לי הצעה בוואטסאפ 📲", nextStepId: "exit-collect-name", value: "accepted_offer" },
        { label: "קחו אותי לתפריט הראשי 📋", nextStepId: "start", value: "start_order" },
        { label: "יש לי שאלה לפני ❓", nextStepId: "ai-ask-again", value: "has_question" },
      ],
      collectField: "offer_response",
    },
    {
      id: "exit-collect-name",
      messages: ["מעולה! ✨ קודם, מה השם שלך?"],
      options: [],
      freeTextNextStepId: "exit-collect-phone",
      freeTextPlaceholder: "השם שלך ✍️",
      collectField: "שם",
    },
    {
      id: "exit-collect-phone",
      messages: ["תודה! 📱 ומה מספר הטלפון שלך?"],
      options: [],
      freeTextNextStepId: "whatsapp",
      freeTextPlaceholder: "מספר טלפון 📞",
      collectField: "טלפון",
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
        "נשמח לענות לכם — נשלח אליכם הצעה בוואטסאפ 💬"
      ],
      options: [
        { label: "שלחו את השאלה בוואטסאפ 📲", nextStepId: "exit-collect-name", value: "send_question" },
        { label: "קחו אותי לתפריט הראשי 📋", nextStepId: "start", value: "start_order" },
      ],
      collectField: "feedback_response",
    },
    {
      id: "exit-value",
      messages: [
        `ב${flow.businessName} אנחנו מתאימים לכל לקוח את ההצעה הטובה ביותר 🌟`,
        "שלחו לנו הודעה ונחזור אליכם עם כל הפרטים!"
      ],
      options: [
        { label: "שלחו לי הצעה בוואטסאפ 📲", nextStepId: "exit-collect-name", value: "convinced" },
        { label: "קחו אותי לתפריט הראשי 📋", nextStepId: "start", value: "start_order" },
      ],
      collectField: "final_decision",
    },
    {
      id: "exit-end",
      messages: [
        "בסדר גמור! 😊",
        `אנחנו כאן בכל עת — אם תרצו לחזור, נשמח לעזור ב${flow.businessName} 💛`
      ],
      options: [
        { label: "בעצם, כן — רוצה לשמוע 😄", nextStepId: "ai-generate-offer", value: "changed_mind" },
      ],
      collectField: "final_decision",
    },
  ], [flow.businessName]);
  const initialExitStepId = exitIntentEntry === "question" ? "exit-feedback" : exitIntentEntry === "value" ? "exit-value" : "exit-offer";
  const [messages, setMessages] = useState<Message[]>([]);
  const [currentStep, setCurrentStep] = useState<ChatStep | null>(null);
  const [isTyping, setIsTyping] = useState(false);
  const [collected, setCollected] = useState<Record<string, string>>({});
  const [idleTimer, setIdleTimer] = useState<ReturnType<typeof setTimeout> | null>(null);
  const [idleSent, setIdleSent] = useState(false);
  const [freeTextValue, setFreeTextValue] = useState("");
  const [isAiThinking, setIsAiThinking] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = useCallback(() => {
    setTimeout(() => {
      scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: "smooth" });
    }, 50);
  }, []);

  const addBotMessages = useCallback(
    (step: ChatStep) => {
      setIsTyping(true);
      setCurrentStep(null);

      let delay = 0;
      step.messages.forEach((msg, i) => {
        delay += i === 0 ? 600 : 800;
        setTimeout(() => {
          setMessages((prev) => [
            ...prev,
            { id: `bot-${Date.now()}-${i}`, text: msg, sender: "bot" },
          ]);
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
    },
    [scrollToBottom]
  );

  useEffect(() => {
    setMessages([]);
    setCurrentStep(null);
    setCollected({});
    setIdleSent(false);
    let startStep;
    if (exitIntentEntry === "question") {
      // Show AI question menu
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
    } else if (exitIntentEntry === "value") {
      startStep = flow.steps.find((s) => s.id === "start");
      if (startStep) addBotMessages(startStep);
    } else if (exitIntentEntry === "offer") {
      // Generate AI offer directly
      setMessages([{ id: `bot-${Date.now()}`, text: "🎁 רגע, מכין לך הצעה מיוחדת...", sender: "bot" }]);
      setIsTyping(true);
      setIsAiThinking(true);
      setCurrentStep(null);

      supabase.functions.invoke("chat-ai", {
        body: {
          question: "צור הצעה מפתה ללקוח",
          businessName: flow.businessName,
          businessType: businessType,
          mode: "offer",
        },
      }).then(({ data }) => {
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
      }).catch((e) => {
        console.error("AI offer error:", e);
        setMessages((prev) => [...prev, { id: `offer-err-${Date.now()}`, text: "יש לנו הצעה מיוחדת! דברו איתנו בוואטסאפ לפרטים 🎁", sender: "bot" }]);
        setIsTyping(false);
        setIsAiThinking(false);
        scrollToBottom();
      });
    } else if (exitIntentEntry) {
      startStep = exitIntentSteps.find((step) => step.id === initialExitStepId);
      if (startStep) addBotMessages(startStep);
    } else {
      startStep = flow.steps.find((s) => s.id === "start");
      if (startStep) addBotMessages(startStep);
    }
  }, [businessType, flow.steps, addBotMessages, exitIntentEntry, exitIntentSteps, initialExitStepId]);

  useEffect(() => {
    if (idleTimer) clearTimeout(idleTimer);
    if (idleSent) return;
    const timer = setTimeout(() => {
      setMessages((prev) => [
        ...prev,
        { id: `idle-${Date.now()}`, text: flow.idleReminderMessage, sender: "bot" },
      ]);
      setIdleSent(true);
      scrollToBottom();
    }, 30000);
    setIdleTimer(timer);
    return () => clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [messages.length]);

  const handleSelect = useCallback(
    async (option: ChatOption) => {
      setIdleSent(false);
      setMessages((prev) => [
        ...prev,
        { id: `user-${Date.now()}`, text: option.label, sender: "user" },
      ]);
      scrollToBottom();

      if (option.value && currentStep?.collectField) {
        setCollected((prev) => ({ ...prev, [currentStep.collectField!]: option.value! }));
      }

      if (option.nextStepId === "whatsapp") {
        // In exit-intent flow: collect name + phone first if not collected yet
        if (exitIntentEntry && (!collected["שם"] || !collected["טלפון"])) {
          const collectStep = exitIntentSteps.find((s) => s.id === "exit-collect-name");
          if (collectStep) {
            addBotMessages(collectStep);
            return;
          }
        }
        const summary = Object.entries(collected)
          .map(([k, v]) => `${k}: ${v}`)
          .join(", ");
        const text = encodeURIComponent(
          `שלום, אני מעוניין ב${flow.businessName}. ${summary ? `פרטים: ${summary}` : ""}`
        );
        window.open(`https://wa.me/${flow.whatsappNumber}?text=${text}`, "_blank");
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

      // "AI answer" — send the selected question to AI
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
              businessName: flow.businessName,
              businessType: businessType,
              chatHistory,
            },
          });

          const answer = data?.answer || "סליחה, לא הצלחתי לענות. נסו לשאול שוב 🙏";
          const { cleanText, bulletOptions } = parseAiBulletOptions(answer);
          const followupOptions = Array.from(new Map([
            ...bulletOptions,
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
              options: followupOptions,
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
              businessName: flow.businessName,
              businessType: businessType,
              mode: "offer",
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

      // Search both exit intent and regular steps so the flow can transition between them
      const nextStep = exitIntentSteps.find((s) => s.id === option.nextStepId)
        || flow.steps.find((s) => s.id === option.nextStepId);
      if (nextStep) {
        if (option.nextStepId === "start") setCollected({});
        addBotMessages(nextStep);
      }
    },
    [currentStep, collected, flow, addBotMessages, scrollToBottom, exitIntentSteps]
  );

  const handleFreeTextSubmit = useCallback(async () => {
    const text = freeTextValue.trim();
    if (!text) return;

    // Validate phone / email when collecting structured contact info
    const fieldKey = (currentStep?.collectField || "").toLowerCase();
    const isPhoneField = /phone|טלפון|נייד|מספר/.test(fieldKey);
    const isEmailField = /email|מייל|אימייל|דוא"?ל/.test(fieldKey);

    if (isPhoneField) {
      if (!isValidPhoneNumber(text)) {
        setMessages((prev) => [
          ...prev,
          { id: `user-${Date.now()}`, text, sender: "user" },
          { id: `bot-err-${Date.now()}`, text: "מספר הטלפון לא נראה תקין 📱 אנא הזינו מספר אמיתי, לדוגמה: 0501234567", sender: "bot" },
        ]);
        setFreeTextValue("");
        scrollToBottom();
        return;
      }
    }

    if (isEmailField) {
      if (!isValidEmailAddress(text)) {
        setMessages((prev) => [
          ...prev,
          { id: `user-${Date.now()}`, text, sender: "user" },
          { id: `bot-err-${Date.now()}`, text: "כתובת המייל לא נראית תקינה ✉️ אנא הזינו כתובת אימייל בפורמט הנכון (לדוגמה: name@example.com)", sender: "bot" },
        ]);
        setFreeTextValue("");
        scrollToBottom();
        return;
      }
    }

    setMessages((prev) => [...prev, { id: `user-${Date.now()}`, text, sender: "user" }]);
    if (currentStep?.collectField) {
      setCollected((prev) => ({ ...prev, [currentStep.collectField!]: text }));
    }
    setFreeTextValue("");
    scrollToBottom();

    // If the current step collects structured data (name, phone, email), use the old flow
    const structuredFields = ["name", "phone", "email", "address", "שם", "טלפון", "מייל", "אימייל", "נייד"];
    const isStructuredInput = currentStep?.collectField && structuredFields.some(f => 
      (currentStep.collectField as string).toLowerCase().includes(f)
    );
    if (isStructuredInput && (currentStep as any)?.freeTextNextStepId) {
      const nextStepId = (currentStep as any).freeTextNextStepId;
      const nextStep = exitIntentSteps.find((s) => s.id === nextStepId) || flow.steps.find((s) => s.id === nextStepId);
      if (nextStep) addBotMessages(nextStep);
      return;
    }

    // Otherwise, use AI to answer
    setIsAiThinking(true);
    setIsTyping(true);
    setCurrentStep(null);

    try {
      const chatHistory = messages.map(m => ({ text: m.text, sender: m.sender }));
      const { data } = await supabase.functions.invoke("chat-ai", {
        body: {
          question: text,
          businessName: flow.businessName,
          businessType: businessType,
          chatHistory,
        },
      });

      const answer = data?.answer || "סליחה, לא הצלחתי לענות. נסו לשאול שוב 🙏";
      const { cleanText, bulletOptions } = parseAiBulletOptions(answer);
      const followupOptions = Array.from(new Map([
        ...bulletOptions,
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
  }, [freeTextValue, currentStep, exitIntentSteps, flow, businessType, addBotMessages, scrollToBottom, messages]);

  return (
    <div className={`flex flex-col ${fullPage ? "h-screen max-w-lg mx-auto" : "h-[520px] w-[calc(100vw-2rem)] sm:w-[400px] max-w-[400px]"} bg-chat-widget-bg rounded-2xl overflow-hidden shadow-chat border border-border/50`}>
      {/* Header */}
      <div className="gradient-header px-4 py-3.5 flex items-center gap-3 relative overflow-hidden" dir="rtl">
        {/* Subtle header glow */}
        <div className="absolute inset-0 bg-gradient-to-l from-primary/10 to-transparent pointer-events-none" />
        <div className="relative">
          <CategoryAvatar businessType={businessType} size={44} className="border border-primary-foreground/20" />
          <div className="absolute -bottom-0.5 -left-0.5 w-3.5 h-3.5 rounded-full bg-chat-online border-2 border-primary pulse-online" />
        </div>
        <div className="flex-1 min-w-0 relative">
          <div className="font-bold text-sm text-primary-foreground truncate">{flow.businessName}</div>
          <div className="text-[11px] text-primary-foreground/60 flex items-center gap-1.5">
            <span className="w-1.5 h-1.5 rounded-full bg-chat-online inline-block" />
            מחובר עכשיו • עונים מיד
          </div>
        </div>
        <div className="relative flex items-center gap-0.5">
          <button className="w-8 h-8 rounded-full hover:bg-primary-foreground/10 flex items-center justify-center transition-colors">
            <Phone className="w-4 h-4 text-primary-foreground/70" />
          </button>
          <button className="w-8 h-8 rounded-full hover:bg-primary-foreground/10 flex items-center justify-center transition-colors">
            <MoreVertical className="w-4 h-4 text-primary-foreground/70" />
          </button>
          {onClose && (
            <button onClick={onClose} className="w-8 h-8 rounded-full hover:bg-primary-foreground/10 flex items-center justify-center transition-colors">
              <X className="w-4 h-4 text-primary-foreground/70" />
            </button>
          )}
        </div>
      </div>

      {/* Chat area */}
      <div
        ref={scrollRef}
        className="flex-1 overflow-y-auto chat-scrollbar px-4 py-4 space-y-3"
        style={{
          backgroundImage: `radial-gradient(circle at 20px 20px, hsl(var(--border) / 0.15) 1px, transparent 1px)`,
          backgroundSize: '28px 28px',
        }}
      >
        <AnimatePresence>
          {messages.map((msg) => (
            <motion.div
              key={msg.id}
              initial={{ opacity: 0, y: 10, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              transition={{ type: "spring", stiffness: 300, damping: 25 }}
            >
              <ChatBubble text={msg.text} sender={msg.sender} businessType={businessType} />
            </motion.div>
          ))}
        </AnimatePresence>
        {isTyping && <TypingIndicator businessType={businessType} />}
      </div>

      {/* Quick replies or free text input */}
      <AnimatePresence>
        {currentStep && !isTyping && (currentStep as any).freeTextNextStepId && (() => {
          const fieldKey = (currentStep?.collectField || "").toLowerCase();
          const isPhoneField = /phone|טלפון|נייד|מספר/.test(fieldKey);
          const isEmailField = /email|מייל|אימייל|דוא"?ל/.test(fieldKey);
          const trimmed = freeTextValue.trim();
          const phoneInvalid = isPhoneField && trimmed.length > 0 && !isValidPhoneNumber(trimmed);
          const emailInvalid = isEmailField && trimmed.length > 0 && !isValidEmailAddress(trimmed);
          const invalid = phoneInvalid || emailInvalid;
          return (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 20 }}
            transition={{ type: "spring", stiffness: 300, damping: 25 }}
            className="px-3 pb-3 pt-2"
            dir="rtl"
          >
            <div className="flex gap-2 items-center">
              <input
                type={isEmailField ? "email" : isPhoneField ? "tel" : "text"}
                inputMode={isPhoneField ? "tel" : isEmailField ? "email" : "text"}
                value={freeTextValue}
                onChange={(e) => setFreeTextValue(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && !invalid && handleFreeTextSubmit()}
                placeholder={(currentStep as any).freeTextPlaceholder || "כתבו כאן..."}
                aria-invalid={invalid}
                className={`flex-1 px-4 py-2.5 rounded-xl border bg-background text-sm placeholder:text-muted-foreground focus:outline-none focus:ring-2 transition-colors ${
                  invalid
                    ? "border-destructive text-destructive focus:ring-destructive/40"
                    : "border-border text-foreground focus:ring-primary/30"
                }`}
              />
              <button
                onClick={handleFreeTextSubmit}
                disabled={!freeTextValue.trim() || invalid}
                className="w-10 h-10 rounded-xl gradient-cta text-primary-foreground flex items-center justify-center shrink-0 disabled:opacity-40 transition-opacity"
              >
                <Send className="w-4 h-4" />
              </button>
            </div>
            {invalid && (
              <p className="text-xs text-destructive mt-1.5 px-1">
                {phoneInvalid
                  ? "מספר הטלפון לא תקין 📱 לדוגמה: 0501234567"
                  : "כתובת המייל לא תקינה ✉️ לדוגמה: name@example.com"}
              </p>
            )}
          </motion.div>
          );
        })()}
        {currentStep && !isTyping && !(currentStep as any).freeTextNextStepId && currentStep.options.length > 0 && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 20 }}
            transition={{ type: "spring", stiffness: 300, damping: 25 }}
          >
            <QuickReplyChips options={currentStep.options} onSelect={handleSelect} />
          </motion.div>
        )}
      </AnimatePresence>

      {/* Always-visible AI input bar */}
      {!isTyping && !(currentStep as any)?.freeTextNextStepId && (
        <div className="px-3 pb-3 pt-2 border-t border-border/30" dir="rtl">
          <div className="flex gap-2 items-center">
            <input
              type="text"
              value={freeTextValue}
              onChange={(e) => setFreeTextValue(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && handleFreeTextSubmit()}
              placeholder="יש לכם שאלה? כתבו כאן... 💬"
              className="flex-1 px-4 py-2.5 rounded-xl border border-border bg-background text-foreground text-sm placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/30"
            />
            <button
              onClick={handleFreeTextSubmit}
              disabled={!freeTextValue.trim() || isAiThinking}
              className="w-10 h-10 rounded-xl gradient-cta text-primary-foreground flex items-center justify-center shrink-0 disabled:opacity-40 transition-opacity"
            >
              <Send className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default ChatWindow;

export const ChatWidget = ({
  businessType,
  defaultOpen = false,
  customFlow,
  hideLauncher = false,
  exitIntentEntry,
}: {
  businessType: BusinessType;
  defaultOpen?: boolean;
  customFlow?: ChatFlow;
  hideLauncher?: boolean;
  exitIntentEntry?: ExitIntentEntryPoint;
}) => {
  const [open, setOpen] = useState(defaultOpen);

  useEffect(() => {
    if (defaultOpen) setOpen(true);
  }, [defaultOpen]);

  return (
    <div className="fixed bottom-4 left-4 right-4 sm:left-6 sm:right-auto z-50" dir="ltr">
      <AnimatePresence>
        {open && (
          <motion.div
            className="mb-3"
            initial={{ opacity: 0, y: 20, scale: 0.9 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.9 }}
            transition={{ type: "spring", stiffness: 300, damping: 25 }}
          >
            <div className="relative">
              <ChatWindow businessType={businessType} onClose={() => setOpen(false)} customFlow={customFlow} exitIntentEntry={exitIntentEntry} />
            </div>
          </motion.div>
        )}
      </AnimatePresence>
      {!open && !hideLauncher && (
        <motion.button
          onClick={() => setOpen(true)}
          className="w-16 h-16 rounded-full gradient-cta text-primary-foreground shadow-float flex items-center justify-center hover:scale-110 transition-all duration-300 group relative"
          whileHover={{ scale: 1.1 }}
          whileTap={{ scale: 0.95 }}
          initial={{ scale: 0, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ type: "spring", stiffness: 300, damping: 20 }}
        >
          <MessageCircle className="w-7 h-7" />
          <span className="absolute -top-1 -right-1 w-5 h-5 rounded-full bg-destructive text-[10px] font-bold flex items-center justify-center text-destructive-foreground border-2 border-background">
            1
          </span>
        </motion.button>
      )}
    </div>
  );
};
