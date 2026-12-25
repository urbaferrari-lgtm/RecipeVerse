import Groq from 'groq-sdk';
import { z } from 'zod';
import { AIConversation } from '../models/AIConversation.js';
import { Recipe } from '../models/Recipe.js';
import { Ingredient } from '../models/Ingredient.js';

function getGroqClient() {
  const apiKey = process.env.GROQ_API_KEY?.trim();
  if (!apiKey) return null;
  return new Groq({ apiKey });
}

async function buildLocalChefReply(userMessage, recipeContextDoc, allRecipes, allIngredients) {
  const msg = userMessage.toLowerCase();
  const suggestedRecipes = [];

  // 1. Egg replacement / substitutions
  if (msg.includes('egg') && (msg.includes('replace') || msg.includes('substitut') || msg.includes('eggless') || msg.includes('without'))) {
    const eggDoc = allIngredients.find((i) => i.normalizedName === 'egg');
    return {
      content: `Here are the best culinary egg replacements depending on what you're making:\n\n**1. Baking & Cakes (1 egg = 1/4 cup):**\n- **Hung yogurt / curd** (1/4 cup) or **mashed ripe banana** (1/4 cup) for moist muffins and brownies.\n- **Flaxseed egg**: 1 tbsp ground flaxseed + 3 tbsp warm water (rest 5 mins) for cookies & cutlets.\n\n**2. Savory Ramen / Noodles / Scrambles:**\n- **Silken tofu + pinch of kala namak (black salt)** gives the creamy richness and savory yolk aroma.\n- **Paneer bhurji** or **besan chilla** are stellar high-protein Indian eggless swaps.\n\n${eggDoc ? `Tip from our ingredient pantry: ${eggDoc.substitutions.map((s) => `${s.name} (${s.ratio})`).join(' · ')}` : ''}`,
      suggestedRecipes: allRecipes
        .filter((r) => r.dietType === 'Eggless' || r.dietType === 'Vegan')
        .slice(0, 2)
        .map((r) => ({ title: r.title, slug: r.slug, cookTime: r.totalTime, reason: `${r.dietType} · ₹${r.costPerServingInr}/serving` })),
    };
  }

  // 2. Restaurant-style paneer advice
  if (msg.includes('restaurant') && msg.includes('paneer')) {
    const paneerDishes = allRecipes.filter((r) => r.slug.includes('paneer')).slice(0, 3);
    return {
      content: `To get **authentic restaurant-style paneer** at home, use these 4 chef secrets:\n\n1. **Warm Salted Water Soak**: Soak cubed paneer in warm salted water for 8 minutes before cooking—it stays pillowy soft even after simmering.\n2. **Strain Your Tomato-Cashew Gravy**: Simmer tomatoes with soaked cashews and whole cardamom, blend, and pass through a fine mesh strainer for velvet sheen.\n3. **Bloom Kashmiri Chili in Butter**: Add Kashmiri red chili powder to gently warm butter off high flame for a natural coral glow without harsh heat.\n4. **Finish with Roasted Kasuri Methi**: Toast dried fenugreek leaves 10 seconds on a dry tawa and crush between your palms right before serving.`,
      suggestedRecipes: paneerDishes.map((r) => ({
        title: r.title,
        slug: r.slug,
        cookTime: r.totalTime,
        reason: `${r.totalTime} mins · ${r.spiceLevel} spice`,
      })),
    };
  }

  // 3. Budget query (e.g. under ₹150)
  const budgetMatch = msg.match(/(?:under|below|within|rs|₹)\s*(\d+)/i);
  if (budgetMatch || msg.includes('budget') || msg.includes('cheap') || msg.includes('affordable')) {
    const cap = budgetMatch ? Number(budgetMatch[1]) : 150;
    const affordable = allRecipes
      .filter((r) => r.estimatedCostInr <= cap || r.costPerServingInr <= Math.round(cap / 2))
      .sort((a, b) => a.estimatedCostInr - b.estimatedCostInr)
      .slice(0, 3);

    return {
      content: `Here are flavorful, budget-friendly dishes estimated **under ₹${cap}** (total dish or per-serving estimate):\n\n${affordable
        .map(
          (r, i) =>
            `${i + 1}. **${r.title}** — ~₹${r.estimatedCostInr} total (~₹${r.costPerServingInr}/serving) · Ready in **${r.totalTime} mins**`
        )
        .join('\n')}\n\n*Smart budget tip:* Pair **Aloo Pyaz Jeera** or **Amritsari Chole** with homemade rotis or steamed rice to keep a full family dinner under ₹120!`,
      suggestedRecipes: affordable.map((r) => ({
        title: r.title,
        slug: r.slug,
        cookTime: r.totalTime,
        reason: `Est. ₹${r.estimatedCostInr} total`,
      })),
    };
  }

  // 4. High-protein vegetarian query
  if (msg.includes('protein') || msg.includes('gym') || msg.includes('healthy')) {
    const highProtein = allRecipes
      .filter((r) => r.isVeg && r.nutrition.protein >= 14)
      .sort((a, b) => b.nutrition.protein - a.nutrition.protein)
      .slice(0, 3);

    return {
      content: `Here are top **high-protein vegetarian** recipes packed with paneer, chickpeas, quinoa, or spinach:\n\n${highProtein
        .map(
          (r) =>
            `- **${r.title}**: ~${r.nutrition.protein}g protein · ${r.nutrition.calories} kcal · ${r.totalTime} mins`
        )
        .join('\n')}\n\nWant to boost protein even further? Swap cream for hung Greek yogurt or add roasted edamame/hemp seeds on top!`,
      suggestedRecipes: highProtein.map((r) => ({
        title: r.title,
        slug: r.slug,
        cookTime: r.totalTime,
        reason: `${r.nutrition.protein}g protein (est.)`,
      })),
    };
  }

  // 5. Portion scaling or cooking time question about active recipe
  if (recipeContextDoc && (msg.includes('serv') || msg.includes('double') || msg.includes('portion') || msg.includes('scale') || msg.includes('time') || msg.includes('substitut'))) {
    const subTips = recipeContextDoc.ingredients
      .filter((i) => i.substitutions?.length)
      .slice(0, 3)
      .map((i) => `- **${i.name}** → ${i.substitutions.map((s) => `${s.name} (${s.ratio})`).join(' or ')}`)
      .join('\n');

    return {
      content: `For **${recipeContextDoc.title}** (base: ${recipeContextDoc.servings} servings, total time **${recipeContextDoc.totalTime} mins**):\n\n- **Portion Scaling**: Multiply every ingredient linearly for 2x or 3x batches, **except** whole chili and salt—start at 1.5x for spice/salt when doubling and adjust to taste.\n- **Cooking Time**: Prep takes ~${recipeContextDoc.prepTime} mins and active cooking takes ~${recipeContextDoc.cookTime} mins.${
        subTips ? `\n\n**Handy Substitutions for this dish:**\n${subTips}` : ''
      }`,
      suggestedRecipes: [
        {
          title: recipeContextDoc.title,
          slug: recipeContextDoc.slug,
          cookTime: recipeContextDoc.totalTime,
          reason: 'Currently viewing',
        },
      ],
    };
  }

  // 6. Ingredient matching from natural language (e.g., "potatoes and onions", "paneer tomato capsicum")
  const tokens = msg
    .replace(/[^a-z\s]/g, ' ')
    .split(/\s+/)
    .filter((w) => w.length > 2)
    .map((w) => w.replace(/es$/, '').replace(/s$/, ''));

  const matched = allRecipes
    .map((r) => {
      const ingNames = r.ingredients.map((i) => i.normalizedName || i.name.toLowerCase());
      const hits = tokens.filter((t) =>
        ingNames.some((n) => n.includes(t) || t.includes(n)) || r.title.toLowerCase().includes(t)
      );
      return { recipe: r, hits: [...new Set(hits)] };
    })
    .filter((x) => x.hits.length > 0)
    .sort((a, b) => b.hits.length - a.hits.length)
    .slice(0, 3);

  if (matched.length > 0) {
    return {
      content: `Great ingredients! Based on what you mentioned, here's what you can cook right now:\n\n${matched
        .map(
          (m) =>
            `- **${m.recipe.title}** (${m.recipe.totalTime} mins · ${m.recipe.difficulty}) — Matches: *${m.hits.join(', ')}*. ${m.recipe.subtitle}`
        )
        .join('\n')}\n\nClick any dish below to open full step-by-step instructions or launch Interactive Cooking Mode!`,
      suggestedRecipes: matched.map((m) => ({
        title: m.recipe.title,
        slug: m.recipe.slug,
        cookTime: m.recipe.totalTime,
        reason: `Matches ${m.hits.join(', ')}`,
      })),
    };
  }

  // 7. General fallback culinary assistant response
  const topPicks = allRecipes.slice(0, 3);
  return {
    content: `I'm your **RecipeVerse AI Chef**! Tell me what's in your fridge, your dietary mood, or a budget target (like *"dinner under ₹150"* or *"high-protein vegetarian"*), and I'll craft a tailored plan.\n\nMeanwhile, here are 3 kitchen favorites you can start cooking right away:`,
    suggestedRecipes: topPicks.map((r) => ({
      title: r.title,
      slug: r.slug,
      cookTime: r.totalTime,
      reason: `${r.cuisine} · ${r.difficulty}`,
    })),
  };
}

