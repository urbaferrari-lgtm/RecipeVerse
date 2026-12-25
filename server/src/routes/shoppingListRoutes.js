import { Router } from 'express';
import {
  getShoppingList,
  addShoppingItems,
  updateShoppingItem,
  removeShoppingItem,
  clearCompletedItems,
} from '../controllers/shoppingListController.js';
import { protect } from '../middleware/auth.js';

const router = Router();

router.use(protect);

router.get('/', getShoppingList);
router.post('/items', addShoppingItems);
router.patch('/items/:itemId', updateShoppingItem);
router.delete('/items/:itemId', removeShoppingItem);
router.delete('/completed', clearCompletedItems);

export default router;
