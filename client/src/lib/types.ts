export type Difficulty = 'EASY' | 'MEDIUM' | 'HARD';

export interface Paginated<T> {
  items: T[];
  total: number;
  page: number;
  pageCount: number;
}

export interface CategoryRef {
  name: string;
  slug: string;
}

export interface AuthorRef {
  name: string;
  slug: string;
}

export interface RecipeCard {
  id: number;
  title: string;
  slug: string;
  excerpt: string;
  image: string;
  cuisine: string;
  totalMinutes: number;
  difficulty: Difficulty;
  rating: number;
  ratingCount: number;
  views: number;
  servings: number;
  basketPrice: number;
  costPerServing: number;
  publishedAt: string;
  category: CategoryRef;
  author: AuthorRef;
}

export type Tier = 'BUDGET' | 'STANDARD' | 'PREMIUM' | 'SPECIALIST';
export type Unit = 'G' | 'ML' | 'EACH';

export interface Product {
  id: number;
  slug: string;
  name: string;
  brand: string;
  tier: Tier;
  packSize: number;
  price: number;
  compareAt: number | null;
  description: string;
  badges: string[];
  rating: number;
  reviewCount: number;
  ingredientId: number;
}

export interface IngredientInfo {
  id: number;
  name: string;
  slug: string;
  image: string;
  aisle: string;
  unit: Unit;
  staple: boolean;
  purchasable: boolean;
}

export interface RecipeLine {
  id: number;
  label: string;
  measure: string;
  amount: number | null;
  cookProductId: number | null;
  ingredient: IngredientInfo & { products: Product[] };
}

export interface Aisle {
  name: string;
  ingredientCount: number;
  image: string | null;
}

export interface CatalogueIngredient extends IngredientInfo {
  description: string | null;
  productCount: number;
  fromPrice: number | null;
  recipeCount: number;
}

export interface IngredientDetail extends IngredientInfo {
  description: string | null;
  products: Product[];
  recipeCount: number;
  recipes: { slug: string; title: string; image: string; totalMinutes: number; costPerServing: number }[];
}

export interface Pairing {
  id: number;
  slug: string;
  title: string;
  image: string;
  servings: number;
  totalMinutes: number;
  costPerServing: number;
  lines: { amount: number | null; ingredient: IngredientInfo; product: Product }[];
}

export interface Author extends AuthorRef {
  id: number;
  role: string;
  location: string;
  bio: string;
  joinedAt: string;
}

export interface RecipeDetail extends Omit<RecipeCard, 'category' | 'author'> {
  prepMinutes: number;
  cookMinutes: number;
  ingredients: RecipeLine[];
  steps: string[];
  tags: string[];
  video: string | null;
  featured: boolean;
  category: Category;
  author: Author & { _count: { recipes: number } };
  _count: { comments: number };
}

export interface Category extends CategoryRef {
  id: number;
  image: string;
  description: string;
  recipeCount?: number;
}

export interface Cuisine {
  name: string;
  recipeCount: number;
  image: string | null;
}

export interface AuthorSummary extends Author {
  recipeCount: number;
  topRecipes: { slug: string; title: string; image: string }[];
}

export interface AuthorProfile extends Author {
  recipeCount: number;
  totalViews: number;
  averageRating: number;
  topCuisines: string[];
}

export interface Comment {
  id: number;
  name: string;
  content: string;
  createdAt: string;
  parentId: number | null;
  replies: Comment[];
}

export interface Stats {
  recipes: number;
  authors: number;
  comments: number;
  cuisines: number;
  ingredients: number;
  products: number;
  brands: number;
}
