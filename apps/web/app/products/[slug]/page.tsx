import { BuyButton } from "@gofarm/ui/purchase/purchase-banner";
import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getProduct, getProducts, money } from "@/lib/data";

export function generateStaticParams() {
  return getProducts().map((product) => ({ slug: product.slug }));
}

export async function generateMetadata({
  params,
}: PageProps<"/products/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const product = getProduct(slug);
  return product ? { title: product.seoTitle ?? product.name } : {};
}

export default async function ProductPage({ params }: PageProps<"/products/[slug]">) {
  const { slug } = await params;
  const product = getProduct(slug);
  if (!product) notFound();

  const image = product.images[0];
  const seller = typeof product.seller === "object" ? product.seller : null;

  return (
    <div className="mx-auto max-w-6xl px-6 py-10">
      <Link href="/" className="text-sm text-muted-foreground hover:text-gofarm-green">
        ← All products
      </Link>

      <div className="mt-6 grid gap-10 md:grid-cols-2">
        <div className="relative aspect-square overflow-hidden rounded-[20px] border bg-muted">
          {image && (
            <Image
              src={image.url}
              alt={image.alt ?? product.name}
              fill
              sizes="(min-width: 768px) 50vw, 100vw"
              className="object-contain p-10"
              priority
            />
          )}
        </div>

        <div className="space-y-4">
          <h1 className="text-3xl font-semibold text-brand">{product.name}</h1>
          <div className="flex items-baseline gap-3">
            <span className="text-3xl font-semibold text-gofarm-green">
              {money(product.finalPrice)}
            </span>
            {product.discount > 0 && (
              <span className="text-lg text-muted-foreground line-through">
                {money(product.price)}
              </span>
            )}
          </div>
          <p className="text-sm text-muted-foreground">
            {product.baseWeight ? `Per ${product.baseWeight} g` : "Per item"} · {product.stock} in
            stock · {seller ? `Sold by ${seller.storeName}` : "Sold by GoFarm"}
          </p>
          <p className="text-foreground/80">{product.description}</p>
          <div className="rounded-[14px] border border-dashed border-gofarm-orange/50 bg-gofarm-light-orange/60 p-4 text-sm">
            <p className="mb-3">Cart, checkout and payments are in the full version.</p>
            <BuyButton />
          </div>
        </div>
      </div>

      <section className="mt-12">
        <h2 className="mb-2 text-xl font-semibold text-brand">The full record</h2>
        <p className="mb-4 text-sm text-muted-foreground">
          The <code>Product</code> shape from <code>@gofarm/contracts</code>, as{" "}
          <code>GET /products/{product.slug}</code> returns it.
        </p>
        <pre className="max-h-[32rem] overflow-auto rounded-[14px] bg-brand-deep p-5 text-xs leading-relaxed text-white">
          {JSON.stringify(product, null, 2)}
        </pre>
      </section>
    </div>
  );
}
