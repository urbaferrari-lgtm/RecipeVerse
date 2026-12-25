import mongoose from 'mongoose';

const recipeCollectionSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    name: { type: String, required: true, trim: true, maxlength: 80 },
    description: { type: String, default: '', maxlength: 240 },
    recipes: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Recipe' }],
    isDefault: { type: Boolean, default: false },
  },
  { timestamps: true }
);

recipeCollectionSchema.index({ user: 1, name: 1 });

export const RecipeCollection = mongoose.model('RecipeCollection', recipeCollectionSchema);
