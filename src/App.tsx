import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Route, Routes, useLocation } from "react-router-dom";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { AuthProvider } from "@/hooks/useAuth";
import AccessibilityButton from "@/components/AccessibilityButton";
import Index from "./pages/Index.tsx";
import BusinessDemo from "./pages/BusinessDemo.tsx";
import Auth from "./pages/Auth.tsx";
import DashboardLayout from "./pages/dashboard/DashboardLayout.tsx";
import Overview from "./pages/dashboard/Overview.tsx";
import Businesses from "./pages/dashboard/Businesses.tsx";
import Leads from "./pages/dashboard/Leads.tsx";
import EmbedCode from "./pages/dashboard/EmbedCode.tsx";
import DashboardSettings from "./pages/dashboard/DashboardSettings.tsx";
import BusinessEditor from "./pages/dashboard/BusinessEditor.tsx";
import Users from "./pages/dashboard/Users.tsx";
import Categories from "./pages/dashboard/Categories.tsx";
import Subscriptions from "./pages/dashboard/Subscriptions.tsx";
import EmailLog from "./pages/dashboard/EmailLog.tsx";
import EmbedWidget from "./pages/EmbedWidget.tsx";
import TrialSignup from "./pages/TrialSignup.tsx";
import AddBusiness from "./pages/AddBusiness.tsx";
import Upgrade from "./pages/Upgrade.tsx";
import Unsubscribe from "./pages/Unsubscribe.tsx";
import Terms from "./pages/Terms.tsx";
import AccessibilityStatement from "./pages/AccessibilityStatement.tsx";
import NotFound from "./pages/NotFound.tsx";
import Tutorial from "./pages/Tutorial.tsx";
import Feedback from "./pages/Feedback.tsx";

const queryClient = new QueryClient();

const AccessibilityRouteGuard = () => {
  const { pathname } = useLocation();
  const isPublicPage = pathname === "/" || pathname === "/terms" || pathname === "/accessibility" || pathname === "/trial-signup" || pathname === "/upgrade";
  return isPublicPage ? <AccessibilityButton /> : null;
};

const App = () => (
  <QueryClientProvider client={queryClient}>
    <AuthProvider>
      <TooltipProvider>
        <Toaster />
        <Sonner />
        <BrowserRouter>
          <AccessibilityRouteGuard />
          <Routes>
            <Route path="/" element={<Index />} />
            <Route path="/demo/:type" element={<BusinessDemo />} />
            <Route path="/auth" element={<Auth />} />
            <Route path="/dashboard" element={<DashboardLayout />}>
              <Route index element={<Overview />} />
              <Route path="businesses" element={<Businesses />} />
              <Route path="businesses/:id/edit" element={<BusinessEditor />} />
              <Route path="leads" element={<Leads />} />
              <Route path="embed" element={<EmbedCode />} />
              <Route path="users" element={<Users />} />
              <Route path="categories" element={<Categories />} />
              <Route path="subscriptions" element={<Subscriptions />} />
              <Route path="email-log" element={<EmailLog />} />
              <Route path="settings" element={<DashboardSettings />} />
            </Route>
            <Route path="/embed/:businessId" element={<EmbedWidget />} />
            <Route path="/trial-signup" element={<TrialSignup />} />
            <Route path="/add-business" element={<AddBusiness />} />
            <Route path="/upgrade" element={<Upgrade />} />
            <Route path="/unsubscribe" element={<Unsubscribe />} />
            <Route path="/terms" element={<Terms />} />
            <Route path="/accessibility" element={<AccessibilityStatement />} />
            <Route path="/tutorial" element={<Tutorial />} />
            <Route path="/feedback" element={<Feedback />} />
            <Route path="*" element={<NotFound />} />
          </Routes>
        </BrowserRouter>
      </TooltipProvider>
    </AuthProvider>
  </QueryClientProvider>
);

export default App;
