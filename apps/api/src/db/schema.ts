import {
  boolean,
  customType,
  index,
  integer,
  pgEnum,
  pgTable,
  serial,
  text,
  timestamp,
  uniqueIndex,
  uuid,
} from "drizzle-orm/pg-core";

// All money is stored as whole numbers in the smallest currency unit
// (e.g. 245000 = 2,450.00) to avoid rounding errors.

// PostgreSQL's binary column type. Drizzle has no built-in helper for it,
// so this tells Drizzle the column is "bytea" and holds a Node.js Buffer.
const bytea = customType<{ data: Buffer }>({
  dataType: () => "bytea",
});

export const userRole = pgEnum("user_role", ["admin", "customer"]);

export const users = pgTable("users", {
  id: serial("id").primaryKey(),
  email: text("email").notNull().unique(), // saved in lowercase by the API
  passwordHash: text("password_hash").notNull(), // never the password itself
  name: text("name").notNull(),
  role: userRole("role").notNull().default("customer"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export const products = pgTable("products", {
  id: serial("id").primaryKey(), // used in the URL: /products/1
  name: text("name").notNull(),
  description: text("description").notNull().default(""),
  price: integer("price").notNull(),
  salePrice: integer("sale_price"), // null = not on sale
  // Photos live in product_images, not here.
  active: boolean("active").notNull().default(true), // hide without deleting
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

// One row per size/colour combination, each with its own stock count.
export const productVariants = pgTable(
  "product_variants",
  {
    id: serial("id").primaryKey(),
    productId: integer("product_id")
      .notNull()
      .references(() => products.id, { onDelete: "cascade" }),
    size: text("size").notNull(), // "S", "M", "Free size"...
    color: text("color").notNull().default(""),
    stock: integer("stock").notNull().default(0),
  },
  (t) => [uniqueIndex("variant_unique").on(t.productId, t.size, t.color)],
);

// Product photos, stored as raw bytes in the database.
// The lowest sortOrder is the product's main photo.
export const productImages = pgTable(
  "product_images",
  {
    id: serial("id").primaryKey(),
    productId: integer("product_id")
      .notNull()
      .references(() => products.id, { onDelete: "cascade" }),
    data: bytea("data").notNull(),
    mimeType: text("mime_type").notNull(), // "image/jpeg", "image/png", "image/webp"
    sortOrder: integer("sort_order").notNull().default(0),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [index("product_images_product_idx").on(t.productId)],
);

export const orderStatus = pgEnum("order_status", [
  "pending", // placed, waiting for payment
  "paid",
  "packed",
  "shipped",
  "delivered",
  "cancelled",
]);

export const orders = pgTable("orders", {
  id: serial("id").primaryKey(),
  // Random id that is safe to show customers (e.g. in an order-status link).
  publicId: uuid("public_id").notNull().unique().defaultRandom(),
  status: orderStatus("status").notNull().default("pending"),

  customerName: text("customer_name").notNull(),
  email: text("email").notNull(),
  phone: text("phone").notNull(),
  addressLine1: text("address_line1").notNull(),
  addressLine2: text("address_line2").notNull().default(""),
  city: text("city").notNull(),
  state: text("state").notNull(),
  postalCode: text("postal_code").notNull(),
  country: text("country").notNull(),

  subtotal: integer("subtotal").notNull(),
  shipping: integer("shipping").notNull().default(0),
  total: integer("total").notNull(),

  paymentProvider: text("payment_provider"), // "stripe" | "razorpay", once chosen
  paymentRef: text("payment_ref"), // the provider's payment/session id

  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true })
    .notNull()
    .defaultNow()
    .$onUpdate(() => new Date()),
});

// Name, size and price are copied onto each line so old orders stay correct
// even after a product is edited or deleted.
export const orderItems = pgTable("order_items", {
  id: serial("id").primaryKey(),
  orderId: integer("order_id")
    .notNull()
    .references(() => orders.id, { onDelete: "cascade" }),
  variantId: integer("variant_id").references(() => productVariants.id, {
    onDelete: "set null",
  }),
  productName: text("product_name").notNull(),
  size: text("size").notNull(),
  color: text("color").notNull().default(""),
  unitPrice: integer("unit_price").notNull(),
  quantity: integer("quantity").notNull(),
});
