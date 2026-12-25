import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';

const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Name is required'],
      trim: true,
      minlength: 2,
      maxlength: 80,
    },
    email: {
      type: String,
      required: [true, 'Email is required'],
      unique: true,
      lowercase: true,
      trim: true,
    },
    passwordHash: {
      type: String,
      required: true,
      select: false,
    },
    avatar: {
      type: String,
      default: '',
    },
    bio: {
      type: String,
      default: 'Home cook exploring seasonal flavors and smart ingredient pairings.',
      maxlength: 280,
    },
    dietaryPreferences: {
      diet: {
        type: String,
        enum: ['All', 'Vegetarian', 'Non-Vegetarian', 'Vegan', 'Eggless'],
        default: 'All',
      },
      spicePreference: {
        type: String,
        enum: ['Mild', 'Medium', 'Spicy'],
        default: 'Medium',
      },
      allergies: {
        type: [String],
        default: [],
      },
      favoriteCuisines: {
        type: [String],
        default: ['Indian', 'Italian'],
      },
      weeklyBudgetInr: {
        type: Number,
        default: 2500,
      },
    },
    recentlyViewed: [
      {
        recipe: { type: mongoose.Schema.Types.ObjectId, ref: 'Recipe' },
        viewedAt: { type: Date, default: Date.now },
      },
    ],
    cookingHistory: [
      {
        recipe: { type: mongoose.Schema.Types.ObjectId, ref: 'Recipe' },
        cookedAt: { type: Date, default: Date.now },
        durationMinutes: { type: Number, default: 0 },
      },
    ],
    mealPlan: [
      {
        day: {
          type: String,
          enum: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'],
          required: true,
        },
        mealType: {
          type: String,
          enum: ['Breakfast', 'Lunch', 'Dinner'],
          required: true,
        },
        recipe: { type: mongoose.Schema.Types.ObjectId, ref: 'Recipe', required: true },
        notes: { type: String, default: '' },
      },
    ],
    resetPasswordToken: { type: String, select: false },
    resetPasswordExpires: { type: Date, select: false },
  },
  { timestamps: true }
);

userSchema.methods.comparePassword = async function (candidatePassword) {
  return bcrypt.compare(candidatePassword, this.passwordHash);
};

userSchema.statics.hashPassword = async function (plainPassword) {
  const salt = await bcrypt.genSalt(10);
  return bcrypt.hash(plainPassword, salt);
};

export const User = mongoose.model('User', userSchema);
