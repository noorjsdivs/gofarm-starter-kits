import { cn } from "../utils";

const TONES = {
  default: "bg-primary-soft text-primary ring-primary/20",
  info: "bg-sky-50 text-sky-700 ring-sky-600/15",
  warning: "bg-gofarm-light-orange text-[#b45309] ring-gofarm-orange/25",
  danger: "bg-red-50 text-destructive ring-destructive/15",
  muted: "bg-muted text-muted-foreground ring-border",
};

export type StatusTone = keyof typeof TONES;

/** Status pill with a leading dot — colour is never the only cue (the label says it). */
export function StatusBadge({
  label,
  tone,
  className,
}: {
  label: string;
  tone: StatusTone;
  className?: string;
}) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 whitespace-nowrap rounded-full px-2.5 py-0.5 text-xs font-medium ring-1 ring-inset",
        TONES[tone],
        className,
      )}
    >
      <span className="size-1.5 rounded-full bg-current" aria-hidden="true" />
      {label}
    </span>
  );
}
