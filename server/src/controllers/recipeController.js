import { Recipe } from '../models/Recipe.js';
import { Category } from '../models/Category.js';
import { Ingredient } from '../models/Ingredient.js';
import { Favorite } from '../models/Favorite.js';
import { AppError } from '../middleware/errorHandler.js';

function normalizeIngredientTerm(term) {
  return term
    .toLowerCase()
    .replace(/\(.*?\)/g, '')
    .replace(/s\b/, '')
    .trim();
}

export async function getHomeFeed(req, res, next) {
  try {
    const [allRecipes, categories] = await Promise.all([
      Recipe.find({}).lean(),
      Category.find({}).lean(),
    ]);

    let favoriteIds = new Set();
    if (req.user) {
      const favs = await Favorite.find({ user: req.user._id }).select('recipe').lean();
      favoriteIds = new Set(favs.map((f) => String(f.recipe)));
    }

    const annotate = (list) =>
      list.map((r) => ({
        ...r,
        isFavorited: favoriteIds.has(String(r._id)),
      }));

    const trending = annotate(
      [...allRecipes].sort((a, b) => b.popularityScore - a.popularityScore).slice(0, 6)
    );
    const quickEasy = annotate(
      allRecipes.filter((r) => r.totalTime <= 20).slice(0, 6)
    );
    const indianSpecial = annotate(
      allRecipes.filter((r) => r.cuisine === 'Indian').slice(0, 6)
    );
    const chefPicks = annotate(
      allRecipes.filter((r) => r.tags.includes('chef-pick')).slice(0, 4)
    );
    const recentlyAdded = annotate(
      [...allRecipes].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt)).slice(0, 6)
    );
    const recipeOfTheDay =
      annotate(allRecipes.filter((r) => r.tags.includes('recipe-of-the-day')))[0] || trending[0];

    const popularIngredients = await Ingredient.find({}).limit(14).lean();

    res.json({
      recipeOfTheDay,
      trending,
      categories,
      quickEasy,
      indianSpecial,
      chefPicks,
      recentlyAdded,
      popularIngredients,
    });
  } catch (err) {
    next(err);
  }
}

