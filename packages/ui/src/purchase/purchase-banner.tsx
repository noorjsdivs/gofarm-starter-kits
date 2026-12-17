import { links } from "@gofarm/sample-data";
import { cn } from "../utils";

/**
 * Top-of-page strip that points to the full source code.
 * `NEXT_PUBLIC_PURCHASE_CODE_URL` overrides the link; `NEXT_PUBLIC_PAID_VERSION=true` hides it,
 * the same switches the full version uses.
 */
export function PurchaseBanner({ app, className }: { app: string; className?: string }) {
  if (process.env.NEXT_PUBLIC_PAID_VERSION === "true") return null;
  const href = process.env.NEXT_PUBLIC_PURCHASE_CODE_URL || links.buy;
  return (
    <div
      className={cn(
        "flex flex-wrap items-center justify-center gap-x-3 gap-y-1 bg-[#015132] px-4 py-2 text-center text-sm text-white",
        className,
      )}
    >
      <span>
        You are running the <strong>GoFarm starter kit</strong> {app}. The full version adds auth,
        checkout, payments and every dashboard screen.
      </span>
      <a
        href={href}
        target="_blank"
        rel="noopener noreferrer"
        className="rounded-full bg-[#fe8f18] px-3 py-1 font-semibold text-white transition hover:brightness-95"
      >
        Get the full source code
      </a>
    </div>
  );
}

/** Small call-to-action button with the same link. */
export function BuyButton({
  className,
  label = "Buy full source code",
}: {
  className?: string;
  label?: string;
}) {
  const href = process.env.NEXT_PUBLIC_PURCHASE_CODE_URL || links.buy;
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className={cn(
        "inline-flex items-center justify-center rounded-full bg-[#fe8f18] px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:brightness-95",
        className,
      )}
    >
      {label}
    </a>
  );
}
