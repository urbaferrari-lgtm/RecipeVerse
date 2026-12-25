import axios from 'axios';
import type {
  AIMessage,
  Category,
  IngredientCatalogItem,
  IngredientMatchResult,
  MealPlanSlot,
  Recipe,
  RecipeCollection,
  Review,
  ShoppingItem,
  User,
} from '@/types';

const TOKEN_KEY = 'recipeverse_token';

export const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || '/api',
  timeout: 20000,
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem(TOKEN_KEY);
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export function getStoredToken() {
  return localStorage.getItem(TOKEN_KEY);
}

export function setStoredToken(token: string | null) {
  if (token) localStorage.setItem(TOKEN_KEY, token);
  else localStorage.removeItem(TOKEN_KEY);
}

export const recipesApi = {
  getHomeFeed: async () => {
    const { data } = await api.get<{
      recipeOfTheDay: Recipe;
      trending: Recipe[];
      categories: Category[];
      quickEasy: Recipe[];
      indianSpecial: Recipe[];
      chefPicks: Recipe[];
      recentlyAdded: Recipe[];
      popularIngredients: IngredientCatalogItem[];
    }>('/recipes/home');
    return data;
  },
  list: async (params: Record<string, string | number | boolean | undefined>) => {
    const { data } = await api.get<{
      recipes: Recipe[];
      pagination: { page: number; limit: number; total: number; totalPages: number };
    }>('/recipes', { params });
    return data;
  },
  getBySlug: async (slug: string) => {
    const { data } = await api.get<{ recipe: Recipe; similar: Recipe[] }>(`/recipes/${slug}`);
    return data;
  },
  matchIngredients: async (payload: {
    ingredients: string[];
    mode: 'onlyMine' | 'includeMissing';
    diet?: string;
    maxTime?: number;
  }) => {
    const { data } = await api.post<{ matches: IngredientMatchResult[]; totalFound: number }>(
      '/recipes/match-ingredients',
      payload
    );
    return data;
  },
  surpriseMe: async (params?: { diet?: string; mood?: string; maxTime?: number }) => {
    const { data } = await api.get<{ recipe: Recipe }>('/recipes/surprise', { params });
    return data;
  },
  getIngredientCatalog: async () => {
    const { data } = await api.get<{
      ingredients: IngredientCatalogItem[];
      suggestions: string[];
    }>('/recipes/ingredients/catalog');
    return data;
  },
};

export const authApi = {
  register: async (payload: { name: string; email: string; password: string }) => {
    const { data } = await api.post<{ token: string; user: User }>('/auth/register', payload);
    return data;
  },
  login: async (payload: { email: string; password: string }) => {
    const { data } = await api.post<{ token: string; user: User }>('/auth/login', payload);
    return data;
  },
  forgotPassword: async (email: string) => {
    const { data } = await api.post<{ message: string; previewResetCode?: string }>(
      '/auth/forgot-password',
      { email }
    );
    return data;
  },
  resetPassword: async (payload: { email: string; resetCode: string; newPassword: string }) => {
    const { data } = await api.post<{ message: string; token: string; user: User }>(
      '/auth/reset-password',
      payload
    );
    return data;
  },
  getMe: async () => {
    const { data } = await api.get<{ user: User }>('/auth/me');
    return data;
  },
  updatePreferences: async (payload: Partial<User>) => {
    const { data } = await api.patch<{ user: User }>('/auth/preferences', payload);
    return data;
  },
  recordCooked: async (recipeId: string, durationMinutes: number) => {
    const { data } = await api.post<{ message: string }>('/auth/cooking-history', {
      recipeId,
      durationMinutes,
    });
    return data;
  },
};

