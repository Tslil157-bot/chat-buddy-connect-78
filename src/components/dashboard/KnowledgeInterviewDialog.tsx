import { useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Progress } from "@/components/ui/progress";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { MessageSquare, ArrowLeft, Check, Plus, Trash2 } from "lucide-react";

interface KnowledgeField {
  key: string;
  label: string;
  keywords: string[];
  template: string;
}

interface InterviewQuestion {
  fieldKey: string;
  fieldLabel: string;
  question: string;
  placeholder: string;
  type: "text" | "textarea" | "repeater";
  repeaterLabels?: string[];
}

const FIELD_QUESTIONS: Record<string, InterviewQuestion[]> = {
  services: [
    {
      fieldKey: "services",
      fieldLabel: "שירותים / מוצרים",
      question: "מה השירותים או המוצרים שהעסק שלך מציע? 🛍️",
      placeholder: "למשל: תספורת גבר, צביעה, טיפול פנים...",
      type: "repeater",
      repeaterLabels: ["שם שירות/מוצר", "מחיר (₪)", "תקופה"],
    },
  ],
  hours: [
    {
      fieldKey: "hours",
      fieldLabel: "שעות פעילות",
      question: "מה שעות הפעילות שלכם? ⏰",
      placeholder: "למשל: א-ה 9:00-18:00, שישי 9:00-13:00, שבת סגור",
      type: "textarea",
    },
  ],
  address: [
    {
      fieldKey: "address",
      fieldLabel: "כתובת ומיקום",
      question: "מה הכתובת של העסק? 📍",
      placeholder: "למשל: רח' הרצל 15, תל אביב",
      type: "text",
    },
    {
      fieldKey: "address_parking",
      fieldLabel: "חניה",
      question: "יש חניה זמינה? 🅿️",
      placeholder: "למשל: כן, חניה חינם ברחוב / יש חניון בתשלום בקרבת מקום",
      type: "text",
    },
  ],
  phone: [
    {
      fieldKey: "phone",
      fieldLabel: "טלפון ליצירת קשר",
      question: "מה מספר הטלפון ליצירת קשר? 📞",
      placeholder: "למשל: 050-1234567",
      type: "text",
    },
  ],
  about: [
    {
      fieldKey: "about",
      fieldLabel: "אודות העסק",
      question: "ספר בקצרה על העסק — מה אתם עושים ומה מייחד אתכם? ✨",
      placeholder: "למשל: סטודיו לעיצוב שיער עם 15 שנות ניסיון, מתמחים בצבע ותסרוקות...",
      type: "textarea",
    },
  ],
  faq: [
    {
      fieldKey: "faq",
      fieldLabel: "שאלות נפוצות",
      question: "מה השאלות שלקוחות שלך שואלים הכי הרבה? 🤔",
      placeholder: "",
      type: "repeater",
      repeaterLabels: ["שאלה", "תשובה"],
    },
  ],
};

interface KnowledgeInterviewDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  missingFields: KnowledgeField[];
  onComplete: (generatedText: string) => void;
}

