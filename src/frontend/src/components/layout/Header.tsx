import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Input } from "@/components/ui/input";
import { useNavigate } from "@tanstack/react-router";
import { Bell, ChevronDown, LogOut, Plus, Search, User } from "lucide-react";
import { useState } from "react";
import { useCurrentUserProfile } from "../../api/users";
import { useAuth } from "../../hooks/useAuth";
import { useRole } from "../../hooks/useRole";

interface HeaderProps {
  searchPlaceholder?: string;
  onSearch?: (query: string) => void;
}

export function Header({
  searchPlaceholder = "Search leads, contacts...",
  onSearch,
}: HeaderProps) {
  const { data: profile } = useCurrentUserProfile();
  const { logout } = useAuth();
  const { isAdmin } = useRole();
  const navigate = useNavigate();
  const [searchValue, setSearchValue] = useState("");

  const handleSearch = (e: React.ChangeEvent<HTMLInputElement>) => {
    setSearchValue(e.target.value);
    onSearch?.(e.target.value);
  };

  return (
    <header className="h-16 bg-card border-b border-border flex items-center gap-4 px-6 shrink-0 shadow-subtle">
      {/* Search */}
      <div className="flex-1 max-w-xl relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
        <Input
          value={searchValue}
          onChange={handleSearch}
          placeholder={searchPlaceholder}
          data-ocid="header.search_input"
          className="pl-9 bg-background border-input"
        />
      </div>

      <div className="flex items-center gap-3 ml-auto">
        {/* Notifications */}
        <button
          type="button"
          data-ocid="header.notifications.button"
          className="relative p-2 rounded-lg text-muted-foreground hover:text-foreground hover:bg-muted transition-smooth"
          aria-label="Notifications"
        >
          <Bell className="w-5 h-5" />
          <span className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-accent text-accent-foreground text-[10px] font-bold flex items-center justify-center">
            3
          </span>
        </button>

        {/* New Lead CTA */}
        <Button
          onClick={() => navigate({ to: "/leads" })}
          data-ocid="header.new_lead.primary_button"
          className="gap-2 bg-accent hover:bg-accent/90 text-accent-foreground font-medium"
        >
          <Plus className="w-4 h-4" />
          New Lead
        </Button>

        {/* Profile Dropdown */}
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <button
              type="button"
              data-ocid="header.profile.dropdown_menu"
              className="flex items-center gap-2 px-3 py-1.5 rounded-lg hover:bg-muted transition-smooth"
            >
              <div className="w-8 h-8 rounded-full bg-primary flex items-center justify-center">
                <span className="text-primary-foreground text-xs font-semibold">
                  {profile?.name?.charAt(0) ?? "U"}
                </span>
              </div>
              <div className="text-left hidden sm:block">
                <p className="text-sm font-medium text-foreground leading-none">
                  {profile?.name ?? "User"}
                </p>
                <p className="text-xs text-muted-foreground mt-0.5">
                  {isAdmin ? "Admin" : "User"}
                </p>
              </div>
              <ChevronDown className="w-4 h-4 text-muted-foreground" />
            </button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-52">
            <DropdownMenuLabel>My Account</DropdownMenuLabel>
            <DropdownMenuSeparator />
            <DropdownMenuItem data-ocid="header.profile.menu_item">
              <User className="w-4 h-4 mr-2" />
              Profile
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem
              onClick={logout}
              data-ocid="header.logout.button"
              className="text-destructive focus:text-destructive"
            >
              <LogOut className="w-4 h-4 mr-2" />
              Sign out
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </header>
  );
}
