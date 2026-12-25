import { Router } from 'express';
import { chatWithChef, getConversation, clearConversation } from '../controllers/aiChefController.js';
import { optionalAuth } from '../middleware/auth.js';

const router = Router();

router.post('/chat', optionalAuth, chatWithChef);
router.get('/conversations/:sessionId', getConversation);
router.delete('/conversations/:sessionId', clearConversation);

export default router;
