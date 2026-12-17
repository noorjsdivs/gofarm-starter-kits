import Link from "next/link";

export default function NotFound() {
  return (
    <div className="mx-auto max-w-xl px-6 py-24 text-center">
      <h1 className="text-3xl font-semibold text-brand">Not found</h1>
      <p className="mt-2 text-muted-foreground">The starter has three sample products.</p>
      <Link href="/" className="mt-6 inline-block font-medium text-gofarm-green hover:underline">
        Back to the shop
      </Link>
    </div>
  );
}
