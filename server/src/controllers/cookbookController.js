import { z } from 'zod';
import { Favorite } from '../models/Favorite.js';
import { RecipeCollection } from '../models/RecipeCollection.js';
import { Recipe } from '../models/Recipe.js';
import { AppError } from '../middleware/errorHandler.js';

export async function getDashboard(req, res, next) {
  try {
    const [favorites, collections, populatedUser] = await Promise.all([
      Favorite.find({ user: req.user._id }).populate('recipe').sort({ createdAt: -1 }).lean(),
      RecipeCollection.find({ user: req.user._id }).populate('recipes').sort({ createdAt: 1 }).lean(),
      req.user.populate([
        { path: 'recentlyViewed.recipe' },
        { path: 'cookingHistory.recipe' },
        { path: 'mealPlan.recipe' },
      ]),
    ]);

    res.json({
      favorites: favorites.filter((f) => f.recipe).map((f) => ({ ...f.recipe, isFavorited: true })),
      collections,
      recentlyViewed: populatedUser.recentlyViewed
        .filter((v) => v.recipe)
        .map((v) => ({ recipe: v.recipe, viewedAt: v.viewedAt })),
      cookingHistory: populatedUser.cookingHistory
        .filter((c) => c.recipe)
        .map((c) => ({ recipe: c.recipe, cookedAt: c.cookedAt, durationMinutes: c.durationMinutes })),
      mealPlan: populatedUser.mealPlan.filter((m) => m.recipe),
      dietaryPreferences: populatedUser.dietaryPreferences,
    });
  } catch (err) {
    next(err);
  }
}

export async function toggleFavorite(req, res, next) {
  try {
    const { recipeId } = req.params;
    const recipe = await Recipe.findById(recipeId);
    if (!recipe) throw new AppError('Recipe not found.', 404);

    const existing = await Favorite.findOne({ user: req.user._id, recipe: recipeId });
    if (existing) {
      await existing.deleteOne();
      return res.json({ isFavorited: false, message: 'Removed from Favorites' });
    }

    await Favorite.create({ user: req.user._id, recipe: recipeId });
    res.json({ isFavorited: true, message: 'Saved to Favorites' });
  } catch (err) {
    next(err);
  }
}

export async function createCollection(req, res, next) {
  try {
    const { name, description } = z
      .object({
        name: z.string().trim().min(2).max(80),
        description: z.string().max(240).optional(),
      })
      .parse(req.body);

    const collection = await RecipeCollection.create({
      user: req.user._id,
      name,
      description: description || '',
      recipes: [],
      isDefault: false,
    });

    res.status(201).json({ collection });
  } catch (err) {
    next(err);
  }
}

export async function toggleRecipeInCollection(req, res, next) {
  try {
    const { collectionId, recipeId } = req.params;
    const collection = await RecipeCollection.findOne({ _id: collectionId, user: req.user._id });
    if (!collection) throw new AppError('Collection not found.', 404);

    const idx = collection.recipes.findIndex((r) => String(r) === recipeId);
    let added = false;
    if (idx > -1) {
      collection.recipes.splice(idx, 1);
    } else {
      collection.recipes.push(recipeId);
      added = true;
    }

    await collection.save();
    await collection.populate('recipes');

    res.json({
      collection,
      added,
      message: added ? `Added to "${collection.name}"` : `Removed from "${collection.name}"`,
    });
  } catch (err) {
    next(err);
  }
}

export async function deleteCollection(req, res, next) {
  try {
    const collection = await RecipeCollection.findOneAndDelete({
      _id: req.params.collectionId,
      user: req.user._id,
    });
    if (!collection) throw new AppError('Collection not found.', 404);
    res.json({ message: 'Collection deleted.' });
  } catch (err) {
    next(err);
  }
}

export async function saveMealPlanSlot(req, res, next) {
  try {
    const { day, mealType, recipeId, notes } = z
      .object({
        day: z.enum(['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday']),
        mealType: z.enum(['Breakfast', 'Lunch', 'Dinner']),
        recipeId: z.string(),
        notes: z.string().max(120).optional(),
      })
      .parse(req.body);

    req.user.mealPlan = req.user.mealPlan.filter(
      (slot) => !(slot.day === day && slot.mealType === mealType)
    );
    req.user.mealPlan.push({ day, mealType, recipe: recipeId, notes: notes || '' });
    await req.user.save();
    await req.user.populate('mealPlan.recipe');

    res.json({
      mealPlan: req.user.mealPlan.filter((m) => m.recipe),
      message: `Planned ${mealType} for ${day}`,
    });
  } catch (err) {
    next(err);
  }
}

export async function removeMealPlanSlot(req, res, next) {
  try {
    const { day, mealType } = req.params;
    req.user.mealPlan = req.user.mealPlan.filter(
      (slot) => !(slot.day === day && slot.mealType === mealType)
    );
    await req.user.save();
    await req.user.populate('mealPlan.recipe');
    res.json({ mealPlan: req.user.mealPlan.filter((m) => m.recipe) });
  } catch (err) {
    next(err);
  }
}
