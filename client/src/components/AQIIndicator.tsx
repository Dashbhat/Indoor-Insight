import { clsx } from "clsx";
import { motion } from "framer-motion";

interface AQIIndicatorProps {
  value: number;
  size?: "sm" | "md" | "lg" | "xl";
  showLabel?: boolean;
}

export function AQIIndicator({ value, size = "md", showLabel = true }: AQIIndicatorProps) {
  const getStatus = (aqi: number) => {
    if (aqi <= 50) return { label: "Good", color: "text-[hsl(var(--aqi-good))]", bg: "bg-[hsl(var(--aqi-good))]", border: "border-[hsl(var(--aqi-good))]" };
    if (aqi <= 100) return { label: "Moderate", color: "text-[hsl(var(--aqi-moderate))]", bg: "bg-[hsl(var(--aqi-moderate))]", border: "border-[hsl(var(--aqi-moderate))]" };
    if (aqi <= 150) return { label: "Unhealthy for Sensitive Groups", color: "text-[hsl(var(--aqi-unhealthy))]", bg: "bg-[hsl(var(--aqi-unhealthy))]", border: "border-[hsl(var(--aqi-unhealthy))]" };
    return { label: "Hazardous", color: "text-[hsl(var(--aqi-hazardous))]", bg: "bg-[hsl(var(--aqi-hazardous))]", border: "border-[hsl(var(--aqi-hazardous))]" };
  };

  const status = getStatus(value);

  const sizeClasses = {
    sm: "w-16 h-16 text-xl",
    md: "w-24 h-24 text-3xl",
    lg: "w-32 h-32 text-4xl",
    xl: "w-48 h-48 text-6xl",
  };

  return (
    <div className="flex flex-col items-center justify-center gap-2">
      <div className="relative flex items-center justify-center">
        {/* Glowing ring effect */}
        <div className={clsx(
          "absolute inset-0 rounded-full opacity-20 blur-xl transition-colors duration-500",
          status.bg
        )} />
        
        {/* Main circle */}
        <div className={clsx(
          "relative flex items-center justify-center rounded-full border-4 font-display font-bold tabular-nums transition-colors duration-500",
          status.border,
          status.color,
          sizeClasses[size]
        )}>
          {value}
        </div>
      </div>
      
      {showLabel && (
        <motion.div 
          initial={{ opacity: 0, y: 5 }}
          animate={{ opacity: 1, y: 0 }}
          key={status.label}
          className={clsx(
            "font-display uppercase tracking-widest font-bold text-center",
            status.color,
            size === "xl" ? "text-2xl mt-4" : "text-sm mt-1"
          )}
        >
          {status.label}
        </motion.div>
      )}
    </div>
  );
}
