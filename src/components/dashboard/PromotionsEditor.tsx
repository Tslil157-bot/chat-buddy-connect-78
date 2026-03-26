import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Card } from "@/components/ui/card";
import { Plus, Trash2, Tag } from "lucide-react";

export interface Promotion {
  id: string;
  title: string;
  description: string;
  emoji: string;
  discount?: string;
  active: boolean;
}

interface PromotionsEditorProps {
  promotions: Promotion[];
  onChange: (promotions: Promotion[]) => void;
}

const PromotionsEditor = ({ promotions, onChange }: PromotionsEditorProps) => {
  const addPromotion = () => {
    onChange([
      ...promotions,
      {
        id: `promo_${Date.now()}`,
        title: "מבצע חדש",
        description: "תיאור המבצע",
        emoji: "🎁",
        discount: "",
        active: true,
      },
    ]);
  };

  const updatePromotion = (index: number, updated: Partial<Promotion>) => {
    const newPromos = [...promotions];
    newPromos[index] = { ...newPromos[index], ...updated };
    onChange(newPromos);
  };

  const removePromotion = (index: number) => {
    onChange(promotions.filter((_, i) => i !== index));
  };

  return (
    <div className="space-y-3" dir="rtl">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-lg font-bold text-foreground">מבצעים והצעות</h3>
        <Button onClick={addPromotion} size="sm" variant="outline">
          <Plus className="w-4 h-4 ml-1" /> הוסף מבצע
        </Button>
      </div>

      <p className="text-xs text-muted-foreground mb-3">
        הגדר מבצעים שיוצגו בצ'אט כאשר הלקוח בוחר "מבצעים והנחות"
      </p>

      {promotions.length === 0 && (
        <div className="text-center py-8 border-2 border-dashed border-destructive/40 bg-destructive/5 rounded-xl">
          <Tag className="w-8 h-8 mx-auto mb-2 text-destructive/60" />
          <p className="font-bold text-destructive">חובה להוסיף לפחות הטבה אחת! ⚠️</p>
          <p className="text-xs mt-1 text-muted-foreground">
            ההטבה תוצג לגולשים שעומדים לעזוב את האתר שלך — זה מה שמגדיל המרות!
          </p>
          <Button onClick={addPromotion} size="sm" className="mt-3 gradient-cta text-primary-foreground">
            <Plus className="w-4 h-4 ml-1" /> הוסף הטבה עכשיו
          </Button>
        </div>
      )}

      {promotions.map((promo, index) => (
        <Card key={promo.id} className="border border-border p-4 space-y-3">
          <div className="flex items-start gap-3">
            <div className="flex-1 grid grid-cols-2 gap-3">
              <div>
                <label className="text-xs font-medium mb-1 block text-muted-foreground">אימוג'י</label>
                <Input
                  value={promo.emoji}
                  onChange={(e) => updatePromotion(index, { emoji: e.target.value })}
                  className="text-sm w-20"
                />
              </div>
              <div>
                <label className="text-xs font-medium mb-1 block text-muted-foreground">הנחה / מחיר</label>
                <Input
                  value={promo.discount || ""}
                  onChange={(e) => updatePromotion(index, { discount: e.target.value })}
                  placeholder="למשל: 20% הנחה"
                  className="text-sm"
                />
              </div>
            </div>
            <Button
              onClick={() => removePromotion(index)}
              size="icon"
              variant="ghost"
              className="shrink-0 text-destructive hover:text-destructive"
            >
              <Trash2 className="w-4 h-4" />
            </Button>
          </div>
          <div>
            <label className="text-xs font-medium mb-1 block text-muted-foreground">כותרת המבצע</label>
            <Input
              value={promo.title}
              onChange={(e) => updatePromotion(index, { title: e.target.value })}
              className="text-sm"
            />
          </div>
          <div>
            <label className="text-xs font-medium mb-1 block text-muted-foreground">תיאור</label>
            <Textarea
              value={promo.description}
              onChange={(e) => updatePromotion(index, { description: e.target.value })}
              rows={2}
              className="text-sm min-h-[50px]"
            />
          </div>
          <div className="flex items-center gap-2">
            <label className="text-xs text-muted-foreground">פעיל:</label>
            <button
              onClick={() => updatePromotion(index, { active: !promo.active })}
              className={`w-9 h-5 rounded-full transition-colors relative ${promo.active ? "bg-green-500" : "bg-muted"}`}
            >
              <span className={`absolute top-0.5 w-4 h-4 rounded-full bg-white transition-transform ${promo.active ? "right-0.5" : "right-4"}`} />
            </button>
          </div>
        </Card>
      ))}
    </div>
  );
};

export default PromotionsEditor;
