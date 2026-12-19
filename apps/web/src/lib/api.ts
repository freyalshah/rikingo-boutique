// Talks to the NestJS API (apps/api). Used from Server Components, so the
// request goes server-to-server and API_URL never reaches the browser.
const API_URL = process.env.API_URL ?? "http://localhost:4000";

// Same shape as a row of the API's products table, as JSON, plus the id of
// its main photo (null if it has none).
export type Product = {
  id: number;
  name: string;
  description: string;
  price: number; // smallest currency unit: 245000 = 2,450.00
  salePrice: number | null;
  mainImageId: number | null;
  active: boolean;
  createdAt: string; // dates arrive as ISO text in JSON
};

/** GET /products: the products shown in the store, newest first. */
export async function getProducts(): Promise<Product[]> {
  const res = await fetch(`${API_URL}/products`);
  if (!res.ok) throw new Error(`API answered ${res.status} for /products`);
  return (await res.json()) as Product[];
}

/** URL of a product photo for <img src>. next.config.ts forwards it to the API. */
export const imageSrc = (imageId: number) => `/product-images/${imageId}`;

/** 245000 -> "2,450", 129950 -> "1,299.5" */
export const formatPrice = (minorUnits: number) =>
  (minorUnits / 100).toLocaleString("en", { maximumFractionDigits: 2 });
