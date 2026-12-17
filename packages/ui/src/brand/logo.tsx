import Image from "next/image";
import { cn } from "../utils";

/**
 * GoFarm wordmark. `inverted` is the cream version for soil-green and bright-green
 * panels. `mark` is the apple on its own, for the collapsed rail.
 * Each surface has its own file so the leaf stays visible.
 */
export function Logo({
  inverted = false,
  mark = false,
  className,
}: {
  inverted?: boolean;
  mark?: boolean;
  className?: string;
}) {
  const src = mark ? "/mark.svg" : inverted ? "/logo-on-dark.svg" : "/logo.svg";
  return (
    <Image
      src={src}
      alt={mark ? "" : "GoFarm"}
      width={mark ? 64 : 153}
      height={mark ? 64 : 35}
      priority={!mark}
      className={cn(mark ? "size-7" : "h-7 w-auto", className)}
    />
  );
}
