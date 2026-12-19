import { Injectable } from '@nestjs/common';
import { InjectDrizzle } from '@nestjs/drizzle';
import { and, asc, desc, eq, getTableColumns, sql } from 'drizzle-orm';
import type { NodePgDatabase } from 'drizzle-orm/node-postgres';
import { productImages, products, productVariants } from '../db/schema.js';

export type Product = typeof products.$inferSelect;
export type ProductVariant = typeof productVariants.$inferSelect;
// mainImageId: the photo with the lowest sortOrder, or null if it has none.
export type ProductListItem = Product & { mainImageId: number | null };
// imageIds: every photo of the product, main photo first.
export type ProductWithVariants = Product & {
  variants: ProductVariant[];
  imageIds: number[];
};
export type ProductImageFile = { data: Buffer; mimeType: string };

// All product queries live here; controllers never touch the database.
@Injectable()
export class ProductsService {
  constructor(@InjectDrizzle() private readonly db: NodePgDatabase) {}

  /** Products shown in the store, newest first. Hidden ones are left out. */
  findAllActive(): Promise<ProductListItem[]> {
    // A subquery run once per product row: the id of its first photo.
    const mainImageId = sql<number | null>`(
      select ${productImages.id} from ${productImages}
      where ${productImages.productId} = ${products.id}
      order by ${productImages.sortOrder}, ${productImages.id}
      limit 1
    )`;

    return this.db
      .select({ ...getTableColumns(products), mainImageId })
      .from(products)
      .where(eq(products.active, true))
      .orderBy(desc(products.createdAt));
  }

  /** One visible product with its sizes/colours and photo ids, or null if there is none. */
  async findActiveById(id: number): Promise<ProductWithVariants | null> {
    const [product] = await this.db
      .select()
      .from(products)
      .where(and(eq(products.id, id), eq(products.active, true)))
      .limit(1);
    if (!product) return null;

    const variants = await this.db
      .select()
      .from(productVariants)
      .where(eq(productVariants.productId, product.id))
      .orderBy(asc(productVariants.id));

    // Only the ids: the bytes are fetched separately, one photo per request.
    const images = await this.db
      .select({ id: productImages.id })
      .from(productImages)
      .where(eq(productImages.productId, product.id))
      .orderBy(asc(productImages.sortOrder), asc(productImages.id));

    return { ...product, variants, imageIds: images.map((i) => i.id) };
  }

  /** A photo's bytes and type, or null if it doesn't exist or its product is hidden. */
  async findImage(id: number): Promise<ProductImageFile | null> {
    const [image] = await this.db
      .select({ data: productImages.data, mimeType: productImages.mimeType })
      .from(productImages)
      .innerJoin(products, eq(products.id, productImages.productId))
      .where(and(eq(productImages.id, id), eq(products.active, true)))
      .limit(1);
    return image ?? null;
  }
}
