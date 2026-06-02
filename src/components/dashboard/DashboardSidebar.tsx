import { LayoutDashboard, Building2, BarChart3, Code, Settings, LogOut, Users, Tags, CreditCard, Crown, GraduationCap, Mail } from "lucide-react";
import { NavLink } from "@/components/NavLink";
import { useAuth } from "@/hooks/useAuth";
import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarFooter,
  useSidebar,
} from "@/components/ui/sidebar";

const adminItems = [
  { title: "סקירה כללית", url: "/dashboard", icon: LayoutDashboard },
  { title: "העסקים שלי", url: "/dashboard/businesses", icon: Building2 },
  { title: "לידים", url: "/dashboard/leads", icon: BarChart3 },
  { title: "קוד הטמעה", url: "/dashboard/embed", icon: Code },
  { title: "משתמשים", url: "/dashboard/users", icon: Users },
  { title: "קטגוריות", url: "/dashboard/categories", icon: Tags },
  { title: "מנויים", url: "/dashboard/subscriptions", icon: CreditCard },
  { title: "יומן מיילים", url: "/dashboard/email-log", icon: Mail },
  { title: "הגדרות", url: "/dashboard/settings", icon: Settings },
];

const ownerItems = [
  { title: "העסק שלי", url: "/dashboard/businesses", icon: Building2 },
  { title: "לידים", url: "/dashboard/leads", icon: BarChart3 },
  { title: "קוד הטמעה", url: "/dashboard/embed", icon: Code },
  { title: "מדריך הטמעה", url: "/tutorial", icon: GraduationCap },
  { title: "שדרוג חבילה", url: "/upgrade", icon: Crown },
  { title: "הגדרות", url: "/dashboard/settings", icon: Settings },
];

export function DashboardSidebar() {
  const { state } = useSidebar();
  const collapsed = state === "collapsed";
  const { signOut, user, isAdmin } = useAuth();

  const isAddBusinessSignup = user?.user_metadata?.signup_source === "add-business";
  const items = isAdmin
    ? adminItems
    : isAddBusinessSignup
      ? ownerItems.filter((i) => i.url !== "/upgrade")
      : ownerItems;

  return (
    <Sidebar collapsible="icon" side="right">
      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupLabel className="text-xs text-muted-foreground">
            {!collapsed && (isAdmin ? "אדמין" : "תפריט ראשי")}
          </SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {items.map((item) => (
                <SidebarMenuItem key={item.title}>
                  <SidebarMenuButton asChild>
                    <NavLink
                      to={item.url}
                      end={item.url === "/dashboard"}
                      className="hover:bg-muted/50"
                      activeClassName="bg-accent text-accent-foreground font-medium"
                    >
                      <item.icon className="ml-2 h-4 w-4" />
                      {!collapsed && <span>{item.title}</span>}
                    </NavLink>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>
      <SidebarFooter>
        {!collapsed && (
          <div className="px-3 py-2">
            <div className="text-xs text-muted-foreground truncate">{user?.email}</div>
            {isAdmin && <div className="text-xs text-primary font-medium">אדמין</div>}
          </div>
        )}
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton onClick={signOut} className="text-destructive hover:bg-destructive/10">
              <LogOut className="ml-2 h-4 w-4" />
              {!collapsed && <span>התנתק</span>}
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarFooter>
    </Sidebar>
  );
}
