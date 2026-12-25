import mongoose from 'mongoose';

const shoppingItemSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true },
  quantity: { type: Number, default: 1 },
  unit: { type: String, default: '' },
  category: {
    type: String,
    enum: [
      'Produce',
      'Dairy & Paneer',
      'Spices & Masalas',
      'Grains & Lentils',
      'Proteins',
      'Pantry & Oils',
      'Herbs & Garnishes',
    ],
    default: 'Pantry & Oils',
  },
  purchased: { type: Boolean, default: false },
  recipeId: { type: mongoose.Schema.Types.ObjectId, ref: 'Recipe', default: null },
  recipeTitle: { type: String, default: '' },
});

const shoppingListSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, unique: true },
    items: { type: [shoppingItemSchema], default: [] },
  },
  { timestamps: true }
);

export const ShoppingList = mongoose.model('ShoppingList', shoppingListSchema);
