import type {
  Aisle,
  AuthorProfile,
  CatalogueIngredient,
  IngredientDetail,
  Pairing,
  AuthorSummary,
  Category,
  Comment,
  Cuisine,
  Paginated,
  RecipeCard,
  RecipeDetail,
  Stats,
} from './types';

export const API_URL = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:4000/api';

type Query = Record<string, string | number | undefined | null>;

export function toSearch(params: Query) {
  const search = new URLSearchParams();
  Object.entries(params).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== '') search.set(key, String(value));
  });
  const s = search.toString();
  return s ? `?${s}` : '';
}

async function get<T>(path: string, revalidate = 60): Promise<T> {
  const res = await fetch(`${API_URL}${path}`, { next: { revalidate } });
  if (!res.ok) throw new Error(`Request to ${path} failed with ${res.status}`);
  return res.json() as Promise<T>;
}

async function getOrNull<T>(path: string, revalidate = 60): Promise<T | null> {
  const res = await fetch(`${API_URL}${path}`, { next: { revalidate } });
  if (res.status === 404) return null;
  if (!res.ok) throw new Error(`Request to ${path} failed with ${res.status}`);
  return res.json() as Promise<T>;
}

export interface RecipeQuery extends Query {
  page?: number;
  limit?: number;
  q?: string;
  category?: string;
  cuisine?: string;
  author?: string;
  difficulty?: string;
  maxMinutes?: number;
  maxCost?: number;
  sort?: string;
}

export const api = {
  recipes: (query: RecipeQuery = {}) => get<Paginated<RecipeCard>>(`/recipes${toSearch(query)}`),
  featured: () => get<RecipeCard[]>('/recipes/featured', 300),
  trending: () => get<RecipeCard[]>('/recipes/trending', 300),
  recipe: (slug: string) => getOrNull<RecipeDetail>(`/recipes/${encodeURIComponent(slug)}`),
  related: (slug: string) => get<RecipeCard[]>(`/recipes/${encodeURIComponent(slug)}/related`, 300),
  categories: () => get<Category[]>('/categories', 3600),
  cuisines: () => get<Cuisine[]>('/cuisines', 3600),
  authors: (query: { page?: number; limit?: number } = {}) =>
    get<Paginated<AuthorSummary>>(`/authors${toSearch(query)}`, 300),
  author: (slug: string) => getOrNull<AuthorProfile>(`/authors/${encodeURIComponent(slug)}`, 300),
  comments: (recipeId: number) => get<Comment[]>(`/comments?recipeId=${recipeId}`, 0),
  aisles: () => get<Aisle[]>('/aisles', 3600),
  ingredients: (query: { aisle?: string; q?: string; page?: number; limit?: number } = {}) =>
    get<Paginated<CatalogueIngredient>>(`/ingredients${toSearch(query)}`, 600),
  ingredient: (slug: string) => getOrNull<IngredientDetail>(`/ingredients/${encodeURIComponent(slug)}`, 600),
  stats: () => get<Stats>('/stats', 300),
};

export const clientApi = {
  async searchRecipes(q: string, signal?: AbortSignal) {
    const res = await fetch(`${API_URL}/recipes${toSearch({ q, limit: 6, sort: 'popular' })}`, { signal });
    if (!res.ok) throw new Error('Search failed');
    return (await res.json()) as Paginated<RecipeCard>;
  },
  async comments(recipeId: number) {
    const res = await fetch(`${API_URL}/comments?recipeId=${recipeId}`, { cache: 'no-store' });
    if (!res.ok) throw new Error('Could not load comments');
    return (await res.json()) as Comment[];
  },
  async postComment(body: { recipeId: number; parentId?: number; name: string; email: string; content: string }) {
    const res = await fetch(`${API_URL}/comments`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    });
    const data = await res.json();
    if (!res.ok) {
      const message = Array.isArray(data.message) ? data.message[0] : data.message;
      throw new Error(message ?? 'Could not post your comment');
    }
    return data as Comment;
  },
  async ingredient(slug: string, signal?: AbortSignal) {
    const res = await fetch(`${API_URL}/ingredients/${encodeURIComponent(slug)}`, { signal });
    if (!res.ok) throw new Error('Could not load that ingredient');
    return (await res.json()) as IngredientDetail;
  },
  async pairings(ingredientIds: number[], exclude: string[], signal?: AbortSignal) {
    const res = await fetch(
      `${API_URL}/pairings${toSearch({ ingredients: ingredientIds.join(','), exclude: exclude.join(',') })}`,
      { signal },
    );
    if (!res.ok) throw new Error('Could not load suggestions');
    return (await res.json()) as Pairing[];
  },
  recordView(slug: string) {
    return fetch(`${API_URL}/recipes/${encodeURIComponent(slug)}/views`, { method: 'POST', keepalive: true });
  },
};
