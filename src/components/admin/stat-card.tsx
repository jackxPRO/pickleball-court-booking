import { cn } from "@/lib/utils";

interface StatCardProps {
  label: string;
  value: string | number;
  icon: React.ReactNode;
  hint?: string;
  accent?: "gold" | "green" | "amber" | "sky" | "red";
}

const accents = {
  gold: "text-brand-gold bg-brand-gold/10",
  green: "text-emerald-400 bg-emerald-500/10",
  amber: "text-amber-400 bg-amber-500/10",
  sky: "text-sky-400 bg-sky-500/10",
  red: "text-red-400 bg-red-500/10",
};

export function StatCard({ label, value, icon, hint, accent = "gold" }: StatCardProps) {
  return (
    <div className="card p-5">
      <div className="flex items-start justify-between">
        <div>
          <p className="text-sm text-stone-400">{label}</p>
          <p className="mt-1 font-display text-2xl font-bold text-white">
            {value}
          </p>
          {hint && <p className="mt-1 text-xs text-stone-500">{hint}</p>}
        </div>
        <div
          className={cn(
            "flex h-11 w-11 items-center justify-center rounded-xl",
            accents[accent]
          )}
        >
          {icon}
        </div>
      </div>
    </div>
  );
}
