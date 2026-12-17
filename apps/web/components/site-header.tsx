import { links } from "@gofarm/sample-data";
import { Logo } from "@gofarm/ui/brand/logo";
import Link from "next/link";

export function SiteHeader() {
  return (
    <header className="border-b bg-white">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-6 py-4">
        <Link href="/" aria-label="GoFarm home">
          <Logo />
        </Link>
        <nav className="flex items-center gap-5 text-sm font-medium text-gray-700">
          <Link href="/#products" className="hover:text-gofarm-green">
            Products
          </Link>
          <a
            href={links.storefrontDemo}
            target="_blank"
            rel="noopener noreferrer"
            className="hidden hover:text-gofarm-green sm:inline"
          >
            Full demo
          </a>
          <a
            href={links.buy}
            target="_blank"
            rel="noopener noreferrer"
            className="rounded-full bg-gofarm-green px-4 py-2 text-white hover:bg-gofarm-light-green"
          >
            Buy source code
          </a>
        </nav>
      </div>
    </header>
  );
}