export async function getRecipes(req, res, next) {
  try {
    const {
      q,
      diet,
      cuisine,
      regionalIndian,
      mealType,
      timeRange,
      difficulty,
      maxCalories,
      minProtein,
      maxBudget,
      minRating,
      spiceLevel,
      tag,
      mood,
      leftover,
      sort = 'popular',
      page = 1,
      limit = 12,
    } = req.query;

    const filter = {};

    if (q && String(q).trim()) {
      const regex = new RegExp(String(q).trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
      filter.$or = [
        { title: regex },
        { subtitle: regex },
        { description: regex },
        { cuisine: regex },
        { regionalIndian: regex },
        { tags: regex },
        { 'ingredients.name': regex },
      ];
    }

    if (diet && diet !== 'All') {
      if (diet === 'Vegetarian') {
        filter.dietType = { $in: ['Vegetarian', 'Vegan', 'Eggless'] };
      } else {
        filter.dietType = diet;
      }
    }

    if (cuisine && cuisine !== 'All') filter.cuisine = cuisine;
    if (regionalIndian && regionalIndian !== 'All') filter.regionalIndian = regionalIndian;
    if (mealType && mealType !== 'All') filter.mealType = mealType;
    if (difficulty && difficulty !== 'All') filter.difficulty = difficulty;
    if (spiceLevel && spiceLevel !== 'All') filter.spiceLevel = spiceLevel;
    if (tag) filter.tags = tag;
    if (mood && mood !== 'All') filter.moodTags = mood;
    if (leftover === 'true') filter.leftoverFriendly = true;

    if (timeRange) {
      if (timeRange === 'under15') filter.totalTime = { $lte: 15 };
      else if (timeRange === '15-30') filter.totalTime = { $gt: 15, $lte: 30 };
      else if (timeRange === '30-60') filter.totalTime = { $gt: 30, $lte: 60 };
      else if (timeRange === 'over60') filter.totalTime = { $gt: 60 };
    }

    if (maxCalories) filter['nutrition.calories'] = { $lte: Number(maxCalories) };
    if (minProtein) filter['nutrition.protein'] = { $gte: Number(minProtein) };
    if (maxBudget) filter.costPerServingInr = { $lte: Number(maxBudget) };
    if (minRating) filter.averageRating = { $gte: Number(minRating) };

    const sortMap = {
      popular: { popularityScore: -1, averageRating: -1 },
      rating: { averageRating: -1, reviewCount: -1 },
      recent: { createdAt: -1 },
      quickest: { totalTime: 1 },
    };

    const pageNum = Math.max(1, Number(page) || 1);
    const limitNum = Math.min(48, Math.max(1, Number(limit) || 12));
    const skip = (pageNum - 1) * limitNum;

    const [items, total] = await Promise.all([
      Recipe.find(filter)
        .sort(sortMap[sort] || sortMap.popular)
        .skip(skip)
        .limit(limitNum)
        .lean(),
      Recipe.countDocuments(filter),
    ]);

    let favoriteIds = new Set();
    if (req.user) {
      const favs = await Favorite.find({ user: req.user._id }).select('recipe').lean();
      favoriteIds = new Set(favs.map((f) => String(f.recipe)));
    }

    res.json({
      recipes: items.map((r) => ({ ...r, isFavorited: favoriteIds.has(String(r._id)) })),
      pagination: {
        page: pageNum,
        limit: limitNum,
        total,
        totalPages: Math.ceil(total / limitNum),
      },
    });
  } catch (err) {
    next(err);
  }
}

export async function getRecipeBySlug(req, res, next) {
  try {
    const { slug } = req.params;
    const recipe = await Recipe.findOne({ slug }).lean();
    if (!recipe) {
      throw new AppError('Recipe not found.', 404);
    }

    let isFavorited = false;
    if (req.user) {
      const fav = await Favorite.findOne({ user: req.user._id, recipe: recipe._id });
      isFavorited = Boolean(fav);

      // Record recently viewed
      req.user.recentlyViewed = [
        { recipe: recipe._id, viewedAt: new Date() },
        ...req.user.recentlyViewed.filter((v) => String(v.recipe) !== String(recipe._id)),
      ].slice(0, 12);
      await req.user.save();
    }

    const similar = await Recipe.find({
      _id: { $ne: recipe._id },
      $or: [{ cuisine: recipe.cuisine }, { tags: { $in: recipe.tags } }],
    })
      .sort({ popularityScore: -1 })
      .limit(4)
      .lean();

    res.json({
      recipe: { ...recipe, isFavorited },
      similar,
    });
  } catch (err) {
    next(err);
  }
}

export async function matchIngredients(req, res, next) {
  try {
    const {
      ingredients = [],
      mode = 'includeMissing', // 'onlyMine' | 'includeMissing'
      diet = 'All',
      maxTime,
    } = req.body;

    const cleanUserIngs = (Array.isArray(ingredients) ? ingredients : [])
      .map((item) => normalizeIngredientTerm(String(item)))
      .filter(Boolean);

    if (cleanUserIngs.length === 0) {
      return res.json({ matches: [], totalFound: 0 });
    }

    const filter = {};
    if (diet && diet !== 'All') {
      filter.dietType = diet === 'Vegetarian' ? { $in: ['Vegetarian', 'Vegan', 'Eggless'] } : diet;
    }
    if (maxTime) {
      filter.totalTime = { $lte: Number(maxTime) };
    }

    const candidates = await Recipe.find(filter).lean();

    const scored = candidates
      .map((recipe) => {
        const requiredIngs = recipe.ingredients.filter((ing) => !ing.optional);
        const matchedIngredients = [];
        const missingIngredients = [];

        for (const ing of requiredIngs) {
          const norm = normalizeIngredientTerm(ing.normalizedName || ing.name);
          const nameLower = ing.name.toLowerCase();
          const isMatch = cleanUserIngs.some(
            (u) => norm.includes(u) || u.includes(norm) || nameLower.includes(u)
          );
          if (isMatch) {
            matchedIngredients.push(ing.name);
          } else {
            missingIngredients.push(ing.name);
          }
        }

        const matchPercentage =
          requiredIngs.length > 0
            ? Math.round((matchedIngredients.length / requiredIngs.length) * 100)
            : 0;

        return {
          recipe,
          matchPercentage,
          matchedCount: matchedIngredients.length,
          totalRequired: requiredIngs.length,
          matchedIngredients,
          missingIngredients,
        };
      })
      .filter((entry) => {
        if (entry.matchedCount === 0) return false;
        if (mode === 'onlyMine') {
          return entry.missingIngredients.length <= 1 && entry.matchPercentage >= 65;
        }
        return true;
      })
      .sort((a, b) => {
        if (b.matchPercentage !== a.matchPercentage) return b.matchPercentage - a.matchPercentage;
        return b.matchedCount - a.matchedCount;
      });

    res.json({
      matches: scored,
      totalFound: scored.length,
    });
  } catch (err) {
    next(err);
  }
}

export async function surpriseMe(req, res, next) {
  try {
    const { diet, mood, maxTime } = req.query;
    const filter = {};
    if (diet && diet !== 'All') {
      filter.dietType = diet === 'Vegetarian' ? { $in: ['Vegetarian', 'Vegan', 'Eggless'] } : diet;
    }
    if (mood && mood !== 'All') filter.moodTags = mood;
    if (maxTime) filter.totalTime = { $lte: Number(maxTime) };

    const pool = await Recipe.find(filter).lean();
    if (!pool.length) {
      const fallback = await Recipe.find({}).lean();
      return res.json({ recipe: fallback[Math.floor(Math.random() * fallback.length)] });
    }
    const chosen = pool[Math.floor(Math.random() * pool.length)];
    res.json({ recipe: chosen });
  } catch (err) {
    next(err);
  }
}

export async function getIngredientCatalog(_req, res, next) {
  try {
    const ingredients = await Ingredient.find({}).sort({ name: 1 }).lean();
    const recipes = await Recipe.find({}).select('ingredients.name ingredients.normalizedName').lean();

    const suggestionSet = new Set(ingredients.map((i) => i.name));
    recipes.forEach((r) =>
      r.ingredients.forEach((ing) => {
        const clean = ing.name.replace(/\(.*?\)/g, '').trim();
        suggestionSet.add(clean);
      })
    );

    res.json({
      ingredients,
      suggestions: Array.from(suggestionSet).sort(),
    });
  } catch (err) {
    next(err);
  }
}

export async function createRecipe(req, res, next) {
  try {
    const recipe = await Recipe.create(req.body);
    res.status(201).json({ recipe });
  } catch (err) {
    next(err);
  }
}

export async function updateRecipe(req, res, next) {
  try {
    const recipe = await Recipe.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    });
    if (!recipe) throw new AppError('Recipe not found.', 404);
    res.json({ recipe });
  } catch (err) {
    next(err);
  }
}

export async function deleteRecipe(req, res, next) {
  try {
    const recipe = await Recipe.findByIdAndDelete(req.params.id);
    if (!recipe) throw new AppError('Recipe not found.', 404);
    res.json({ message: 'Recipe deleted.' });
  } catch (err) {
    next(err);
  }
}
