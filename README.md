# Rikingo Boutique

A full-stack online store built for a real, family-run fashion boutique, so customers can browse the collection and order directly from the website.

> **Status: in active development.** The storefront, brand and data model are done; cart, checkout, payments and the owner's admin panel are being built next.

<p align="center">
  <img src="docs/screenshots/home-desktop.png" alt="Rikingo Boutique homepage on desktop" width="72%">
  &nbsp;
  <img src="docs/screenshots/home-mobile.png" alt="Rikingo Boutique homepage on a phone" width="22%">
</p>
<p align="center"><sub>Homepage on desktop and phone. Product photos are placeholders until the catalogue is loaded.</sub></p>

## Why I built it

My mom runs a boutique, and I wanted her customers to be able to order directly from a website. Instead of using a store builder, I built a custom store around how the shop works: products in several sizes and colours, an owner who manages everything from her phone, and orders that move clearly from paid to delivered.

## Features

| | Feature | Status |
|---|---|---|
| **Customers** | Browse the collection, with sale prices and badges | Done |
| | Responsive layout designed for phones first | Done |
| | Product pages with size and colour options | In progress |
| | Cart and online checkout with payment | Planned |
| | Order confirmation email and a private order-tracking link | Planned |
| **Owner** | Mobile-friendly admin panel to add and edit products and photos | Planned |
| | Stock tracked per size and colour | Data model done |
| | Order workflow: pending → paid → packed → shipped → delivered | Data model done |

## Architecture

A monorepo with two apps: a Next.js storefront and a NestJS API that owns the database.

```
Browser ──► apps/web  (Next.js)  ──HTTP/JSON──►  apps/api  (NestJS)  ──Drizzle──►  PostgreSQL
            storefront pages                     REST endpoints, validation,
            and, later, the admin panel          business rules, data access
```

```
apps/
  web/   Next.js storefront: pages, layout, theme, logo
  api/   NestJS REST API: modules for each feature, Drizzle schema and SQL migrations
```

Keeping the backend as its own service means the same API can later serve other clients, such as a mobile app or a point-of-sale screen in the shop, without touching the website.

## Tech stack

| Layer | Technology | Why |
|---|---|---|
| Storefront | **Next.js** (App Router), **React** | Server-rendered pages that load fast and are readable by search engines |
| API | **NestJS** | Structured backend with modules, controllers, services and dependency injection |
| Language | **TypeScript** | One language across both apps and the database layer |
| Database | **PostgreSQL** | Relational data fits products, variants and orders, with transactions for stock |
| ORM | **Drizzle ORM** | Type-safe SQL and versioned migrations, in pure TypeScript |
| Validation | **Zod** | One schema checks request input and the API's configuration at startup |
| Styling | **Tailwind CSS v4** | Brand colours and fonts defined once as design tokens |
| Monorepo | **npm workspaces** | Both apps in one repository with a single install and lockfile |

## API

| Endpoint | Returns |
|---|---|
| `GET /health` | `{ "status": "ok" }` when the API is up |
| `GET /products` | Products shown in the store, newest first |
| `GET /products/:id` | One product with its sizes and colours, or `404` |

## Engineering highlights

- **Money as integers.** Prices are stored in the smallest currency unit, so totals never pick up floating-point rounding errors.
- **Orders keep their history.** Each order line copies the product name, size and price at purchase time, so past orders stay accurate after a product is edited or removed.
- **Stock per variant.** Every size and colour combination has its own stock count, with a uniqueness rule that prevents duplicate variants.
- **Customer-safe order IDs.** Orders have a random public ID for tracking links, so customers can't guess other people's order numbers.
- **Database behind the API.** Only the NestJS API holds database credentials; the website reaches data through HTTP endpoints, never directly.
- **Validated at the edge.** Request parameters are checked with Zod before any query runs, so malformed input gets a clear `400` and never reaches the database.
- **Fail-fast configuration.** The API validates its environment at startup and refuses to boot with a missing or malformed setting, instead of failing on the first request.
- **Locked-down CORS.** The API answers browser requests only from the storefront's own origin.
- **Clean shutdown.** The database connection pool is closed when the API stops, so restarts and deploys don't leak connections.
- **Fits locked-down machines.** The storefront builds with Webpack and Tailwind via PostCSS, so it works where Windows Application Control blocks Next.js's native compiler.

## Data model

```
products ──< product_variants ──< order_items >── orders
 (a dress)    (size M, in rose)    (2 × size M)    (one customer order)
```

## Design

A plum and blush palette with gold accents, set in Marcellus for headings and Jost for body text. The logo is an "R" monogram stitched from a sewing needle and gold thread, and it doubles as the favicon.

## Roadmap

- [x] Brand theme, logo and responsive storefront layout
- [x] Database schema and first migration
- [x] NestJS API with health check and product endpoints
- [ ] Storefront reading the product catalogue from the API
- [ ] Product pages and cart
- [ ] Checkout with online payment and order emails
- [ ] Owner admin panel with sign-in
- [ ] Launch for the boutique's customers
