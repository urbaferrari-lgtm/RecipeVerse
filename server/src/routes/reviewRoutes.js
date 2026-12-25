import { Router } from 'express';
import { getReviewsForRecipe, createReview } from '../controllers/reviewController.js';
import { protect } from '../middleware/auth.js';

const router = Router();

router.get('/:recipeId', getReviewsForRecipe);
router.post('/:recipeId', protect, createReview);

export default router;
