import { Router } from 'express';
import {
  getDashboard,
  toggleFavorite,
  createCollection,
  toggleRecipeInCollection,
  deleteCollection,
  saveMealPlanSlot,
  removeMealPlanSlot,
} from '../controllers/cookbookController.js';
import { protect } from '../middleware/auth.js';

const router = Router();

router.use(protect);

router.get('/dashboard', getDashboard);
router.post('/favorites/:recipeId', toggleFavorite);
router.post('/collections', createCollection);
router.post('/collections/:collectionId/recipes/:recipeId', toggleRecipeInCollection);
router.delete('/collections/:collectionId', deleteCollection);
router.post('/meal-plan', saveMealPlanSlot);
router.delete('/meal-plan/:day/:mealType', removeMealPlanSlot);

export default router;
