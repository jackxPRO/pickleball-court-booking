import { cn } from "@/lib/utils";
import { BOOKING_STATUS_STYLES } from "@/lib/constants";

export function Badge({
  children,
  className,
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full border px-3 py-1 text-xs font-medium",
        className
      )}
    >
      {children}
    </span>
  );
}

export function StatusBadge({ status }: { status: string }) {
  const style = BOOKING_STATUS_STYLES[status] ?? {
    label: status,
    className: "bg-white/10 text-white border-white/20",
  };
  return <Badge className={style.className}>{style.label}</Badge>;
}
