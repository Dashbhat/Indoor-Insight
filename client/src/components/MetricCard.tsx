import { ReactNode } from "react";
import { clsx } from "clsx";

interface MetricCardProps {
  label: string;
  value: string | number;
  unit: string;
  icon: ReactNode;
  trend?: "up" | "down" | "stable";
  className?: string;
  variant?: "default" | "highlight";
}

export function MetricCard({ label, value, unit, icon, className, variant = "default" }: MetricCardProps) {
  return (
    <div className={clsx(
      "glass-panel rounded-2xl p-6 flex flex-col justify-between transition-all duration-300",
      variant === "highlight" ? "bg-white/10 border-white/20" : "",
      className
    )}>
      <div className="flex items-start justify-between mb-4">
        <span className="text-white/60 font-body text-sm font-medium uppercase tracking-wider">{label}</span>
        <div className="text-white/80 p-2 bg-white/5 rounded-full">{icon}</div>
      </div>
      
      <div className="flex items-baseline gap-1">
        <span className="text-4xl font-mono font-bold text-white tracking-tight">{value}</span>
        <span className="text-sm font-body text-white/50 font-medium">{unit}</span>
      </div>
    </div>
  );
}
