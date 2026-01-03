import { ReactNode } from "react";
import { cn } from "@/lib/utils";

interface StatCardProps {
  title: string;
  value: string | number;
  icon: ReactNode;
  className?: string;
  trend?: string;
}

export function StatCard({ title, value, icon, className, trend }: StatCardProps) {
  return (
    <div className={cn("dashboard-card flex items-start justify-between", className)}>
      <div>
        <p className="text-sm font-medium text-muted-foreground">{title}</p>
        <h3 className="mt-2 text-3xl font-bold font-display text-foreground">{value}</h3>
        {trend && <p className="mt-1 text-sm text-primary">{trend}</p>}
      </div>
      <div className="p-3 bg-primary/10 rounded-xl text-primary">
        {icon}
      </div>
    </div>
  );
}
