import crypto from 'crypto';
import { z } from 'zod';
import { User } from '../models/User.js';
import { RecipeCollection } from '../models/RecipeCollection.js';
import { ShoppingList } from '../models/ShoppingList.js';
import { signToken } from '../middleware/auth.js';
import { AppError } from '../middleware/errorHandler.js';

const registerSchema = z.object({
  name: z.string().trim().min(2, 'Name must be at least 2 characters'),
  email: z.string().trim().email('Please enter a valid email address'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
});

const loginSchema = z.object({
  email: z.string().trim().email('Please enter a valid email address'),
  password: z.string().min(1, 'Password is required'),
});

function sanitizeUser(user) {
  return {
    id: user._id,
    name: user.name,
    email: user.email,
    avatar: user.avatar,
    bio: user.bio,
    dietaryPreferences: user.dietaryPreferences,
    createdAt: user.createdAt,
  };
}

export async function register(req, res, next) {
  try {
    const { name, email, password } = registerSchema.parse(req.body);
    const existing = await User.findOne({ email: email.toLowerCase() });
    if (existing) {
      throw new AppError('An account with this email already exists.', 409);
    }

    const passwordHash = await User.hashPassword(password);
    const user = await User.create({
      name,
      email: email.toLowerCase(),
      passwordHash,
    });

    await RecipeCollection.insertMany([
      { user: user._id, name: 'My Breakfast Ideas', description: 'Saved morning dishes', isDefault: true, recipes: [] },
      { user: user._id, name: 'Healthy Dinner', description: 'Balanced evening meals', isDefault: true, recipes: [] },
      { user: user._id, name: 'Weekend Specials', description: 'Feast-worthy recipes', isDefault: true, recipes: [] },
      { user: user._id, name: 'Indian Favorites', description: 'Beloved regional classics', isDefault: true, recipes: [] },
    ]);
    await ShoppingList.create({ user: user._id, items: [] });

    const token = signToken(user._id);
    res.status(201).json({
      token,
      user: sanitizeUser(user),
    });
  } catch (err) {
    next(err);
  }
}

export async function login(req, res, next) {
  try {
    const { email, password } = loginSchema.parse(req.body);
    const user = await User.findOne({ email: email.toLowerCase() }).select('+passwordHash');
    if (!user || !(await user.comparePassword(password))) {
      throw new AppError('Invalid email or password.', 401);
    }

    const token = signToken(user._id);
    res.json({
      token,
      user: sanitizeUser(user),
    });
  } catch (err) {
    next(err);
  }
}

export async function forgotPassword(req, res, next) {
  try {
    const { email } = z.object({ email: z.string().email() }).parse(req.body);
    const user = await User.findOne({ email: email.toLowerCase() });
    if (!user) {
      return res.json({
        message: 'If an account matches that email, a password reset code has been generated.',
      });
    }

    const rawToken = crypto.randomBytes(3).toString('hex').toUpperCase();
    user.resetPasswordToken = crypto.createHash('sha256').update(rawToken).digest('hex');
    user.resetPasswordExpires = new Date(Date.now() + 15 * 60 * 1000);
    await user.save();

    // In production this would be emailed; in dev we return previewResetCode for testing the real reset flow
    res.json({
      message: 'Reset code generated! Enter the 6-character code below to choose a new password.',
      ...(process.env.NODE_ENV !== 'production' ? { previewResetCode: rawToken } : {}),
    });
  } catch (err) {
    next(err);
  }
}

export async function resetPassword(req, res, next) {
  try {
    const { email, resetCode, newPassword } = z
      .object({
        email: z.string().email(),
        resetCode: z.string().trim().min(4),
        newPassword: z.string().min(6),
      })
      .parse(req.body);

    const hashed = crypto.createHash('sha256').update(resetCode.toUpperCase()).digest('hex');
    const user = await User.findOne({
      email: email.toLowerCase(),
      resetPasswordToken: hashed,
      resetPasswordExpires: { $gt: new Date() },
    }).select('+resetPasswordToken +resetPasswordExpires +passwordHash');

    if (!user) {
      throw new AppError('Reset code is invalid or expired.', 400);
    }

    user.passwordHash = await User.hashPassword(newPassword);
    user.resetPasswordToken = undefined;
    user.resetPasswordExpires = undefined;
    await user.save();

    const token = signToken(user._id);
    res.json({
      message: 'Password updated successfully.',
      token,
      user: sanitizeUser(user),
    });
  } catch (err) {
    next(err);
  }
}

export async function getMe(req, res) {
  res.json({ user: sanitizeUser(req.user) });
}

export async function updatePreferences(req, res, next) {
  try {
    const schema = z.object({
      name: z.string().trim().min(2).max(80).optional(),
      bio: z.string().max(280).optional(),
      dietaryPreferences: z
        .object({
          diet: z.enum(['All', 'Vegetarian', 'Non-Vegetarian', 'Vegan', 'Eggless']).optional(),
          spicePreference: z.enum(['Mild', 'Medium', 'Spicy']).optional(),
          allergies: z.array(z.string()).optional(),
          favoriteCuisines: z.array(z.string()).optional(),
          weeklyBudgetInr: z.number().min(200).max(50000).optional(),
        })
        .optional(),
    });

    const data = schema.parse(req.body);
    if (data.name) req.user.name = data.name;
    if (data.bio !== undefined) req.user.bio = data.bio;
    if (data.dietaryPreferences) {
      req.user.dietaryPreferences = {
        ...req.user.dietaryPreferences.toObject(),
        ...data.dietaryPreferences,
      };
    }

    await req.user.save();
    res.json({ user: sanitizeUser(req.user) });
  } catch (err) {
    next(err);
  }
}

export async function recordCooked(req, res, next) {
  try {
    const { recipeId, durationMinutes } = z
      .object({
        recipeId: z.string(),
        durationMinutes: z.number().min(0).max(600).default(15),
      })
      .parse(req.body);

    req.user.cookingHistory.unshift({
      recipe: recipeId,
      cookedAt: new Date(),
      durationMinutes,
    });
    req.user.cookingHistory = req.user.cookingHistory.slice(0, 30);
    await req.user.save();

    res.json({ message: 'Cooked session logged to your history!' });
  } catch (err) {
    next(err);
  }
}