export const cookbookApi = {
  getDashboard: async () => {
    const { data } = await api.get<{
      favorites: Recipe[];
      collections: RecipeCollection[];
      recentlyViewed: { recipe: Recipe; viewedAt: string }[];
      cookingHistory: { recipe: Recipe; cookedAt: string; durationMinutes: number }[];
      mealPlan: MealPlanSlot[];
    }>('/cookbook/dashboard');
    return data;
  },
  toggleFavorite: async (recipeId: string) => {
    const { data } = await api.post<{ isFavorited: boolean; message: string }>(
      `/cookbook/favorites/${recipeId}`
    );
    return data;
  },
  createCollection: async (payload: { name: string; description?: string }) => {
    const { data } = await api.post<{ collection: RecipeCollection }>(
      '/cookbook/collections',
      payload
    );
    return data;
  },
  toggleRecipeInCollection: async (collectionId: string, recipeId: string) => {
    const { data } = await api.post<{
      collection: RecipeCollection;
      added: boolean;
      message: string;
    }>(`/cookbook/collections/${collectionId}/recipes/${recipeId}`);
    return data;
  },
  deleteCollection: async (collectionId: string) => {
    const { data } = await api.delete<{ message: string }>(`/cookbook/collections/${collectionId}`);
    return data;
  },
  saveMealPlanSlot: async (payload: {
    day: string;
    mealType: 'Breakfast' | 'Lunch' | 'Dinner';
    recipeId: string;
    notes?: string;
  }) => {
    const { data } = await api.post<{ mealPlan: MealPlanSlot[]; message: string }>(
      '/cookbook/meal-plan',
      payload
    );
    return data;
  },
  removeMealPlanSlot: async (day: string, mealType: string) => {
    const { data } = await api.delete<{ mealPlan: MealPlanSlot[] }>(
      `/cookbook/meal-plan/${day}/${mealType}`
    );
    return data;
  },
};

export const shoppingApi = {
  getList: async () => {
    const { data } = await api.get<{ items: ShoppingItem[] }>('/shopping-list');
    return data;
  },
  addItems: async (
    items: Array<{
      name: string;
      quantity: number;
      unit: string;
      category?: string;
      recipeId?: string;
      recipeTitle?: string;
    }>
  ) => {
    const { data } = await api.post<{ items: ShoppingItem[]; message: string }>(
      '/shopping-list/items',
      { items }
    );
    return data;
  },
  updateItem: async (
    itemId: string,
    updates: Partial<Pick<ShoppingItem, 'purchased' | 'quantity' | 'unit' | 'name'>>
  ) => {
    const { data } = await api.patch<{ items: ShoppingItem[] }>(
      `/shopping-list/items/${itemId}`,
      updates
    );
    return data;
  },
  removeItem: async (itemId: string) => {
    const { data } = await api.delete<{ items: ShoppingItem[] }>(
      `/shopping-list/items/${itemId}`
    );
    return data;
  },
  clearCompleted: async () => {
    const { data } = await api.delete<{ items: ShoppingItem[]; message: string }>(
      '/shopping-list/completed'
    );
    return data;
  },
};

export const reviewsApi = {
  getForRecipe: async (recipeId: string) => {
    const { data } = await api.get<{ reviews: Review[] }>(`/reviews/${recipeId}`);
    return data;
  },
  create: async (recipeId: string, payload: { rating: number; comment: string }) => {
    const { data } = await api.post<{
      review: Review;
      averageRating: number;
      reviewCount: number;
    }>(`/reviews/${recipeId}`, payload);
    return data;
  },
};

export const aiChefApi = {
  chat: async (payload: { message: string; sessionId: string; recipeSlug?: string }) => {
    const { data } = await api.post<{
      conversationId: string;
      sessionId: string;
      provider: string;
      reply: AIMessage;
      messages: AIMessage[];
    }>('/ai-chef/chat', payload);
    return data;
  },
  getConversation: async (sessionId: string) => {
    const { data } = await api.get<{ messages: AIMessage[] }>(
      `/ai-chef/conversations/${sessionId}`
    );
    return data;
  },
  clearConversation: async (sessionId: string) => {
    const { data } = await api.delete<{ message: string }>(`/ai-chef/conversations/${sessionId}`);
    return data;
  },
};
