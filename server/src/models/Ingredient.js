import mongoose from 'mongoose';

const substitutionSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    ratio: { type: String, default: '1:1' },
    note: { type: String, default: '' },
    isVeganSwap: { type: Boolean, default: false },
  },
  { _id: false }
);

const ingredientSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    normalizedName: { type: String, required: true, unique: true, lowercase: true, trim: true },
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
    defaultUnit: { type: String, default: 'g' },
    avgPriceInr: { type: Number, default: 25 },
    isVeg: { type: Boolean, default: true },
    substitutions: { type: [substitutionSchema], default: [] },
  },
  { timestamps: true }
);

export const Ingredient = mongoose.model('Ingredient', ingredientSchema);
