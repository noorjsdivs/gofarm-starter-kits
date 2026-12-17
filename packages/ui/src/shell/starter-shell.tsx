import { links } from "@gofarm/sample-data";
import type { ReactNode } from "react";
import { Logo } from "../brand/logo";
import { PurchaseBanner } from "../purchase/purchase-banner";

export interface ShellSection {
  id: string;
  label: string;
}

/**
 * Dashboard frame for the admin and the Seller Centre starters: a brand sidebar that
 * jumps between the page's sections, and the purchase banner on top. The full version
 * has the complete shell (collapsible rail, search, alerts, user menu, role-based nav).
 */
export function StarterShell({
  app,
  title,
  sections,
  children,
}: {
  app: string;
  title: string;
  sections: ShellSection[];
  children: ReactNode;
}) {
  return (
    <div className="flex min-h-screen flex-col">
      <PurchaseBanner app={app} />
      <div className="flex flex-1">
        <aside className="sticky top-0 hidden h-screen w-64 shrink-0 flex-col bg-brand p-5 text-white lg:flex">
          <Logo inverted className="h-8" />
          <p className="mt-6 mb-2 text-xs font-semibold uppercase tracking-widest text-gofarm-orange">
            {title}
          </p>
          <nav className="flex flex-col gap-1 text-sm">
            {sections.map((section) => (
              <a
                key={section.id}
                href={`#${section.id}`}
                className="rounded-control px-3 py-2 text-white/80 hover:bg-white/10 hover:text-white"
              >
                {section.label}
              </a>
            ))}
          </nav>
          <div className="mt-auto rounded-tile bg-white/10 p-4 text-sm">
            <p className="font-semibold">Full version</p>
            <p className="mt-1 text-white/70">Sign-in, roles and every screen, on the real API.</p>
            <a
              href={links.buy}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-3 inline-block rounded-full bg-gofarm-orange px-3 py-1.5 font-semibold"
            >
              Buy source code
            </a>
          </div>
        </aside>
        <main className="min-w-0 flex-1 space-y-8 p-6 lg:p-10">{children}</main>
      </div>
    </div>
  );
}

export function Section({
  id,
  title,
  description,
  children,
}: {
  id: string;
  title: string;
  description?: string;
  children: ReactNode;
}) {
  return (
    <section id={id} className="scroll-mt-6 space-y-3">
      <div>
        <h2 className="text-lg font-semibold">{title}</h2>
        {description && <p className="text-sm text-muted-foreground">{description}</p>}
      </div>
      {children}
    </section>
  );
}
