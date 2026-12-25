import dotenv from 'dotenv';
import { connectDB, disconnectDB } from '../config/db.js';
import { User } from '../models/User.js';
import { Category } from '../models/Category.js';
import { Ingredient } from '../models/Ingredient.js';
import { Recipe } from '../models/Recipe.js';
import { Favorite } from '../models/Favorite.js';
import { RecipeCollection } from '../models/RecipeCollection.js';
import { Review } from '../models/Review.js';
import { ShoppingList } from '../models/ShoppingList.js';
import { categoriesSeed, ingredientsSeed, recipesSeed } from './recipesSeed.js';

dotenv.config();

export async function ensureSeeded() {
  const existingRecipes = await Recipe.countDocuments();
  if (existingRecipes > 0) {
    return { alreadySeeded: true, recipeCount: existingRecipes };
  }

  console.log('Seeding RecipeVerse AI database...');

  await Category.insertMany(categoriesSeed);
  await Ingredient.insertMany(ingredientsSeed);
  const createdRecipes = await Recipe.insertMany(recipesSeed);
  const bySlug = Object.fromEntries(createdRecipes.map((r) => [r.slug, r]));

  const demoPasswordHash = await User.hashPassword('Demo@1234');
  const demoUser = await User.create({
    name: 'Ananya Sharma',
    email: 'chef@recipeverse.ai',
    passwordHash: demoPasswordHash,
    bio: 'Home cook exploring vibrant regional Indian dishes, quick 15-min weeknight meals, and high-protein bowls.',
    dietaryPreferences: {
      diet: 'Vegetarian',
      spicePreference: 'Medium',
      allergies: [],
      favoriteCuisines: ['Indian', 'Italian', 'Thai'],
      weeklyBudgetInr: 2200,
    },
    recentlyViewed: [
      { recipe: bySlug['paneer-tikka-masala']._id },
      { recipe: bySlug['masala-dosa']._id },
      { recipe: bySlug['thai-green-curry']._id },
    ],
    cookingHistory: [
      { recipe: bySlug['paneer-bhurji']._id, durationMinutes: 16 },
      { recipe: bySlug['aloo-pyaz-jeera']._id, durationMinutes: 14 },
    ],
    mealPlan: [
      { day: 'Monday', mealType: 'Breakfast', recipe: bySlug['masala-dosa']._id, notes: 'Serve with fresh coconut chutney' },
      { day: 'Monday', mealType: 'Dinner', recipe: bySlug['kadai-paneer']._id, notes: 'Pair with whole wheat phulkas' },
      { day: 'Tuesday', mealType: 'Lunch', recipe: bySlug['avocado-chickpea-bowl']._id, notes: 'Prep chickpeas in morning' },
      { day: 'Wednesday', mealType: 'Dinner', recipe: bySlug['palak-paneer']._id, notes: 'Extra garlic tadka' },
    ],
  });

  // Favorites for demo user
  await Favorite.insertMany([
    { user: demoUser._id, recipe: bySlug['paneer-tikka-masala']._id },
    { user: demoUser._id, recipe: bySlug['kadai-paneer']._id },
    { user: demoUser._id, recipe: bySlug['masala-dosa']._id },
    { user: demoUser._id, recipe: bySlug['avocado-chickpea-bowl']._id },
  ]);

  // Default Cookbook Collections
  await RecipeCollection.insertMany([
    {
      user: demoUser._id,
      name: 'My Breakfast Ideas',
      description: 'Crisp dosas, protein-rich paneer bhurji, and morning chai pairings.',
      recipes: [bySlug['masala-dosa']._id, bySlug['paneer-bhurji']._id, bySlug['masala-chai-cookies']._id],
      isDefault: true,
    },
    {
      user: demoUser._id,
      name: 'Healthy Dinner',
      description: 'Balanced high-protein bowls, palak paneer, and lighter weeknight plates.',
      recipes: [bySlug['palak-paneer']._id, bySlug['avocado-chickpea-bowl']._id, bySlug['thai-green-curry']._id],
      isDefault: true,
    },
    {
      user: demoUser._id,
      name: 'Weekend Specials',
      description: 'Slow-cooked restaurant favorites and celebration platters.',
      recipes: [bySlug['paneer-tikka-masala']._id, bySlug['paneer-butter-masala']._id, bySlug['truffle-mushroom-risotto']._id],
      isDefault: true,
    },
    {
      user: demoUser._id,
      name: 'Indian Favorites',
      description: 'Signature regional Indian classics from North to South.',
      recipes: [bySlug['paneer-tikka-masala']._id, bySlug['kadai-paneer']._id, bySlug['masala-dosa']._id, bySlug['chole-masala']._id],
      isDefault: true,
    },
  ]);

  // Sample Shopping List for demo user
  await ShoppingList.create({
    user: demoUser._id,
    items: [
      {
        name: 'Fresh Malai Paneer',
        quantity: 500,
        unit: 'g',
        category: 'Dairy & Paneer',
        purchased: false,
        recipeId: bySlug['paneer-tikka-masala']._id,
        recipeTitle: bySlug['paneer-tikka-masala'].title,
      },
      {
        name: 'Ripe Tomatoes',
        quantity: 6,
        unit: 'pcs',
        category: 'Produce',
        purchased: false,
        recipeId: bySlug['paneer-tikka-masala']._id,
        recipeTitle: bySlug['paneer-tikka-masala'].title,
      },
      {
        name: 'Green Capsicum',
        quantity: 3,
        unit: 'pcs',
        category: 'Produce',
        purchased: true,
        recipeId: bySlug['kadai-paneer']._id,
        recipeTitle: bySlug['kadai-paneer'].title,
      },
      {
        name: 'Kasuri Methi',
        quantity: 1,
        unit: 'pack',
        category: 'Herbs & Garnishes',
        purchased: false,
      },
    ],
  });

  // Sample Reviews
  await Review.insertMany([
    {
      user: demoUser._id,
      recipe: bySlug['paneer-tikka-masala']._id,
      userName: 'Ananya Sharma',
      rating: 5,
      comment: 'Charring the paneer and capsicum separately before folding into the masala made all the difference—tastes better than our favorite restaurant!',
      helpfulCount: 18,
    },
    {
      user: demoUser._id,
      recipe: bySlug['kadai-paneer']._id,
      userName: 'Ananya Sharma',
      rating: 5,
      comment: 'Pounding whole coriander seeds fresh gives an unreal aroma. Ready in 30 minutes sharp.',
      helpfulCount: 12,
    },
    {
      user: demoUser._id,
      recipe: bySlug['masala-dosa']._id,
      userName: 'Ananya Sharma',
      rating: 5,
      comment: 'The water-splash tawa trick worked on the very first dosa—super lacy and crisp.',
      helpfulCount: 21,
    },
  ]);

  console.log(`Seeded ${createdRecipes.length} recipes, categories, ingredients, and demo account (chef@recipeverse.ai / Demo@1234).`);
  return { alreadySeeded: false, recipeCount: createdRecipes.length };
}

// Run directly via `npm run seed`
const isDirectRun = process.argv[1] && process.argv[1].endsWith('seedData.js');
if (isDirectRun) {
  connectDB()
    .then(async () => {
      await Recipe.deleteMany({});
      await Category.deleteMany({});
      await Ingredient.deleteMany({});
      await User.deleteMany({});
      await Favorite.deleteMany({});
      await RecipeCollection.deleteMany({});
      await Review.deleteMany({});
      await ShoppingList.deleteMany({});
      await ensureSeeded();
      await disconnectDB();
      process.exit(0);
    })
    .catch((err) => {
      console.error('Seed error:', err);
      process.exit(1);
    });
}
