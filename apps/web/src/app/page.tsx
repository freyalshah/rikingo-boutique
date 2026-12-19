import Link from "next/link";
import { Suspense } from "react";
import { formatPrice, getProducts, imageSrc, type Product } from "@/lib/api";

export default function Home() {
  return (
    <>
      <section className="bg-blush">
        <div className="mx-auto grid max-w-6xl items-center gap-8 px-4 py-16 md:grid-cols-2">
          <div>
            <h1 className="font-display text-4xl leading-tight text-brand md:text-5xl">
              The winter edit is here
            </h1>
            <p className="mt-4 max-w-md text-lg text-muted">
              Handpicked pieces, delivered to your door.
            </p>
            <Link
              href="#shop"
              className="mt-8 inline-block rounded-full bg-accent px-7 py-3 font-semibold text-ink hover:bg-accent-dark"
            >
              Shop now
            </Link>
          </div>
          <div className="aspect-[4/3] rounded-2xl bg-white/70 ring-1 ring-line" aria-hidden />
        </div>
      </section>

      <section id="shop" className="mx-auto max-w-6xl px-4 py-14">
        <h2 className="font-display text-3xl text-brand">New in</h2>
        {/* The page shell is prerendered; the products stream in per request. */}
        <Suspense fallback={<ProductGridSkeleton />}>
          <ProductGrid />
        </Suspense>
      </section>
    </>
  );
}

// Runs on the server for each request and fetches the latest products.
async function ProductGrid() {
  let products: Product[];
  try {
    products = await getProducts();
  } catch {
    return <p className="mt-6 text-muted">Products couldn&apos;t be loaded right now. Please try again shortly.</p>;
  }

  if (products.length === 0) {
    return <p className="mt-6 text-muted">New pieces are coming soon.</p>;
  }

  return (
    <div className="mt-6 grid grid-cols-2 gap-5 md:grid-cols-4">
      {products.map((p) => (
        <article key={p.id} className="group">
          <div className="aspect-[4/5] overflow-hidden rounded-xl bg-blush transition group-hover:ring-2 group-hover:ring-accent">
            {p.mainImageId !== null && (
              // Plain <img>, not next/image: its optimizer uses native binaries
              // that Windows Application Control blocks on the dev machine.
              <img
                src={imageSrc(p.mainImageId)}
                alt={p.name}
                loading="lazy"
                className="h-full w-full object-cover object-top"
              />
            )}
          </div>
          <h3 className="mt-3 font-medium">{p.name}</h3>
          {p.salePrice !== null ? (
            <p className="text-sm">
              <span className="font-semibold text-brand">{formatPrice(p.salePrice)}</span>{" "}
              <s className="text-muted">{formatPrice(p.price)}</s>{" "}
              <span className="rounded bg-accent px-1.5 text-[13px] font-semibold text-ink">
                Sale
              </span>
            </p>
          ) : (
            <p className="text-sm font-semibold">{formatPrice(p.price)}</p>
          )}
        </article>
      ))}
    </div>
  );
}

// Shown while the products load: four empty cards in the same layout.
function ProductGridSkeleton() {
  return (
    <div className="mt-6 grid grid-cols-2 gap-5 md:grid-cols-4" aria-hidden>
      {[1, 2, 3, 4].map((n) => (
        <div key={n}>
          <div className="aspect-[4/5] animate-pulse rounded-xl bg-blush" />
          <div className="mt-3 h-4 w-3/4 animate-pulse rounded bg-blush" />
        </div>
      ))}
    </div>
  );
}
