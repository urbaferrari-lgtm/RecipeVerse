import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import rateLimit from 'express-rate-limit';
import authRoutes from './routes/authRoutes.js';
import recipeRoutes from './routes/recipeRoutes.js';
import cookbookRoutes from './routes/cookbookRoutes.js';
import shoppingListRoutes from './routes/shoppingListRoutes.js';
import reviewRoutes from './routes/reviewRoutes.js';
import aiChefRoutes from './routes/aiChefRoutes.js';
import { notFound, errorHandler } from './middleware/errorHandler.js';

export function createApp() {
  const app = express();

  app.use(helmet({ crossOriginResourcePolicy: false }));
  app.use(
    cors({
      origin: process.env.CLIENT_URL || 'http://localhost:5173',
      credentials: true,
    })
  );
  app.use(express.json({ limit: '1mb' }));
  app.use(morgan('dev'));

  const apiLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    max: 600,
    standardHeaders: true,
    legacyHeaders: false,
  });
  app.use('/api', apiLimiter);

  app.get('/api/health', (_req, res) => {
    res.json({
      status: 'ok',
      service: 'RecipeVerse AI API',
      aiConfigured: Boolean(process.env.GROQ_API_KEY?.trim()),
      timestamp: new Date().toISOString(),
    });
  });

  app.use('/api/auth', authRoutes);
  app.use('/api/recipes', recipeRoutes);
  app.use('/api/cookbook', cookbookRoutes);
  app.use('/api/shopping-list', shoppingListRoutes);
  app.use('/api/reviews', reviewRoutes);
  app.use('/api/ai-chef', aiChefRoutes);

  app.use(notFound);
  app.use(errorHandler);

  return app;
}
