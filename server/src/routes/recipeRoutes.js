import { Router } from 'express';
import {
  getHomeFeed,
  getRecipes,
  getRecipeBySlug,
  matchIngredients,
  surpriseMe,
  getIngredientCatalog,
  createRecipe,
  updateRecipe,
  deleteRecipe,
} from '../controllers/recipeController.js';
import { optionalAuth, protect } from '../middleware/auth.js';

const router = Router();

router.get('/home', optionalAuth, getHomeFeed);
router.get('/ingredients/catalog', getIngredientCatalog);
router.get('/surprise', surpriseMe);
router.post('/match-ingredients', matchIngredients);
router.get('/', optionalAuth, getRecipes);
router.post('/', protect, createRecipe);
router.get('/:slug', optionalAuth, getRecipeBySlug);
router.put('/:id', protect, updateRecipe);
router.delete('/:id', protect, deleteRecipe);

export default router;
