# Yummunity

**A recipe site that does the shopping.**

Yummunity is a full-stack recipe discovery and grocery planning platform that connects nearly 800 recipes with ingredient-level product options, serving-based quantities, and customizable shopping baskets.

Instead of simply browsing recipes, users can compare product options across price points, calculate costs per serving, account for ingredients already available at home, and combine multiple recipes into a single optimized grocery basket. The platform also recommends additional meals that reuse purchased ingredients to help reduce food waste.

## Features

### Recipe Discovery & Cooking
- **Recipe library:** Explore nearly 800 recipes with search, category, cuisine, cooking time, cost-per-serving, and difficulty filters.
- **Sorting and navigation:** Sort by newest, popularity, rating, preparation time, or lowest cost. Filters and pagination are reflected in shareable URLs.
- **Interactive recipe pages:** Adjust servings, follow step-by-step cooking instructions, track progress with a cooking checklist, and explore related recipes.
- **Quick search:** Search from anywhere using `Ctrl + K` or `/`, with keyboard navigation.
- **Saved recipes:** Bookmark recipes for later.

### Smart Grocery Planning
- **Shop this recipe:** Automatically generate a grocery list with ingredient quantities scaled to the selected servings.
- **Product comparisons:** Compare up to four product options per ingredient across Value, Everyday, Premium, and Specialist categories, including the cook's recommended choice.
- **Basket styles:** Switch between Thrifty, As Cooked, and Treat to update product selections across the basket, with the flexibility to customize individual items.
- **Cost transparency:** View ingredient prices, estimated cost per serving, package utilization, and leftover quantities.
- **Your kitchen:** Track ingredients already available at home, including common pantry staples, and exclude them from purchases across recipes.
- **Multi-recipe basket:** Combine shopping lists from multiple recipes, consolidate shared ingredients into common packages, and view savings and remaining quantities.
- **Ingredient reuse:** Discover additional recipes that use ingredients already in the basket, with estimated incremental costs.
- **Pantry browser:** Browse ingredients by aisle, compare available products, and add them directly to the basket.

### Community & Exploration
- **Cook profiles:** Explore recipe creators, their recipes, statistics, and most frequently featured cuisines.
- **Cuisine directory:** Browse cuisines through cover images and an alphabetical index.
- **Threaded comments:** Participate in recipe discussions with nested replies, server-side validation, and highlighted responses from recipe authors.

### Accessibility & Experience
- Responsive layouts supporting screens from 360px upward.
- Keyboard-accessible navigation and interactions.
- Reduced-motion preferences respected throughout the interface.
- Interactive transitions and animations using Motion.

## Tech Stack

| Layer | Technologies |
|---|---|
| Frontend | Next.js 16 (App Router), React 19, TypeScript |
| Styling & Animation | Tailwind CSS 4, Motion |
| Backend | NestJS 11, class-validator |
| ORM | Prisma 6 |
| Database | PostgreSQL 14+ |

## Run It Yourself

Yummunity can be downloaded and run locally using Node.js and PostgreSQL.

### 1. Prerequisites

Ensure you have the following installed:

- Node.js 20.9 or newer
- npm
- PostgreSQL 14 or newer
- Git

### 2. Clone the Repository

```bash
git clone https://github.com/ainun-11/Yummunity-blog.git
cd Yummunity-blog
```

Alternatively, select **Code → Download ZIP** on GitHub, extract the archive, and open the project folder in your terminal.

### 3. Configure the Environment

Copy the provided environment templates:

```bash
cp server/.env.example server/.env
cp client/.env.example client/.env.local
```

Configure `DATABASE_URL` in `server/.env` to point to your PostgreSQL database.

The default configuration expects a database named `yummunity`, which you can create using:

```sql
CREATE DATABASE yummunity;
```

### 4. Install and Set Up

From the project root, run:

```bash
npm run setup
```

This installs the required dependencies, applies Prisma database migrations, and seeds the database with recipes, ingredients, products, cooks, and comments.

### 5. Start the Application

```bash
npm run dev
```

Once running, access:

- **Website:** http://localhost:3000
- **API:** http://localhost:4000/api

### 6. Build for Production

To generate production builds:

```bash
npm run build
```

To start the production builds:

```bash
npm run start
```

For deployment, configure a hosted PostgreSQL database, set the backend's `DATABASE_URL`, `PORT`, and `CORS_ORIGIN`, and configure the frontend's `NEXT_PUBLIC_API_URL` to point to the deployed API.

The frontend and backend can be deployed separately to hosting services supporting Next.js and Node.js applications. Apply the Prisma migrations and seed the database before using the deployed application.

## Data & Credits

Recipe content, food photography, and ingredient images are sourced from [TheMealDB](https://www.themealdb.com), an open, community-driven recipe database.

Cook profiles, biographies, ratings, view counts, comments, brands, product listings, and prices are generated as demonstration data. They do not represent real individuals, brands, or live retail prices.

Cook avatars are generated using [DiceBear](https://www.dicebear.com), featuring the Notionists illustration style by Zoish (CC0 1.0).

**Yummunity is a demonstration platform.** Its checkout functionality does not process real purchases or payments.

## License

This project is licensed under the [MIT License](LICENSE).
