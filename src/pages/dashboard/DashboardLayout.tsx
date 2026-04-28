import { useState, useEffect } from "react";
import { Navigate, Outlet } from "react-router-dom";
import { useAuth } from "@/hooks/useAuth";
import { SidebarProvider, SidebarTrigger } from "@/components/ui/sidebar";
import { DashboardSidebar } from "@/components/dashboard/DashboardSidebar";
import { MessageCircle, Menu, Home } from "lucide-react";
import { Link } from "react-router-dom";
import { useLeadNotifications } from "@/hooks/useLeadNotifications";
import OnboardingWizard from "@/components/dashboard/OnboardingWizard";
import { supabase } from "@/integrations/supabase/client";

const DashboardLayout = () => {
  const { user, loading } = useAuth();
  useLeadNotifications();
  const [showOnboarding, setShowOnboarding] = useState(false);

  useEffect(() => {
    if (!user) return;
    const key = `onboarding_done_${user.id}`;
    // Only show once ever per user — if seen/dismissed, never show again
    if (localStorage.getItem(key)) return;

    const checkShouldShow = async () => {
      // Don't show onboarding to admins
      const { data: roleData } = await supabase
        .from("user_roles")
        .select("role")
        .eq("user_id", user.id)
        .eq("role", "admin")
        .maybeSingle();
      if (roleData) {
        localStorage.setItem(key, "true");
        return;
      }

      // Only show to brand-new users: no leads yet on any of their businesses
      const { data: businesses } = await supabase
        .from("businesses")
        .select("id")
        .eq("owner_id", user.id);

      if (!businesses?.length) {
        setShowOnboarding(true);
        return;
      }

      const { count } = await supabase
        .from("leads")
        .select("id", { count: "exact", head: true })
        .in("business_id", businesses.map((b) => b.id));

      if (!count || count === 0) {
        setShowOnboarding(true);
      } else {
        // User already has activity — they're not new, mark as done
        localStorage.setItem(key, "true");
      }
    };

    checkShouldShow();
  }, [user]);

  const completeOnboarding = () => {
    if (user) {
      localStorage.setItem(`onboarding_done_${user.id}`, "true");
    }
    setShowOnboarding(false);
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="w-8 h-8 border-2 border-primary border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  if (!user) return <Navigate to="/auth" replace />;

  return (
    <>
      {showOnboarding && <OnboardingWizard onComplete={completeOnboarding} />}
      <SidebarProvider>
        <div className="min-h-screen flex w-full" dir="rtl">
          <DashboardSidebar />
          <div className="flex-1 flex flex-col min-w-0">
            <header className="h-14 flex items-center border-b border-border px-4 gap-3 bg-card/50 backdrop-blur-sm sticky top-0 z-10">
              <SidebarTrigger className="mr-0">
                <Menu className="w-5 h-5" />
              </SidebarTrigger>
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-lg gradient-primary flex items-center justify-center">
                  <MessageCircle className="w-4 h-4 text-primary-foreground" />
                </div>
                <span className="font-bold text-foreground">NXTCHAT</span>
              </div>
              <Link
                to="/dashboard"
                className="mr-auto flex items-center gap-1.5 text-xs text-muted-foreground hover:text-foreground transition-colors"
              >
                <Home className="w-4 h-4" />
                <span>דף הבית</span>
              </Link>
            </header>
            <main className="flex-1 p-4 md:p-6 overflow-auto">
              <Outlet />
            </main>
          </div>
        </div>
      </SidebarProvider>
    </>
  );
};

export default DashboardLayout;
