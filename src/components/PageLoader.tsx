import { Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";

interface PageLoaderProps {
  show: boolean;
  label?: string;
  className?: string;
}

export const PageLoader = ({ show, label = "Loading", className }: PageLoaderProps) => {
  if (!show) {
    return null;
  }

  return (
    <div
      role="status"
      aria-live="polite"
      className={cn(
        "pointer-events-none fixed inset-0 z-50 flex items-center justify-center bg-background/70 backdrop-blur-sm",
        className,
      )}
    >
      <div className="flex items-center gap-3 rounded-full border border-border/60 bg-background/90 px-5 py-3 shadow-lg">
        <Loader2 className="h-5 w-5 animate-spin text-primary" />
        <span className="text-sm font-medium text-muted-foreground">{label}…</span>
      </div>
    </div>
  );
};

