import { links, site } from "@gofarm/sample-data";
import { cn } from "../utils";

const groups = [
  {
    title: "Get GoFarm",
    items: [
      { label: "Buy the full source code", href: links.buy },
      { label: "License", href: links.license },
      { label: "Support", href: links.support },
    ],
  },
  {
    title: "Live demos",
    items: [
      { label: "Storefront", href: links.storefrontDemo },
      { label: "Admin dashboard", href: links.adminDemo },
      { label: "Seller Centre", href: links.sellerDemo },
    ],
  },
  {
    title: "Learn",
    items: [
      { label: "Documentation", href: links.docs },
      { label: "Preview site", href: links.preview },
      { label: "Video tutorials", href: links.youtube },
    ],
  },
];

/** Footer with the purchase, demo and docs links. */
export function StarterFooter({ className }: { className?: string }) {
  return (
    <footer className={cn("border-t border-black/10 bg-white", className)}>
      <div className="mx-auto grid max-w-6xl gap-8 px-6 py-10 sm:grid-cols-4">
        <div className="space-y-2">
          <p className="text-lg font-semibold text-[#015132]">{site.name} starter kit</p>
          <p className="text-sm text-gray-600">
            {site.tagline}. Sample data only — the full version runs on MongoDB, Sanity and
            Firebase.
          </p>
        </div>
        {groups.map((group) => (
          <div key={group.title}>
            <p className="mb-2 text-sm font-semibold text-gray-900">{group.title}</p>
            <ul className="space-y-1.5 text-sm">
              {group.items.map((item) => (
                <li key={item.href}>
                  <a
                    href={item.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-gray-600 hover:text-[#00a844]"
                  >
                    {item.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
      <p className="border-t border-black/5 py-4 text-center text-xs text-gray-500">
        Made by{" "}
        <a
          href={links.author}
          className="hover:text-[#00a844]"
          target="_blank"
          rel="noopener noreferrer"
        >
          {site.author}
        </a>
        . Product photos: CC0 from rawpixel.
      </p>
    </footer>
  );
}
