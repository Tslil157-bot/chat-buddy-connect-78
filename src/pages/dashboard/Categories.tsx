import { useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useCategories, type BusinessCategory } from "@/hooks/useCategories";
import { useToast } from "@/hooks/use-toast";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Plus, Pencil, Trash2, GripVertical, Tags } from "lucide-react";

const Categories = () => {
  const { categories, loading, refetch } = useCategories();
  const { toast } = useToast();
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editing, setEditing] = useState<BusinessCategory | null>(null);

  const [value, setValue] = useState("");
  const [label, setLabel] = useState("");
  const [emoji, setEmoji] = useState("💼");
  const [description, setDescription] = useState("");
  const [groupName, setGroupName] = useState("כללי");

  const resetForm = () => {
    setValue("");
    setLabel("");
    setEmoji("💼");
    setDescription("");
    setGroupName("כללי");
    setEditing(null);
  };

  const openEdit = (cat: BusinessCategory) => {
    setEditing(cat);
    setValue(cat.value);
    setLabel(cat.label);
    setEmoji(cat.emoji);
    setDescription(cat.description);
    setGroupName(cat.group_name);
    setDialogOpen(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!value.trim() || !label.trim()) return;

    if (editing) {
      const { error } = await supabase
        .from("business_categories")
        .update({ value: value.trim(), label: label.trim(), emoji, description: description.trim(), group_name: groupName.trim() })
        .eq("id", editing.id);
      if (error) {
        toast({ title: "שגיאה בעדכון", variant: "destructive" });
        return;
      }
      toast({ title: "הקטגוריה עודכנה ✅" });
    } else {
      const maxOrder = categories.length > 0 ? Math.max(...categories.map(c => c.sort_order)) : 0;
      const { error } = await supabase
        .from("business_categories")
        .insert({ value: value.trim(), label: label.trim(), emoji, description: description.trim(), group_name: groupName.trim(), sort_order: maxOrder + 1 });
      if (error) {
        if (error.code === "23505") {
          toast({ title: "ערך הקטגוריה כבר קיים", variant: "destructive" });
        } else {
          toast({ title: "שגיאה ביצירה", variant: "destructive" });
        }
        return;
      }
      toast({ title: "הקטגוריה נוספה 🎉" });
    }

    setDialogOpen(false);
    resetForm();
    refetch();
  };

  const deleteCategory = async (id: string) => {
    if (!confirm("בטוח שברצונך למחוק קטגוריה זו?")) return;
    await supabase.from("business_categories").delete().eq("id", id);
    refetch();
    toast({ title: "הקטגוריה נמחקה" });
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-foreground">ניהול קטגוריות</h1>
          <p className="text-muted-foreground text-sm">הוסף, ערוך ומחק קטגוריות עסקיות</p>
        </div>
        <Dialog open={dialogOpen} onOpenChange={(o) => { setDialogOpen(o); if (!o) resetForm(); }}>
          <DialogTrigger asChild>
            <Button className="gradient-cta text-primary-foreground">
              <Plus className="w-4 h-4 ml-2" /> הוסף קטגוריה
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-sm" dir="rtl">
            <DialogHeader>
              <DialogTitle>{editing ? "עריכת קטגוריה" : "הוספת קטגוריה חדשה"}</DialogTitle>
            </DialogHeader>
            <form onSubmit={handleSubmit} className="space-y-4 mt-4">
              <div>
                <label className="text-sm font-medium mb-1 block">שם הקטגוריה</label>
                <Input value={label} onChange={(e) => setLabel(e.target.value)} required placeholder="למשל: חנות בגדים" />
              </div>
              <div>
                <label className="text-sm font-medium mb-1 block">מזהה (באנגלית)</label>
                <Input value={value} onChange={(e) => setValue(e.target.value)} required placeholder="למשל: clothing" dir="ltr" />
              </div>
              <div>
                <label className="text-sm font-medium mb-1 block">אמוג׳י</label>
                <Input value={emoji} onChange={(e) => setEmoji(e.target.value)} required placeholder="💼" className="text-2xl w-20" />
              </div>
              <div>
                <label className="text-sm font-medium mb-1 block">תיאור קצר</label>
                <Input value={description} onChange={(e) => setDescription(e.target.value)} placeholder="למשל: סלי פירות, מבצעים" />
              </div>
              <div>
                <label className="text-sm font-medium mb-1 block">קבוצה</label>
                <Input value={groupName} onChange={(e) => setGroupName(e.target.value)} required placeholder="למשל: קמעונאות" />
              </div>
              <Button type="submit" className="w-full gradient-cta text-primary-foreground h-11">
                {editing ? "עדכן" : "הוסף"}
              </Button>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      {loading ? (
        <div className="flex justify-center py-12">
          <div className="w-8 h-8 border-2 border-primary border-t-transparent rounded-full animate-spin" />
        </div>
      ) : categories.length === 0 ? (
        <div className="text-center py-16 bg-card rounded-xl border border-border">
          <Tags className="w-12 h-12 text-muted-foreground mx-auto mb-3" />
          <p className="text-muted-foreground text-lg">אין קטגוריות עדיין</p>
        </div>
      ) : (
        <div className="grid gap-2">
          {categories.map((cat) => (
            <div key={cat.id} className="bg-card rounded-xl border border-border p-4 flex items-center gap-3">
              <GripVertical className="w-4 h-4 text-muted-foreground" />
              <span className="text-2xl">{cat.emoji}</span>
              <div className="flex-1 min-w-0">
                <div className="font-medium text-foreground">{cat.label}</div>
                <div className="text-xs text-muted-foreground" dir="ltr">{cat.value}</div>
              </div>
              <div className="flex items-center gap-1">
                <Button variant="ghost" size="icon" onClick={() => openEdit(cat)}>
                  <Pencil className="w-4 h-4" />
                </Button>
                <Button variant="ghost" size="icon" onClick={() => deleteCategory(cat.id)} className="text-destructive hover:text-destructive">
                  <Trash2 className="w-4 h-4" />
                </Button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default Categories;
