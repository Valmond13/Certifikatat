import { Link, useLocation } from "wouter";
import { 
  LayoutDashboard, 
  Upload, 
  Award, 
  GraduationCap, 
  School,
  ChevronRight
} from "lucide-react";
import { cn } from "@/lib/utils";

const PRIMARY_CATEGORIES = ["P-50", "P-100", "P-200", "P-300"];
const SECONDARY_CATEGORIES = ["S-50", "S-100", "S-200", "S-300"];

export function Sidebar() {
  const [location] = useLocation();

  const NavLink = ({ href, icon: Icon, label, className }: any) => {
    const isActive = location === href;
    return (
      <Link href={href}>
        <div className={cn(
          "nav-item cursor-pointer",
          isActive ? "nav-item-active" : "nav-item-inactive",
          className
        )}>
          <Icon className="w-5 h-5" />
          <span>{label}</span>
          {isActive && <ChevronRight className="w-4 h-4 ml-auto opacity-50" />}
        </div>
      </Link>
    );
  };

  return (
    <div className="w-64 h-screen bg-card border-r border-border/50 flex flex-col sticky top-0">
      <div className="p-6 border-b border-border/50">
        <div className="flex items-center gap-2 text-primary font-display font-bold text-xl">
          <Award className="w-8 h-8" />
          <span>CertManager</span>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto py-6 px-4 space-y-8">
        <div className="space-y-1">
          <p className="px-3 text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-2">Main</p>
          <NavLink href="/" icon={LayoutDashboard} label="Dashboard" />
          <NavLink href="/import" icon={Upload} label="Import Students" />
        </div>

        <div className="space-y-1">
          <p className="px-3 text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-2 flex items-center gap-2">
            <School className="w-3 h-3" /> Primary (1-5)
          </p>
          {PRIMARY_CATEGORIES.map(cat => (
            <NavLink 
              key={cat} 
              href={`/category/${cat}`} 
              icon={Award} 
              label={cat} 
            />
          ))}
        </div>

        <div className="space-y-1">
          <p className="px-3 text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-2 flex items-center gap-2">
            <GraduationCap className="w-3 h-3" /> Secondary (6-12)
          </p>
          {SECONDARY_CATEGORIES.map(cat => (
            <NavLink 
              key={cat} 
              href={`/category/${cat}`} 
              icon={Award} 
              label={cat} 
            />
          ))}
        </div>
      </div>

      <div className="p-4 border-t border-border/50 text-xs text-muted-foreground text-center">
        v1.0.0 • MAC Prizren
      </div>
    </div>
  );
}