export async function chatWithChef(req, res, next) {
  try {
    const schema = z.object({
      message: z.string().trim().min(1, 'Please enter a message').max(1500),
      sessionId: z.string().trim().min(3).max(100).default('default-session'),
      recipeSlug: z.string().optional(),
    });

    const { message, sessionId, recipeSlug } = schema.parse(req.body);

    const [allRecipes, allIngredients, recipeContextDoc] = await Promise.all([
      Recipe.find({}).lean(),
      Ingredient.find({}).lean(),
      recipeSlug ? Recipe.findOne({ slug: recipeSlug }).lean() : Promise.resolve(null),
    ]);

    let conversation = await AIConversation.findOne({
      sessionId,
      ...(req.user ? { user: req.user._id } : {}),
    });

    if (!conversation) {
      conversation = await AIConversation.create({
        user: req.user?._id || null,
        sessionId,
        title: message.slice(0, 48),
        recipeContext: recipeContextDoc?._id || null,
        messages: [],
      });
    }

    conversation.messages.push({ role: 'user', content: message });

    let assistantReply = '';
    let suggestedRecipes = [];
    let provider = 'recipeverse-culinary-engine';

    const groq = getGroqClient();
    if (groq) {
      try {
        const catalogSummary = allRecipes
          .map(
            (r) =>
              `${r.title} [slug:${r.slug}] (${r.cuisine}, ${r.dietType}, ${r.totalTime}m, ₹${r.estimatedCostInr}, ${r.nutrition.protein}g protein, ingredients: ${r.ingredients
                .map((i) => i.name)
                .join(', ')})`
          )
          .join('\n');

        const systemPrompt = `You are RecipeVerse AI Chef, a warm, knowledgeable, Michelin-trained yet practical culinary assistant specializing in Indian and global home cooking.
Rules:
- Keep answers structured, concise, actionable, and easy to follow while cooking.
- Use INR (₹) for budget advice and Indian units where helpful.
- Note nutrition and costs as estimates.
- When recommending dishes from the catalog below, mention their exact title and suggest clickable slugs if appropriate.
${recipeContextDoc ? `\nActive Recipe Context: ${recipeContextDoc.title} (${recipeContextDoc.servings} servings, ${recipeContextDoc.totalTime} mins). Ingredients: ${recipeContextDoc.ingredients.map((i) => `${i.quantity} ${i.unit} ${i.name}`).join(', ')}.` : ''}

Available RecipeVerse Catalog:
${catalogSummary}`;

        const historyMessages = conversation.messages.slice(-10).map((m) => ({
          role: m.role,
          content: m.content,
        }));

        const completion = await groq.chat.completions.create({
          model: process.env.GROQ_MODEL || 'llama-3.3-70b-versatile',
          temperature: 0.55,
          max_tokens: 700,
          messages: [{ role: 'system', content: systemPrompt }, ...historyMessages],
        });

        assistantReply = completion.choices[0]?.message?.content?.trim() || '';
        provider = 'groq';

        // Match any catalog recipes mentioned in Groq's reply so UI can render rich recipe pills
        suggestedRecipes = allRecipes
          .filter((r) => assistantReply.toLowerCase().includes(r.title.toLowerCase()))
          .slice(0, 3)
          .map((r) => ({
            title: r.title,
            slug: r.slug,
            cookTime: r.totalTime,
            reason: `${r.cuisine} · ₹${r.costPerServingInr}/serving`,
          }));
      } catch (groqErr) {
        console.warn('Groq API call failed, using RecipeVerse culinary fallback:', groqErr.message);
      }
    }

    if (!assistantReply) {
      const localResult = await buildLocalChefReply(
        message,
        recipeContextDoc,
        allRecipes,
        allIngredients
      );
      assistantReply = localResult.content;
      suggestedRecipes = localResult.suggestedRecipes;
    }

    conversation.messages.push({
      role: 'assistant',
      content: assistantReply,
      suggestedRecipes,
    });
    await conversation.save();

    res.json({
      conversationId: conversation._id,
      sessionId: conversation.sessionId,
      provider,
      reply: {
        role: 'assistant',
        content: assistantReply,
        suggestedRecipes,
        createdAt: new Date(),
      },
      messages: conversation.messages,
    });
  } catch (err) {
    next(err);
  }
}

export async function getConversation(req, res, next) {
  try {
    const { sessionId } = req.params;
    const conversation = await AIConversation.findOne({ sessionId }).lean();
    res.json({
      messages: conversation?.messages || [],
    });
  } catch (err) {
    next(err);
  }
}

export async function clearConversation(req, res, next) {
  try {
    const { sessionId } = req.params;
    await AIConversation.deleteOne({ sessionId });
    res.json({ message: 'Conversation cleared.' });
  } catch (err) {
    next(err);
  }
}
