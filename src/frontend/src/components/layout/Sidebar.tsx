import { cn } from "@/lib/utils";
import { Link, useRouterState } from "@tanstack/react-router";
import {
  CheckSquare,
  ChevronLeft,
  ChevronRight,
  Contact2,
  LayoutDashboard,
  LogOut,
  Settings,
  TrendingUp,
  Users,
} from "lucide-react";
import { useState } from "react";
import { useCurrentUserProfile } from "../../api/users";
import { useAuth } from "../../hooks/useAuth";

interface NavItem {
  label: string;
  to: string;
  icon: React.ComponentType<{ className?: string }>;
  ocid: string;
}

const navItems: NavItem[] = [
  {
    label: "Dashboard",
    to: "/dashboard",
    icon: LayoutDashboard,
    ocid: "sidebar.dashboard.link",
  },
  {
    label: "Leads",
    to: "/leads",
    icon: TrendingUp,
    ocid: "sidebar.leads.link",
  },
  {
    label: "Contacts",
    to: "/contacts",
    icon: Contact2,
    ocid: "sidebar.contacts.link",
  },
  {
    label: "Tasks",
    to: "/tasks",
    icon: CheckSquare,
    ocid: "sidebar.tasks.link",
  },
  {
    label: "Settings",
    to: "/settings",
    icon: Settings,
    ocid: "sidebar.settings.link",
  },
];

export function Sidebar() {
  const [collapsed, setCollapsed] = useState(false);
  const routerState = useRouterState();
  const currentPath = routerState.location.pathname;
  const { data: profile } = useCurrentUserProfile();
  const { logout } = useAuth();

  return (
    <aside
      className={cn(
        "flex flex-col h-screen bg-card border-r border-border transition-smooth shrink-0",
        collapsed ? "w-16" : "w-64",
      )}
      data-ocid="sidebar.panel"
    >
      {/* Logo */}
      <div
        className={cn(
          "flex items-center gap-3 px-4 py-5 border-b border-border",
          collapsed && "justify-center px-2",
        )}
      >
        <div className="w-8 h-8 rounded-lg bg-primary flex items-center justify-center shrink-0">
          <Users className="w-4 h-4 text-primary-foreground" />
        </div>
        {!collapsed && (
          <span className="font-display font-semibold text-foreground text-lg leading-tight">
            Nexus CRM
          </span>
        )}
      </div>

      {/* Navigation */}
      <nav className="flex-1 px-2 py-4 space-y-1 overflow-y-auto">
        {navItems.map((item) => {
          const isActive = currentPath.startsWith(item.to);
          return (
            <Link
              key={item.to}
              to={item.to}
              data-ocid={item.ocid}
              className={cn(
                "flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-smooth",
                collapsed && "justify-center px-2",
                isActive
                  ? "bg-primary text-primary-foreground shadow-subtle"
                  : "text-muted-foreground hover:bg-muted hover:text-foreground",
              )}
            >
              <item.icon
                className={cn("shrink-0", collapsed ? "w-5 h-5" : "w-4 h-4")}
              />
              {!collapsed && <span>{item.label}</span>}
            </Link>
          );
        })}
      </nav>

      {/* User profile section */}
      <div
        className={cn(
          "border-t border-border p-3 flex items-center gap-3",
          collapsed && "justify-center",
        )}
      >
        <div className="w-8 h-8 rounded-full bg-accent flex items-center justify-center shrink-0">
          <span className="text-accent-foreground text-xs font-semibold">
            {profile?.name?.charAt(0) ?? "U"}
          </span>
        </div>
        {!collapsed && (
          <div className="flex-1 min-w-0">
            <p className="text-sm font-medium text-foreground truncate">
              {profile?.name ?? "User"}
            </p>
            <p className="text-xs text-muted-foreground truncate">
              {profile?.email ?? ""}
            </p>
          </div>
        )}
        {!collapsed && (
          <button
            type="button"
            onClick={logout}
            data-ocid="sidebar.logout.button"
            className="p-1.5 rounded-md text-muted-foreground hover:text-foreground hover:bg-muted transition-smooth"
            aria-label="Logout"
          >
            <LogOut className="w-3.5 h-3.5" />
          </button>
        )}
      </div>

      {/* Collapse toggle */}
      <button
        type="button"
        onClick={() => setCollapsed(!collapsed)}
        data-ocid="sidebar.collapse.toggle"
        className="absolute -right-3 top-20 w-6 h-6 rounded-full bg-card border border-border flex items-center justify-center shadow-subtle text-muted-foreground hover:text-foreground transition-smooth z-10"
        aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
      >
        {collapsed ? (
          <ChevronRight className="w-3 h-3" />
        ) : (
          <ChevronLeft className="w-3 h-3" />
        )}
      </button>
    </aside>
  );
}
