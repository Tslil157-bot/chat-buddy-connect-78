import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import { MessageCircle, ArrowLeft, Eye, EyeOff, KeyRound, ArrowRight } from "lucide-react";

const Auth = () => {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [mode, setMode] = useState<"login" | "forgot">("login");
  const [resetSent, setResetSent] = useState(false);
  const navigate = useNavigate();
  const { toast } = useToast();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      const { error, data } = await supabase.auth.signInWithPassword({ email, password });
      if (error) throw error;

      // Show tutorial only on the very first login (account created very recently
      // and never signed in before this session). After that — straight to dashboard.
      const u = data.user;
      if (u) {
        const tutorialKey = `tutorial_seen_${u.id}`;
        const alreadySeen = localStorage.getItem(tutorialKey);
        const createdAt = u.created_at ? new Date(u.created_at).getTime() : 0;
        const lastSignInAt = u.last_sign_in_at ? new Date(u.last_sign_in_at).getTime() : 0;
        // First-ever login: last_sign_in_at is missing or within seconds of created_at
        const isFirstEverLogin =
          !alreadySeen &&
          createdAt > 0 &&
          (!lastSignInAt || Math.abs(lastSignInAt - createdAt) < 60_000);

        if (isFirstEverLogin) {
          localStorage.setItem(tutorialKey, "true");
          navigate("/tutorial?from=signup");
          return;
        }
        // Mark as seen so we never check again on this device
        localStorage.setItem(tutorialKey, "true");
      }
      navigate("/dashboard");
    } catch (error: any) {
      toast({ title: "שגיאה", description: error.message, variant: "destructive" });
    } finally {
      setLoading(false);
    }
  };

  const handleResetPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      const { error } = await supabase.auth.resetPasswordForEmail(email, {
        redirectTo: `${window.location.origin}/auth`,
      });
      if (error) throw error;
      setResetSent(true);
      toast({ title: "נשלח בהצלחה! 📧", description: "בדוק את תיבת המייל שלך" });
    } catch (error: any) {
      toast({ title: "שגיאה", description: error.message, variant: "destructive" });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-background flex items-center justify-center p-4" dir="rtl">
      <div className="w-full max-w-md">
        <button onClick={() => navigate("/")} className="flex items-center gap-2 text-muted-foreground hover:text-foreground mb-8 transition-colors">
          <ArrowLeft className="w-4 h-4" />
          חזרה לדף הבית
        </button>

        <div className="glass-strong rounded-2xl p-8">
          {mode === "login" ? (
            <>
              <div className="flex items-center gap-3 mb-6">
                <div className="w-12 h-12 rounded-xl gradient-primary flex items-center justify-center shadow-float">
                  <MessageCircle className="w-6 h-6 text-primary-foreground" />
                </div>
                <div>
                  <h1 className="text-xl font-bold text-foreground">התחברות</h1>
                  <p className="text-sm text-muted-foreground">היכנס לדשבורד שלך</p>
                </div>
              </div>

              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <label className="text-sm font-medium text-foreground mb-1.5 block">אימייל</label>
                  <Input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@example.com"
                    required
                    dir="ltr"
                    className="bg-secondary border-border"
                  />
                </div>
                <div>
                  <label className="text-sm font-medium text-foreground mb-1.5 block">סיסמה</label>
                  <div className="relative">
                    <Input
                      type={showPassword ? "text" : "password"}
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="••••••••"
                      required
                      minLength={6}
                      dir="ltr"
                      className="bg-secondary border-border pl-10"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                    >
                      {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                </div>
                <Button type="submit" disabled={loading} className="w-full gradient-cta text-primary-foreground h-12 font-semibold text-base">
                  {loading ? "טוען..." : "התחבר"}
                </Button>
              </form>

              <button
                onClick={() => setMode("forgot")}
                className="w-full mt-4 text-sm text-muted-foreground hover:text-primary transition-colors text-center"
              >
                שכחתי סיסמה
              </button>
            </>
          ) : (
            <>
              <div className="flex items-center gap-3 mb-6">
                <div className="w-12 h-12 rounded-xl gradient-primary flex items-center justify-center shadow-float">
                  <KeyRound className="w-6 h-6 text-primary-foreground" />
                </div>
                <div>
                  <h1 className="text-xl font-bold text-foreground">איפוס סיסמה</h1>
                  <p className="text-sm text-muted-foreground">נשלח לך קישור למייל</p>
                </div>
              </div>

              {resetSent ? (
                <div className="text-center py-6">
                  <div className="text-4xl mb-3">📧</div>
                  <p className="text-foreground font-medium mb-1">המייל נשלח!</p>
                  <p className="text-sm text-muted-foreground mb-6">בדוק את תיבת הדואר שלך ולחץ על הקישור לאיפוס</p>
                  <button
                    onClick={() => { setMode("login"); setResetSent(false); }}
                    className="text-sm text-primary hover:underline flex items-center gap-1 mx-auto"
                  >
                    <ArrowRight className="w-4 h-4" />
                    חזרה להתחברות
                  </button>
                </div>
              ) : (
                <form onSubmit={handleResetPassword} className="space-y-4">
                  <div>
                    <label className="text-sm font-medium text-foreground mb-1.5 block">אימייל</label>
                    <Input
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="you@example.com"
                      required
                      dir="ltr"
                      className="bg-secondary border-border"
                    />
                  </div>
                  <Button type="submit" disabled={loading} className="w-full gradient-cta text-primary-foreground h-12 font-semibold text-base">
                    {loading ? "שולח..." : "שלח קישור איפוס"}
                  </Button>
                  <button
                    type="button"
                    onClick={() => setMode("login")}
                    className="w-full text-sm text-muted-foreground hover:text-primary transition-colors text-center flex items-center gap-1 justify-center"
                  >
                    <ArrowRight className="w-4 h-4" />
                    חזרה להתחברות
                  </button>
                </form>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
};

export default Auth;
