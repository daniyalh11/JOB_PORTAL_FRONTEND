import { NavLink, useLocation } from "react-router-dom";
import { Search, Moon, Sun, LayoutDashboard, Briefcase, PieChart, Building2, UserCheck } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { useTheme } from "@/hooks/use-theme";
import { cn } from "@/lib/utils";

export function AdminNavbar() {
  const { theme, toggleTheme } = useTheme();
  const location = useLocation();

  const navItems = [
    { title: "Dashboard", url: "/", icon: LayoutDashboard },
    { title: "Jobs", url: "/jobs", icon: Briefcase },
    { title: "Insights", url: "/jobs/stats", icon: PieChart },
    { title: "Companies", url: "/companies", icon: Building2 },
    { title: "Talent", url: "/talent", icon: UserCheck },
  ];

  return (
    <header className="sticky top-0 z-50 w-full border-b border-border bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="flex h-16 items-center gap-4 px-4">
        <div className="flex flex-1 items-center gap-6">
          <div className="relative hidden max-w-md flex-1 lg:block">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              type="search"
              placeholder="Search jobs, companies, talent..."
              className="pl-10 bg-muted/50"
            />
          </div>

          <nav className="flex flex-1 items-center justify-center gap-1 overflow-x-auto rounded-full border border-border/60 bg-background/80 p-1 text-sm backdrop-blur md:justify-start">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isMatch = item.url === "/" ? location.pathname === "/" : location.pathname.startsWith(item.url);

              return (
                <NavLink
                  key={item.title}
                  to={item.url}
                  className={({ isActive }) =>
                    cn(
                      "group relative flex items-center gap-2 rounded-full px-4 py-2 transition-all",
                      "hover:bg-primary/10 hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40",
                      isMatch || isActive ? "bg-primary text-primary-foreground shadow-md" : "text-muted-foreground",
                    )
                  }
                >
                  <Icon className="h-4 w-4" />
                  <span>{item.title}</span>
                </NavLink>
              );
            })}
          </nav>
        </div>

        <div className="flex items-center gap-4">
          <Button
            variant="ghost"
            size="icon"
            onClick={toggleTheme}
            className="rounded-full"
          >
            {theme === "dark" ? (
              <Sun className="h-5 w-5" />
            ) : (
              <Moon className="h-5 w-5" />
            )}
          </Button>

          <div className="relative flex items-center gap-2 lg:hidden">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              type="search"
              placeholder="Search..."
              className="w-32 rounded-full border border-border/70 bg-muted/40 pl-9 text-xs focus-visible:ring-2 focus-visible:ring-primary/40"
            />
          </div>

          <Avatar className="h-9 w-9 cursor-pointer transition-transform hover:scale-105">
            <AvatarImage src="https://github.com/shadcn.png" alt="User" />
            <AvatarFallback>AD</AvatarFallback>
          </Avatar>
        </div>
      </div>
    </header>
  );
}
