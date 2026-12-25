import { z } from 'zod';
import { Review } from '../models/Review.js';
import { Recipe } from '../models/Recipe.js';
import { AppError } from '../middleware/errorHandler.js';

export async function getReviewsForRecipe(req, res, next) {
  try {
    const reviews = await Review.find({ recipe: req.params.recipeId })
      .sort({ createdAt: -1 })
      .lean();
    res.json({ reviews });
  } catch (err) {
    next(err);
  }
}

export async function createReview(req, res, next) {
  try {
    const { recipeId } = req.params;
    const { rating, comment } = z
      .object({
        rating: z.number().min(1).max(5),
        comment: z.string().trim().min(4, 'Please share a brief comment (at least 4 characters)').max(1000),
      })
      .parse(req.body);

    const recipe = await Recipe.findById(recipeId);
    if (!recipe) throw new AppError('Recipe not found.', 404);

    const review = await Review.create({
      user: req.user._id,
      recipe: recipeId,
      userName: req.user.name,
      rating,
      comment,
    });

    const stats = await Review.aggregate([
      { $match: { recipe: recipe._id } },
      { $group: { _id: '$recipe', avg: { $avg: '$rating' }, count: { $sum: 1 } } },
    ]);

    if (stats[0]) {
      recipe.averageRating = Math.round(stats[0].avg * 10) / 10;
      recipe.reviewCount = stats[0].count;
      await recipe.save();
    }

    res.status(201).json({
      review,
      averageRating: recipe.averageRating,
      reviewCount: recipe.reviewCount,
    });
  } catch (err) {
    next(err);
  }
}