const KnowledgeInterviewDialog = ({
  open,
  onOpenChange,
  missingFields,
  onComplete,
}: KnowledgeInterviewDialogProps) => {
  // Flatten all questions from missing fields
  const allQuestions = missingFields.flatMap(
    (f) => FIELD_QUESTIONS[f.key] || []
  );

  const [currentIndex, setCurrentIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [repeaterRows, setRepeaterRows] = useState<Record<string, string[][]>>({});

  const current = allQuestions[currentIndex];
  const progress = allQuestions.length > 0 ? ((currentIndex) / allQuestions.length) * 100 : 0;

  const getRepeaterRows = (key: string) => repeaterRows[key] || [["", "", ""]];

  const addRepeaterRow = (key: string, cols: number = 3) => {
    const empty = Array(cols).fill("");
    setRepeaterRows((prev) => ({
      ...prev,
      [key]: [...(prev[key] || [empty]), empty],
    }));
  };

  const removeRepeaterRow = (key: string, idx: number) => {
    setRepeaterRows((prev) => ({
      ...prev,
      [key]: (prev[key] || []).filter((_, i) => i !== idx),
    }));
  };

  const updateRepeaterCell = (key: string, rowIdx: number, colIdx: number, value: string) => {
    setRepeaterRows((prev) => {
      const empty = key === "faq" ? ["", ""] : ["", "", ""];
      const rows = [...(prev[key] || [empty])];
      rows[rowIdx] = [...rows[rowIdx]];
      rows[rowIdx][colIdx] = value;
      return { ...prev, [key]: rows };
    });
  };

  const handleNext = () => {
    if (currentIndex < allQuestions.length - 1) {
      setCurrentIndex((i) => i + 1);
    } else {
      // Build final text from answers
      const parts: string[] = [];

      for (const q of allQuestions) {
        if (q.type === "repeater") {
          const rows = repeaterRows[q.fieldKey]?.filter((r) => r.some((c) => c.trim())) || [];
          if (rows.length === 0) continue;

          if (q.fieldKey === "services") {
            parts.push("שירותים / מוצרים:");
            rows.forEach((r) => {
              const name = r[0]?.trim();
              const price = r[1]?.trim();
              const period = r[2]?.trim();
              const periodLabel = period === "monthly" ? "לחודש" : period === "yearly" ? "לשנה" : "";
              if (name) parts.push(`- ${name}${price ? ` — ₪${price}` : ""}${periodLabel ? ` ${periodLabel}` : ""}`);
            });
          } else if (q.fieldKey === "faq") {
            parts.push("שאלות נפוצות:");
            rows.forEach((r) => {
              const question = r[0]?.trim();
              const answer = r[1]?.trim();
              if (question) {
                parts.push(`שאלה: ${question}?`);
                parts.push(`תשובה: ${answer || "—"}`);
                parts.push("");
              }
            });
          }
        } else {
          const val = answers[q.fieldKey]?.trim();
          if (!val) continue;

          if (q.fieldKey === "address") {
            parts.push(`כתובת: ${val}`);
          } else if (q.fieldKey === "address_parking") {
            parts.push(`חניה: ${val}`);
          } else if (q.fieldKey === "phone") {
            parts.push(`טלפון: ${val}`);
          } else if (q.fieldKey === "hours") {
            parts.push(`שעות פעילות:\n${val}`);
          } else if (q.fieldKey === "about") {
            parts.push(`אודות העסק:\n${val}`);
          }
        }
      }

      const generatedText = parts.join("\n");
      onComplete(generatedText);
      // Reset
      setCurrentIndex(0);
      setAnswers({});
      setRepeaterRows({});
    }
  };

  const handleBack = () => {
    if (currentIndex > 0) setCurrentIndex((i) => i - 1);
  };

  const handleSkip = () => {
    handleNext();
  };

  if (!current) return null;

  const isLast = currentIndex === allQuestions.length - 1;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md" dir="rtl">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 text-base">
            <MessageSquare className="w-5 h-5 text-primary" />
            מילוי מאגר ידע — {currentIndex + 1}/{allQuestions.length}
          </DialogTitle>
        </DialogHeader>

        <Progress value={progress} className="h-1.5 mb-2" />

        <div className="space-y-4">
          <div className="bg-primary/5 border border-primary/20 rounded-xl p-4">
            <p className="text-sm font-bold text-foreground">{current.question}</p>
          </div>

          {current.type === "text" && (
            <Input
              value={answers[current.fieldKey] || ""}
              onChange={(e) =>
                setAnswers((prev) => ({ ...prev, [current.fieldKey]: e.target.value }))
              }
              placeholder={current.placeholder}
              autoFocus
            />
          )}

          {current.type === "textarea" && (
            <Textarea
              value={answers[current.fieldKey] || ""}
              onChange={(e) =>
                setAnswers((prev) => ({ ...prev, [current.fieldKey]: e.target.value }))
              }
              placeholder={current.placeholder}
              rows={4}
              autoFocus
            />
          )}

          {current.type === "repeater" && (
            <div className="space-y-2">
              <div className="flex gap-2 text-xs font-medium text-muted-foreground">
                {current.repeaterLabels?.map((label, i) => (
                  <span key={i} className={i === 2 ? "w-24 shrink-0" : "flex-1"}>{label}</span>
                ))}
                <span className="w-8"></span>
              </div>
              {getRepeaterRows(current.fieldKey).map((row, rowIdx) => (
                <div key={rowIdx} className="flex gap-2 items-center">
                  {current.repeaterLabels?.map((label, colIdx) => {
                    if (current.fieldKey === "services" && colIdx === 2) {
                      return (
                        <Select
                          key={colIdx}
                          value={row[colIdx] || ""}
                          onValueChange={(val) =>
                            updateRepeaterCell(current.fieldKey, rowIdx, colIdx, val)
                          }
                        >
                          <SelectTrigger className="w-24 shrink-0 text-sm h-9">
                            <SelectValue placeholder="בחר" />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="one_time">חד פעמי</SelectItem>
                            <SelectItem value="monthly">לחודש</SelectItem>
                            <SelectItem value="yearly">לשנה</SelectItem>
                          </SelectContent>
                        </Select>
                      );
                    }
                    return (
                      <Input
                        key={colIdx}
                        value={row[colIdx] || ""}
                        onChange={(e) =>
                          updateRepeaterCell(current.fieldKey, rowIdx, colIdx, e.target.value)
                        }
                        placeholder={label}
                        className="text-sm flex-1"
                      />
                    );
                  })}
                  {getRepeaterRows(current.fieldKey).length > 1 && (
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-8 w-8 text-destructive shrink-0"
                      onClick={() => removeRepeaterRow(current.fieldKey, rowIdx)}
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </Button>
                  )}
                </div>
              ))}
              <Button
                variant="outline"
                size="sm"
                className="gap-1 text-xs w-full"
                onClick={() => addRepeaterRow(current.fieldKey, current.repeaterLabels?.length || 2)}
              >
                <Plus className="w-3.5 h-3.5" /> הוסף שורה
              </Button>
            </div>
          )}

          <div className="flex items-center justify-between pt-2">
            <div className="flex gap-2">
              {currentIndex > 0 && (
                <Button variant="ghost" size="sm" onClick={handleBack} className="gap-1">
                  <ArrowLeft className="w-4 h-4" /> הקודם
                </Button>
              )}
              <Button variant="ghost" size="sm" onClick={handleSkip} className="text-muted-foreground">
                דלג
              </Button>
            </div>
            <Button onClick={handleNext} size="sm" className="gap-1">
              {isLast ? (
                <>
                  <Check className="w-4 h-4" /> סיום ושמירה
                </>
              ) : (
                "הבא →"
              )}
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default KnowledgeInterviewDialog;
