import mongoose from 'mongoose';

const aiMessageSchema = new mongoose.Schema(
  {
    role: { type: String, enum: ['user', 'assistant'], required: true },
    content: { type: String, required: true },
    suggestedRecipes: [
      {
        title: String,
        slug: String,
        cookTime: Number,
        reason: String,
      },
    ],
    createdAt: { type: Date, default: Date.now },
  },
  { _id: false }
);

const aiConversationSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
    sessionId: { type: String, required: true, index: true },
    title: { type: String, default: 'Kitchen Chat' },
    recipeContext: { type: mongoose.Schema.Types.ObjectId, ref: 'Recipe', default: null },
    messages: { type: [aiMessageSchema], default: [] },
  },
  { timestamps: true }
);

export const AIConversation = mongoose.model('AIConversation', aiConversationSchema);
