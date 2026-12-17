# Yummunity

A recipe site that does the shopping. Pick any of almost 800 recipes and every ingredient is already matched to real packs, in up to four brands and price points. Choose a brand line by line or flip the whole basket between thrifty and treat, skip what is already in your kitchen, and see what the dish costs a head before you buy anything. Add a second recipe and the packs are shared, with suggestions for meals that use up what is left over.

## Features

- **Shop this recipe**: every recipe lists the packs you need, scaled to your servings. Each line offers Value, Everyday, Premium and Specialist options from different brands, with the cook's own pick marked. You see how much of each pack the recipe uses and what is left over.
- **Basket styles**: Thrifty, As cooked and Treat re-pick every line in one tap. Change any line by hand and the basket becomes your own mix.
- **Your kitchen**: staples (salt, oil, flour...) start as already at home. Mark anything you have or need and it is remembered for every recipe you open.
- **One basket for many recipes**: packs are merged across recipes, so two recipes that each need a little butter share one block. The basket shows the saving, which recipes each item is for, how much is spare, and lets you swap brands everywhere at once.
- **Use what you are buying**: the basket suggests recipes that reuse the packs already in it, priced at only what they would add.
- **Recipe library**: search, category chips, cuisine, time, budget (cost a head) and difficulty filters, sorting (including cheapest) and pagination, all kept in the URL so every view is shareable.
- **Recipe pages**: servings shared between the shop and the at-the-stove checklist, step-by-step method with progress, related recipes.
- **Threaded comments**: validated on the server, with replies from recipe authors highlighted.
- **Cooks**: profiles with stats, top cuisines and their recipes.
- **Cuisine index**: every cuisine with a cover photo and an A to Z directory.
- **Pantry**: browse every ingredient by aisle or search, compare its brands and add any of them straight to the basket.
- **Saved recipes**: bookmark anything and find it again under Saved.
- **Quick search**: press `Ctrl K` (or `/`) anywhere for instant results with keyboard navigation.
- Responsive from 360px up, keyboard accessible, and respects reduced-motion settings.

## Tech stack

| Part   | Stack                                                                 |
| ------ | --------------------------------------------------------------------- |
| Web    | Next.js 16 (App Router), React 19, TypeScript, Tailwind CSS 4, Motion |
| API    | NestJS 11, Prisma 6, class-validator                                  |
| Data   | PostgreSQL 14+                                                         |

## Getting started

### Prerequisites

- Node.js 20.9 or newer
- PostgreSQL running locally (or any connection string you can reach)

### 1. Configure environment

```bash
cp server/.env.example server/.env
cp client/.env.example client/.env.local
```

Edit `server/.env` so `DATABASE_URL` points at your database. The default expects user `postgres`, password `postgres` and a database called `yummunity`:

```sql
CREATE DATABASE yummunity;
```

### 2. Install, migrate and seed

```bash
npm run setup
```

This installs dependencies for the root, `server` and `client`, applies the Prisma migrations and seeds the database with recipes, cooks, comments, ingredients and products.

### 3. Run

```bash
npm run dev
```

- Website: http://localhost:3000
- API: http://localhost:4000/api

## Scripts

Run these from the repository root.

| Command            | What it does                                          |
| ------------------ | ----------------------------------------------------- |
| `npm run setup`    | Install everything, migrate and seed the database     |
| `npm run dev`      | Start the API and the website together in watch mode  |
| `npm run build`    | Production build of both apps                         |
| `npm run start`    | Serve the production builds                           |
| `npm run db:setup` | Apply migrations and seed                             |
| `npm run db:reset` | Drop all data, re-run migrations and seed again       |
| `npm run lint`     | Lint and type-check both apps                         |

## Environment variables

**server/.env**

| Variable       | Default                                                               | Purpose                         |
| -------------- | --------------------------------------------------------------------- | ------------------------------- |
| `DATABASE_URL` | `postgresql://postgres:postgres@localhost:5432/yummunity?schema=public` | PostgreSQL connection string    |
| `PORT`         | `4000`                                                                | API port                        |
| `CORS_ORIGIN`  | `http://localhost:3000`                                               | Allowed origins, comma separated |

**client/.env.local**

| Variable              | Default                     | Purpose          |
| --------------------- | --------------------------- | ---------------- |
| `NEXT_PUBLIC_API_URL` | `http://localhost:4000/api` | Base URL of the API |

## Project structure

```
client/                Next.js website
  src/app/             Routes: home, recipes, cuisines, cooks, pantry, basket, saved, about
  src/components/      UI building blocks (site chrome, recipe, shop, author)
  src/lib/             API client, types, pricing, basket and kitchen stores
server/                NestJS API
  src/                 Modules: recipes, categories, authors, comments, shop
  prisma/schema.prisma Database schema
  prisma/migrations/   SQL migrations
  prisma/seed.ts       Seed script
  prisma/catalog.ts    Measure parsing and product range generation
  prisma/data/         Recipe, category and ingredient source data
```

## API

All routes are prefixed with `/api`.

| Method | Route                       | Description                                                                 |
| ------ | --------------------------- | --------------------------------------------------------------------------- |
| GET    | `/recipes`                  | List recipes. Query: `q`, `category`, `cuisine`, `author`, `difficulty`, `maxMinutes`, `maxCost` (a head), `sort` (`latest`, `popular`, `top`, `quickest`, `cheapest`), `page`, `limit` |
| GET    | `/recipes/featured`         | Editor's picks                                                              |
| GET    | `/recipes/trending`         | Most viewed recipes                                                         |
| GET    | `/recipes/:slug`            | Full recipe with author, category and ingredient lines with their products  |
| GET    | `/recipes/:slug/related`    | Similar recipes                                                             |
| POST   | `/recipes/:slug/views`      | Record a view                                                               |
| GET    | `/categories`               | Categories with recipe counts                                               |
| GET    | `/cuisines`                 | Cuisines with counts and a cover image                                      |
| GET    | `/authors`                  | Cooks, paginated                                                            |
| GET    | `/authors/:slug`            | Cook profile with stats                                                     |
| GET    | `/comments?recipeId=`       | Threaded comments for a recipe                                              |
| POST   | `/comments`                 | Add a comment or reply                                                      |
| GET    | `/aisles`                   | Shop aisles with ingredient counts                                          |
| GET    | `/ingredients`              | Ingredients with product counts and lowest price. Query: `aisle`, `q`, `page`, `limit` |
| GET    | `/ingredients/:slug`        | An ingredient with all its products and recipes that use it                 |
| GET    | `/pairings`                 | Recipes sharing the most ingredients with a basket. Query: `ingredients` (ids), `exclude` (slugs) |
| GET    | `/stats`                    | Site totals                                                                 |

## Data and credits

Recipes, food photography and ingredient images come from [TheMealDB](https://www.themealdb.com), an open, crowd-sourced recipe database.

Everything else is demo data made up by the seed script: the cooks, their bios, ratings, view counts, comments, brands, products and prices. No real people or real brands appear on the site. Cook avatars are illustrations drawn with [DiceBear](https://www.dicebear.com) using the Notionists style by Zoish (CC0 1.0). Checkout is a demo and does not take payment.

## License

[MIT](LICENSE)
