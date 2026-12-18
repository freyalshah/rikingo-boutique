import { Injectable } from '@nestjs/common';
import { InjectDrizzle } from '@nestjs/drizzle';
import { and, asc, desc, eq } from 'drizzle-orm';
import type { NodePgDatabase } from 'drizzle-orm/node-postgres';
import { products, productVariants } from '../db/schema.js';

export type Product = typeof products.$inferSelect;
export type ProductVariant = typeof productVariants.$inferSelect;
export type ProductWithVariants = Product & { variants: ProductVariant[] };

// All product queries live here; controllers never touch the database.
@Injectable()
export class ProductsService {
  constructor(@InjectDrizzle() private readonly db: NodePgDatabase) {}

  /** Products shown in the store, newest first. Hidden ones are left out. */
  findAllActive(): Promise<Product[]> {
    return this.db
      .select()
      .from(products)
      .where(eq(products.active, true))
      .orderBy(desc(products.createdAt));
  }

  /** One visible product with its sizes/colours, or null if there is none. */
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

    return { ...product, variants };
  }
}
