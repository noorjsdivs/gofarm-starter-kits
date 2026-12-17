import type { LucideIcon } from "lucide-react";
import Link from "next/link";
import { cn } from "../utils";

export const KPI_TONES = {
  mint: "bg-kpi-mint",
  sky: "bg-kpi-sky",
  sun: "bg-kpi-sun",
  peach: "bg-kpi-peach",
  lilac: "bg-kpi-lilac",
  blush: "bg-kpi-blush",
} as const;

export function KpiTile({
  label,
  value,
  note,
  tone,
  icon: Icon,
  href,
}: {
  label: string;
  value: string | number;
  note?: string;
  tone: keyof typeof KPI_TONES;
  icon: LucideIcon;
  href?: string;
}) {
  const tile = (
    <div
      className={cn(
        "flex h-full min-h-28 flex-col justify-between gap-3 rounded-tile p-5 transition",
        KPI_TONES[tone],
        href && "hover:-translate-y-0.5 hover:shadow-card",
      )}
    >
      <div className="flex items-center justify-between">
        <span className="text-[13.5px] font-semibold text-foreground/70">{label}</span>
        <span className="grid size-8 place-items-center rounded-full bg-white/70 text-foreground/70">
          <Icon className="size-4" />
        </span>
      </div>
      <div>
        <p className="text-[26px] leading-none font-bold tracking-tight tabular-nums">{value}</p>
        {note && <p className="mt-1.5 text-xs text-foreground/60">{note}</p>}
      </div>
    </div>
  );
  return href ? <Link href={href}>{tile}</Link> : tile;
}
