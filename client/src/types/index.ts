export type DietType = 'Vegetarian' | 'Non-Vegetarian' | 'Vegan' | 'Eggless';
export type Difficulty = 'Easy' | 'Medium' | 'Hard';
export type SpiceLevel = 'Mild' | 'Medium' | 'Spicy';

export interface Substitution {
  name: string;
  ratio: string;
  note: string;
  isVeganSwap?: boolean;
}

export interface RecipeIngredient {
  name: string;
  normalizedName: string;
  quantity: number;
  unit: string;
  category:
    | 'Produce'
    | 'Dairy & Paneer'
    | 'Spices & Masalas'
    | 'Grains & Lentils'
    | 'Proteins'
    | 'Pantry & Oils'
    | 'Herbs & Garnishes';
  optional?: boolean;
  notes?: string;
  substitutions?: Substitution[];
}

export interface RecipeStep {
  stepNumber: number;
  title: string;
  instruction: string;
  durationMinutes: number;
  tip?: string;
  image?: string;
}

export interface Recipe {
  _id: string;
  title: string;
  slug: string;
  subtitle: string;
  description: string;
  image: string;
  videoClip?: {
    url?: string;
    title: string;
    durationSeconds: number;
    thumbnail: string;
    highlights: string[];
  };
  dietType: DietType;
  isVeg: boolean;
  cuisine: string;
  regionalIndian?: string;
  mealType: string[];
  prepTime: number;
  cookTime: number;
  totalTime: number;
  difficulty: Difficulty;
  spiceLevel: SpiceLevel;
  servings: number;
  ingredients: RecipeIngredient[];
  steps: RecipeStep[];
  nutrition: {
    calories: number;
    protein: number;
    carbs: number;
    fats: number;
    fiber: number;
    isEstimate: boolean;
  };
  estimatedCostInr: number;
  costPerServingInr: number;
  isBudgetEstimate: boolean;
  tags: string[];
  moodTags: string[];
  leftoverFriendly: boolean;
  averageRating: number;
  reviewCount: number;
  popularityScore: number;
  author: {
    name: string;
    role: string;
  };
  isFavorited?: boolean;
  createdAt?: string;
}

export interface Category {
  _id: string;
  name: string;
  slug: string;
  description: string;
  image: string;
  accentColor: string;
  filterType: string;
  filterValue: string;
}

export interface IngredientCatalogItem {
  _id: string;
  name: string;
  normalizedName: string;
  category: string;
  defaultUnit: string;
  avgPriceInr: number;
  isVeg: boolean;
  substitutions: Substitution[];
}

export interface IngredientMatchResult {
  recipe: Recipe;
  matchPercentage: number;
  matchedCount: number;
  totalRequired: number;
  matchedIngredients: string[];
  missingIngredients: string[];
}

export interface DietaryPreferences {
  diet: 'All' | DietType;
  spicePreference: SpiceLevel;
  allergies: string[];
  favoriteCuisines: string[];
  weeklyBudgetInr: number;
}

export interface User {
  id: string;
  name: string;
  email: string;
  avatar?: string;
  bio?: string;
  dietaryPreferences: DietaryPreferences;
}

export interface Review {
  _id: string;
  user: string;
  recipe: string;
  userName: string;
  rating: number;
  comment: string;
  helpfulCount: number;
  createdAt: string;
}

export interface ShoppingItem {
  _id: string;
  name: string;
  quantity: number;
  unit: string;
  category: string;
  purchased: boolean;
  recipeId?: string | null;
  recipeTitle?: string;
}

export interface RecipeCollection {
  _id: string;
  name: string;
  description: string;
  recipes: Recipe[];
  isDefault: boolean;
}

export interface MealPlanSlot {
  _id?: string;
  day: 'Monday' | 'Tuesday' | 'Wednesday' | 'Thursday' | 'Friday' | 'Saturday' | 'Sunday';
  mealType: 'Breakfast' | 'Lunch' | 'Dinner';
  recipe: Recipe;
  notes?: string;
}

export interface SuggestedRecipePill {
  title: string;
  slug: string;
  cookTime: number;
  reason: string;
}

export interface AIMessage {
  role: 'user' | 'assistant';
  content: string;
  suggestedRecipes?: SuggestedRecipePill[];
  createdAt?: string;
}
