import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { useToast } from "@/hooks/use-toast";
import { UserPlus, Users as UsersIcon, Shield, Building2, Pencil, Trash2 } from "lucide-react";

interface Profile {
  id: string;
  user_id: string;
  email: string | null;
  display_name: string | null;
  created_at: string;
}

interface BusinessOption {
  id: string;
  name: string;
  owner_id: string;
}

const Users = () => {
  const { user, isAdmin } = useAuth();
  const { toast } = useToast();
  const [profiles, setProfiles] = useState<Profile[]>([]);
  const [businesses, setBusinesses] = useState<BusinessOption[]>([]);
  const [loading, setLoading] = useState(true);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [creating, setCreating] = useState(false);

  // New user form
  const [newEmail, setNewEmail] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [newName, setNewName] = useState("");
  const [selectedBusiness, setSelectedBusiness] = useState("");

  // Edit user
  const [editDialogOpen, setEditDialogOpen] = useState(false);
  const [editingProfile, setEditingProfile] = useState<Profile | null>(null);
  const [editName, setEditName] = useState("");
  const [editEmail, setEditEmail] = useState("");
  const [editBusiness, setEditBusiness] = useState("");
  const [saving, setSaving] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const handleDeleteUser = async (profile: Profile) => {
    if (!confirm(`למחוק את המשתמש ${profile.display_name || profile.email}?`)) return;
    setDeletingId(profile.user_id);
    try {
      const { data, error } = await supabase.functions.invoke("admin-delete-user", {
        body: { user_id: profile.user_id },
      });
      if (error) throw error;
      if (data?.error) throw new Error(data.error);
      toast({ title: "המשתמש נמחק בהצלחה! 🗑️" });
      fetchData();
    } catch (error: any) {
      toast({ title: "שגיאה במחיקת משתמש", description: error.message, variant: "destructive" });
    } finally {
      setDeletingId(null);
    }
  };

  const fetchData = async () => {
    const [profilesRes, businessesRes] = await Promise.all([
      supabase.from("profiles").select("*").order("created_at", { ascending: false }),
      supabase.from("businesses").select("id, name, owner_id").order("name"),
    ]);
    setProfiles(profilesRes.data || []);
    setBusinesses((businessesRes.data as BusinessOption[]) || []);
    setLoading(false);
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleCreateUser = async (e: React.FormEvent) => {
    e.preventDefault();
    setCreating(true);

    try {
      const { data, error } = await supabase.functions.invoke("admin-create-user", {
        body: {
          email: newEmail,
          password: newPassword,
          display_name: newName,
          business_id: selectedBusiness || undefined,
        },
      });

      if (error) throw error;
      if (data?.existing_user || data?.code === "email_exists") {
        toast({
          title: "האימייל כבר קיים",
          description: "נסה אימייל אחר או ערוך את המשתמש הקיים.",
          variant: "destructive",
        });
        return;
      }
      if (data?.error) throw new Error(data.error);

      toast({ title: "המשתמש נוצר בהצלחה! 🎉" });
      setDialogOpen(false);
      setNewEmail("");
      setNewPassword("");
      setNewName("");
      setSelectedBusiness("");
      fetchData();
    } catch (error: any) {
      toast({ title: "שגיאה ביצירת משתמש", description: error.message, variant: "destructive" });
    } finally {
      setCreating(false);
    }
  };

  const openEditDialog = (profile: Profile) => {
    setEditingProfile(profile);
    setEditName(profile.display_name || "");
    setEditEmail(profile.email || "");
    // Find the business owned by this user
    const ownedBusiness = businesses.find((b) => b.owner_id === profile.user_id);
    setEditBusiness(ownedBusiness?.id || "");
    setEditDialogOpen(true);
  };

  const handleEditUser = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingProfile) return;
    setSaving(true);

    try {
      const { data, error } = await supabase.functions.invoke("admin-update-user", {
        body: {
          user_id: editingProfile.user_id,
          display_name: editName,
          email: editEmail !== editingProfile.email ? editEmail : undefined,
          business_id: editBusiness,
        },
      });

      if (error) throw error;
      if (data?.error) throw new Error(data.error);

      toast({ title: "המשתמש עודכן בהצלחה! ✅" });
      setEditDialogOpen(false);
      setEditingProfile(null);
      fetchData();
    } catch (error: any) {
      toast({ title: "שגיאה בעדכון משתמש", description: error.message, variant: "destructive" });
    } finally {
      setSaving(false);
    }
  };

  const getBusinessName = (userId: string) => {
    const biz = businesses.find((b) => b.owner_id === userId);
    return biz?.name;
  };

  if (!isAdmin) {
    return (
      <div className="text-center py-16">
        <Shield className="w-12 h-12 text-muted-foreground mx-auto mb-3" />
        <p className="text-muted-foreground">אין לך הרשאה לצפות בדף זה</p>
      </div>
    );
  }

  return (
    <div className="space-y-6" dir="rtl">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-foreground">ניהול משתמשים</h1>
          <p className="text-muted-foreground text-sm">צור ונהל משתמשים במערכת</p>
        </div>
        <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
          <DialogTrigger asChild>
            <Button className="gradient-cta text-primary-foreground">
              <UserPlus className="w-4 h-4 ml-2" /> הוסף משתמש
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-md" dir="rtl">
            <DialogHeader>
              <DialogTitle>יצירת משתמש חדש</DialogTitle>
            </DialogHeader>
            <form onSubmit={handleCreateUser} className="space-y-4 mt-4">
              <div>
                <label className="text-sm font-medium mb-1 block">שם מלא</label>
                <Input value={newName} onChange={(e) => setNewName(e.target.value)} placeholder="שם המשתמש" required />
              </div>
              <div>
                <label className="text-sm font-medium mb-1 block">אימייל</label>
                <Input type="email" value={newEmail} onChange={(e) => setNewEmail(e.target.value)} placeholder="user@example.com" dir="ltr" required />
              </div>
              <div>
                <label className="text-sm font-medium mb-1 block">סיסמה</label>
                <Input type="password" value={newPassword} onChange={(e) => setNewPassword(e.target.value)} placeholder="לפחות 6 תווים" dir="ltr" required minLength={6} />
              </div>
              <div>
                <label className="text-sm font-medium mb-1 block">
                  <Building2 className="w-4 h-4 inline ml-1" />
                  שייך לעסק (אופציונלי)
                </label>
                <select
                  value={selectedBusiness}
                  onChange={(e) => setSelectedBusiness(e.target.value)}
                  className="w-full h-10 rounded-md border border-input bg-background px-3 text-sm"
                >
                  <option value="">ללא שיוך</option>
                  {businesses.map((b) => (
                    <option key={b.id} value={b.id}>{b.name}</option>
                  ))}
                </select>
              </div>
              <Button type="submit" disabled={creating} className="w-full gradient-cta text-primary-foreground h-11">
                {creating ? "יוצר..." : "צור משתמש"}
              </Button>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      {/* Edit User Dialog */}
      <Dialog open={editDialogOpen} onOpenChange={setEditDialogOpen}>
        <DialogContent className="max-w-md" dir="rtl">
          <DialogHeader>
            <DialogTitle>עריכת משתמש</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleEditUser} className="space-y-4 mt-4">
            <div>
              <label className="text-sm font-medium mb-1 block">שם מלא</label>
              <Input value={editName} onChange={(e) => setEditName(e.target.value)} placeholder="שם המשתמש" />
            </div>
            <div>
              <label className="text-sm font-medium mb-1 block">אימייל</label>
              <Input type="email" value={editEmail} onChange={(e) => setEditEmail(e.target.value)} placeholder="user@example.com" dir="ltr" />
            </div>
            <div>
              <label className="text-sm font-medium mb-1 block">
                <Building2 className="w-4 h-4 inline ml-1" />
                שייך לעסק
              </label>
              <select
                value={editBusiness}
                onChange={(e) => setEditBusiness(e.target.value)}
                className="w-full h-10 rounded-md border border-input bg-background px-3 text-sm"
              >
                <option value="">ללא שיוך</option>
                {businesses.map((b) => (
                  <option key={b.id} value={b.id}>{b.name}</option>
                ))}
              </select>
            </div>
            <Button type="submit" disabled={saving} className="w-full gradient-cta text-primary-foreground h-11">
              {saving ? "שומר..." : "שמור שינויים"}
            </Button>
          </form>
        </DialogContent>
      </Dialog>

      {loading ? (
        <div className="flex justify-center py-12">
          <div className="w-8 h-8 border-2 border-primary border-t-transparent rounded-full animate-spin" />
        </div>
      ) : profiles.length === 0 ? (
        <div className="text-center py-16 bg-card rounded-xl border border-border">
          <UsersIcon className="w-12 h-12 text-muted-foreground mx-auto mb-3" />
          <p className="text-muted-foreground">אין משתמשים עדיין</p>
        </div>
      ) : (
        <div className="grid gap-3">
          {profiles.map((profile) => {
            const bizName = getBusinessName(profile.user_id);
            return (
              <div key={profile.id} className="bg-card rounded-xl border border-border p-4 flex items-center gap-4">
                <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center">
                  <UsersIcon className="w-5 h-5 text-primary" />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="font-medium text-foreground truncate">{profile.display_name || "ללא שם"}</div>
                  <div className="text-sm text-muted-foreground truncate">{profile.email}</div>
                  {bizName && (
                    <div className="text-xs text-primary flex items-center gap-1 mt-0.5">
                      <Building2 className="w-3 h-3" />
                      {bizName}
                    </div>
                  )}
                </div>
                <div className="text-xs text-muted-foreground">
                  {new Date(profile.created_at).toLocaleDateString("he-IL")}
                </div>
                <Button variant="ghost" size="icon" onClick={() => openEditDialog(profile)}>
                  <Pencil className="w-4 h-4" />
                </Button>
                {profile.user_id !== user?.id && (
                  <Button
                    variant="ghost"
                    size="icon"
                    className="text-destructive hover:text-destructive hover:bg-destructive/10"
                    disabled={deletingId === profile.user_id}
                    onClick={() => handleDeleteUser(profile)}
                  >
                    <Trash2 className="w-4 h-4" />
                  </Button>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default Users;
