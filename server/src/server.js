import dotenv from 'dotenv';
import { connectDB } from './config/db.js';
import { ensureSeeded } from './seed/seedData.js';
import { createApp } from './app.js';

dotenv.config();

const PORT = Number(process.env.PORT) || 5000;

async function startServer() {
  await connectDB();
  await ensureSeeded();

  const app = createApp();
  app.listen(PORT, () => {
    console.log(`RecipeVerse AI API running on http://localhost:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start RecipeVerse AI server:', err);
  process.exit(1);
});
