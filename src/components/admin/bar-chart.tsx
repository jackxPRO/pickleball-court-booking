export function BarChart({
  data,
  valuePrefix = "",
}: {
  data: { label: string; value: number }[];
  valuePrefix?: string;
}) {
  const max = Math.max(1, ...data.map((d) => d.value));
  return (
    <div className="space-y-3">
      {data.map((d) => (
        <div key={d.label} className="flex items-center gap-3">
          <span className="w-24 shrink-0 text-xs text-stone-400">{d.label}</span>
          <div className="h-6 flex-1 overflow-hidden rounded-lg bg-white/5">
            <div
              className="flex h-full items-center justify-end rounded-lg bg-gold-gradient px-2 text-[10px] font-bold text-brand-green-900 transition-all"
              style={{ width: `${Math.max(6, (d.value / max) * 100)}%` }}
            >
              {d.value > 0 && `${valuePrefix}${d.value}`}
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}
