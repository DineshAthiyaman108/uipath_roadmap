import { Link, useLocation } from "wouter";
import { 
  LayoutDashboard, 
  Map, 
  Clock, 
  BookOpen,
  FlaskConical,
  Bot,
  Library,
  Database
} from "lucide-react";

export function Sidebar() {
  const [location] = useLocation();

  const navItems = [
    { href: "/", label: "Dashboard", icon: LayoutDashboard },
    { href: "/roadmap", label: "Roadmap", icon: Map },
    { href: "/study-log", label: "Study Log", icon: Clock },
    { href: "/notes", label: "Notes", icon: BookOpen },
    { href: "/practice", label: "Practice", icon: FlaskConical },
    { href: "/references", label: "References", icon: Library },
    { href: "/sql", label: "SQL Practice", icon: Database },
  ];

  return (
    <div className="w-64 bg-sidebar text-sidebar-foreground border-r border-sidebar-border h-full flex flex-col fixed left-0 top-0">
      <div className="p-6">
        <div className="flex items-center gap-3 font-semibold text-xl tracking-tight mb-2">
          <div className="bg-primary text-primary-foreground p-1.5 rounded-md">
            <Bot size={24} />
          </div>
          <span>UiPath Tracker</span>
        </div>
        <p className="text-sidebar-foreground/60 text-xs">Path to AI Agentic</p>
      </div>

      <nav className="flex-1 px-4 py-4 space-y-1">
        {navItems.map((item) => {
          const isActive = location === item.href;
          return (
            <Link
              key={item.href}
              href={item.href}
              className={`flex items-center gap-3 px-3 py-2.5 rounded-md transition-colors ${
                isActive 
                  ? "bg-sidebar-accent text-sidebar-accent-foreground font-medium" 
                  : "text-sidebar-foreground/70 hover:bg-sidebar-accent/50 hover:text-sidebar-foreground"
              }`}
            >
              <item.icon size={18} className={isActive ? "text-primary" : ""} />
              {item.label}
            </Link>
          );
        })}
      </nav>

      <div className="p-4 border-t border-sidebar-border/50 text-xs text-sidebar-foreground/40">
        System active.
      </div>
    </div>
  );
}
