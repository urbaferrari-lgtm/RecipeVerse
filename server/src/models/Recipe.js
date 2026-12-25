import mongoose from 'mongoose';

const recipeIngredientSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    normalizedName: { type: String, required: true, lowercase: true, trim: true },
    quantity: { type: Number, required: true, default: 1 },
    unit: { type: String, default: '' },
    category: {
      type: String,
      enum: [
        'Produce',
        'Dairy & Paneer',
        'Spices & Masalas',
        'Grains & Lentils',
        'Proteins',
        'Pantry & Oils',
        'Herbs & Garnishes',
      ],
      default: 'Pantry & Oils',
    },
    optional: { type: Boolean, default: false },
    notes: { type: String, default: '' },
    substitutions: [
      {
        name: String,
        ratio: String,
        note: String,
      },
    ],
  },
  { _id: false }
);

const recipeStepSchema = new mongoose.Schema(
  {
    stepNumber: { type: Number, required: true },
    title: { type: String, required: true },
    instruction: { type: String, required: true },
    durationMinutes: { type: Number, default: 3 },
    tip: { type: String, default: '' },
    image: { type: String, default: '' },
  },
  { _id: false }
);

const recipeSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true },
    slug: { type: String, required: true, unique: true, lowercase: true, trim: true },
    subtitle: { type: String, default: '' },
    description: { type: String, required: true },
    image: { type: String, required: true },
    videoClip: {
      url: { type: String, default: '' },
      title: { type: String, default: '' },
      durationSeconds: { type: Number, default: 28 },
      thumbnail: { type: String, default: '' },
      highlights: { type: [String], default: [] },
    },
    dietType: {
      type: String,
      enum: ['Vegetarian', 'Non-Vegetarian', 'Vegan', 'Eggless'],
      required: true,
    },
    isVeg: { type: Boolean, required: true, default: true },
    cuisine: {
      type: String,
      enum: ['Indian', 'Italian', 'Chinese', 'Mexican', 'Japanese', 'Continental', 'Thai'],
      required: true,
    },
    regionalIndian: {
      type: String,
      default: '',
    },
    mealType: {
      type: [String],
      enum: ['Breakfast', 'Lunch', 'Dinner', 'Snacks', 'Desserts', 'Drinks'],
      default: ['Dinner'],
    },
    prepTime: { type: Number, required: true, min: 1 },
    cookTime: { type: Number, required: true, min: 0 },
    totalTime: { type: Number, required: true, min: 1 },
    difficulty: {
      type: String,
      enum: ['Easy', 'Medium', 'Hard'],
      default: 'Medium',
    },
    spiceLevel: {
      type: String,
      enum: ['Mild', 'Medium', 'Spicy'],
      default: 'Medium',
    },
    servings: { type: Number, default: 2, min: 1 },
    ingredients: { type: [recipeIngredientSchema], required: true },
    steps: { type: [recipeStepSchema], required: true },
    nutrition: {
      calories: { type: Number, default: 320 },
      protein: { type: Number, default: 12 },
      carbs: { type: Number, default: 36 },
      fats: { type: Number, default: 14 },
      fiber: { type: Number, default: 5 },
      isEstimate: { type: Boolean, default: true },
    },
    estimatedCostInr: { type: Number, default: 160 },
    costPerServingInr: { type: Number, default: 80 },
    isBudgetEstimate: { type: Boolean, default: true },
    tags: { type: [String], default: [] },
    moodTags: { type: [String], default: [] },
    leftoverFriendly: { type: Boolean, default: false },
    averageRating: { type: Number, default: 4.7, min: 0, max: 5 },
    reviewCount: { type: Number, default: 0 },
    popularityScore: { type: Number, default: 80 },
    author: {
      name: { type: String, default: 'Chef Aarav Mehta' },
      role: { type: String, default: 'RecipeVerse Test Kitchen' },
    },
  },
  { timestamps: true }
);

recipeSchema.index({
  title: 'text',
  description: 'text',
  cuisine: 'text',
  regionalIndian: 'text',
  tags: 'text',
  'ingredients.name': 'text',
});

export const Recipe = mongoose.model('Recipe', recipeSchema);
