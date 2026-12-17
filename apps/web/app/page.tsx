import { links } from "@gofarm/sample-data";
import { BuyButton } from "@gofarm/ui/purchase/purchase-banner";
import { ProductCard } from "@/components/product-card";
import { getProducts } from "@/lib/data";

export default function HomePage() {
  const products = getProducts();

  return (
    <>
      <section className="bg-gofarm-light-orange/60">
        <div className="mx-auto max-w-6xl space-y-5 px-6 py-14">
          <p className="text-sm font-semibold uppercase tracking-widest text-gofarm-orange">
            Starter kit
          </p>
          <h1 className="max-w-2xl text-4xl font-semibold leading-tight text-brand">
            GoFarm storefront, on a small sample data layer.
          </h1>
          <p className="max-w-2xl text-lg text-muted-foreground">
            Three products, typed and validated against <code>@gofarm/contracts</code>. Open one to
            see its full record.
          </p>
          <div className="flex flex-wrap gap-3">
            <BuyButton />
            <a
              href={links.storefrontDemo}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center rounded-full border border-brand/20 bg-white px-5 py-2.5 text-sm font-semibold text-brand hover:bg-muted"
            >
              See the full live demo
            </a>
          </div>
        </div>
      </section>

      <section id="products" className="mx-auto max-w-6xl px-6 py-14">
        <h2 className="mb-6 text-2xl font-semibold text-brand">Sample products</h2>
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {products.map((product) => (
            <ProductCard key={product._id} product={product} />
          ))}
        </div>
      </section>
    </>
  );
}
