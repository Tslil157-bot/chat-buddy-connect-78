import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Card } from "@/components/ui/card";
import { Plus, Trash2, GripVertical, ChevronDown, ChevronUp } from "lucide-react";

interface ChatOption {
  label: string;
  nextStepId: string;
  value?: string;
}

interface ChatStep {
  id: string;
  messages: string[];
  options: ChatOption[];
  collectField?: string;
}

interface ChatStepsEditorProps {
  steps: ChatStep[];
  onChange: (steps: ChatStep[]) => void;
}

const ChatStepsEditor = ({ steps, onChange }: ChatStepsEditorProps) => {
  const [expandedStep, setExpandedStep] = useState<string | null>(steps[0]?.id || null);

  const addStep = () => {
    const id = `step_${Date.now()}`;
    onChange([...steps, { id, messages: ["הודעה חדשה"], options: [] }]);
    setExpandedStep(id);
  };

  const updateStep = (index: number, updated: Partial<ChatStep>) => {
    const newSteps = [...steps];
    newSteps[index] = { ...newSteps[index], ...updated };
    onChange(newSteps);
  };

  const removeStep = (index: number) => {
    onChange(steps.filter((_, i) => i !== index));
  };

  const addOption = (stepIndex: number) => {
    const step = steps[stepIndex];
    updateStep(stepIndex, {
      options: [...step.options, { label: "אפשרות חדשה", nextStepId: "start" }],
    });
  };

  const updateOption = (stepIndex: number, optIndex: number, updated: Partial<ChatOption>) => {
    const step = steps[stepIndex];
    const newOptions = [...step.options];
    newOptions[optIndex] = { ...newOptions[optIndex], ...updated };
    updateStep(stepIndex, { options: newOptions });
  };

  const removeOption = (stepIndex: number, optIndex: number) => {
    const step = steps[stepIndex];
    updateStep(stepIndex, { options: step.options.filter((_, i) => i !== optIndex) });
  };

  const addMessage = (stepIndex: number) => {
    const step = steps[stepIndex];
    updateStep(stepIndex, { messages: [...step.messages, ""] });
  };

  const updateMessage = (stepIndex: number, msgIndex: number, text: string) => {
    const step = steps[stepIndex];
    const newMessages = [...step.messages];
    newMessages[msgIndex] = text;
    updateStep(stepIndex, { messages: newMessages });
  };

  const removeMessage = (stepIndex: number, msgIndex: number) => {
    const step = steps[stepIndex];
    if (step.messages.length <= 1) return;
    updateStep(stepIndex, { messages: step.messages.filter((_, i) => i !== msgIndex) });
  };

  const stepIds = steps.map((s) => s.id);

  return (
    <div className="space-y-3" dir="rtl">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-lg font-bold text-foreground">שלבי השיחה</h3>
        <Button onClick={addStep} size="sm" variant="outline">
          <Plus className="w-4 h-4 ml-1" /> הוסף שלב
        </Button>
      </div>

      {steps.length === 0 && (
        <div className="text-center py-8 text-muted-foreground border border-dashed border-border rounded-xl">
          <p>אין שלבים עדיין. לחץ "הוסף שלב" כדי להתחיל.</p>
          <p className="text-xs mt-1">השלב הראשון צריך להיות עם מזהה "start"</p>
        </div>
      )}

      {steps.map((step, stepIndex) => {
        const isExpanded = expandedStep === step.id;
        return (
          <Card key={step.id} className="border border-border overflow-hidden">
            <button
              onClick={() => setExpandedStep(isExpanded ? null : step.id)}
              className="w-full flex items-center gap-3 px-4 py-3 hover:bg-muted/50 transition-colors text-right"
            >
              <GripVertical className="w-4 h-4 text-muted-foreground shrink-0" />
              <div className="flex-1 min-w-0">
                <span className="font-medium text-foreground text-sm">{step.id}</span>
                <span className="text-xs text-muted-foreground mr-2">
                  ({step.messages.length} הודעות, {step.options.length} אפשרויות)
                </span>
              </div>
              {isExpanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
            </button>

            {isExpanded && (
              <div className="px-4 pb-4 space-y-4 border-t border-border pt-4">
                {/* Step ID */}
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="text-xs font-medium mb-1 block text-muted-foreground">מזהה שלב</label>
                    <Input
                      value={step.id}
                      onChange={(e) => updateStep(stepIndex, { id: e.target.value })}
                      dir="ltr"
                      className="text-sm"
                    />
                  </div>
                  <div>
                    <label className="text-xs font-medium mb-1 block text-muted-foreground">שדה לאיסוף (אופציונלי)</label>
                    <Input
                      value={step.collectField || ""}
                      onChange={(e) => updateStep(stepIndex, { collectField: e.target.value || undefined })}
                      placeholder="למשל: basketSize"
                      dir="ltr"
                      className="text-sm"
                    />
                  </div>
                </div>

                {/* Messages */}
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <label className="text-xs font-medium text-muted-foreground">הודעות הבוט</label>
                    <Button onClick={() => addMessage(stepIndex)} size="sm" variant="ghost" className="h-7 text-xs">
                      <Plus className="w-3 h-3 ml-1" /> הודעה
                    </Button>
                  </div>
                  <div className="space-y-2">
                    {step.messages.map((msg, msgIndex) => (
                      <div key={msgIndex} className="flex gap-2">
                        <Textarea
                          value={msg}
                          onChange={(e) => updateMessage(stepIndex, msgIndex, e.target.value)}
                          rows={2}
                          className="text-sm min-h-[60px]"
                        />
                        {step.messages.length > 1 && (
                          <Button
                            onClick={() => removeMessage(stepIndex, msgIndex)}
                            size="icon"
                            variant="ghost"
                            className="shrink-0 text-destructive hover:text-destructive h-8 w-8"
                          >
                            <Trash2 className="w-3 h-3" />
                          </Button>
                        )}
                      </div>
                    ))}
                  </div>
                </div>

                {/* Options */}
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <label className="text-xs font-medium text-muted-foreground">אפשרויות בחירה</label>
                    <Button onClick={() => addOption(stepIndex)} size="sm" variant="ghost" className="h-7 text-xs">
                      <Plus className="w-3 h-3 ml-1" /> אפשרות
                    </Button>
                  </div>
                  <div className="space-y-2">
                    {step.options.map((opt, optIndex) => (
                      <div key={optIndex} className="flex gap-2 items-start bg-muted/30 rounded-lg p-2">
                        <div className="flex-1 grid grid-cols-3 gap-2">
                          <Input
                            value={opt.label}
                            onChange={(e) => updateOption(stepIndex, optIndex, { label: e.target.value })}
                            placeholder="טקסט הכפתור"
                            className="text-xs"
                          />
                          <select
                            value={opt.nextStepId}
                            onChange={(e) => updateOption(stepIndex, optIndex, { nextStepId: e.target.value })}
                            className="h-9 rounded-md border border-input bg-background px-2 text-xs"
                          >
                            <option value="whatsapp">💬 WhatsApp</option>
                            {stepIds.map((sid) => (
                              <option key={sid} value={sid}>{sid}</option>
                            ))}
                          </select>
                          <Input
                            value={opt.value || ""}
                            onChange={(e) => updateOption(stepIndex, optIndex, { value: e.target.value || undefined })}
                            placeholder="ערך (אופציונלי)"
                            dir="ltr"
                            className="text-xs"
                          />
                        </div>
                        <Button
                          onClick={() => removeOption(stepIndex, optIndex)}
                          size="icon"
                          variant="ghost"
                          className="shrink-0 text-destructive hover:text-destructive h-8 w-8"
                        >
                          <Trash2 className="w-3 h-3" />
                        </Button>
                      </div>
                    ))}
                    {step.options.length === 0 && (
                      <p className="text-xs text-muted-foreground text-center py-2">אין אפשרויות. הוסף כדי ליצור כפתורי בחירה.</p>
                    )}
                  </div>
                </div>

                <div className="flex justify-end">
                  <Button onClick={() => removeStep(stepIndex)} size="sm" variant="destructive" className="text-xs">
                    <Trash2 className="w-3 h-3 ml-1" /> מחק שלב
                  </Button>
                </div>
              </div>
            )}
          </Card>
        );
      })}
    </div>
  );
};

export default ChatStepsEditor;
