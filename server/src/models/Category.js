import mongoose from 'mongoose';

const categorySchema = new mongoose.Schema(
  {
    name: { type: String, required: true, unique: true, trim: true },
    slug: { type: String, required: true, unique: true, lowercase: true, trim: true },
    description: { type: String, default: '' },
    image: { type: String, default: '' },
    accentColor: { type: String, default: '#1B4332' },
    filterType: {
      type: String,
      enum: ['cuisine', 'mealType', 'dietType', 'tag'],
      default: 'mealType',
    },
    filterValue: { type: String, required: true },
  },
  { timestamps: true }
);

export const Category = mongoose.model('Category', categorySchema);
