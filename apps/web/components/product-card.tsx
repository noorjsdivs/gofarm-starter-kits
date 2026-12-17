import type { Category, Product } from "@gofarm/contracts";
import Image from "next/image";
import Link from "next/link";
import { money, populated } from "@/lib/data";

const STATUS_LABEL = { new: "New", hot: "Hot", sale: "Sale" } as const;

export function ProductCard({ product }: { product: Product }) {
  const image = product.images[0];
  const category = populated<Pick<Category, "title">>(product.categories[0]);
  const lowStock = product.stock > 0 && product.stock <= 10;

  return (
    <Link
      href={`/products/${product.slug}`}
      className="group flex flex-col overflow-hidden rounded-[20px] border bg-white shadow-card transition hover:-translate-y-0.5"
    >
      <div className="relative aspect-square bg-muted">
        {image && (
          <Image
            src={image.url}
            alt={image.alt ?? product.name}
            fill
            sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
            className="object-contain p-6 transition group-hover:scale-105"
          />
        )}
        <div className="absolute left-3 top-3 flex gap-1.5">
          {product.status && (
            <span className="rounded-full bg-gofarm-orange px-2.5 py-0.5 text-xs font-semibold text-white">
              {STATUS_LABEL[product.status]}
            </span>
          )}
          {product.discount > 0 && (
            <span className="rounded-full bg-gofarm-green px-2.5 py-0.5 text-xs font-semibold text-white">
              −{product.discount}%
            </span>
          )}
        </div>
      </div>
      <div className="flex flex-1 flex-col gap-1.5 p-5">
        <p className="text-xs uppercase tracking-wide text-muted-foreground">{category?.title}</p>
        <h3 className="font-semibold text-foreground">{product.name}</h3>
        <div className="mt-auto flex items-baseline gap-2 pt-2">
          <span className="text-lg font-semibold text-gofarm-green">
            {money(product.finalPrice)}
          </span>
          {product.discount > 0 && (
            <span className="text-sm text-muted-foreground line-through">
              {money(product.price)}
            </span>
          )}
          <span className="ml-auto text-xs text-muted-foreground">
            {product.baseWeight ? `per ${product.baseWeight} g` : "each"}
          </span>
        </div>
        {lowStock && <p className="text-xs font-medium text-warning">Only {product.stock} left</p>}
      </div>
    </Link>
  );
}
