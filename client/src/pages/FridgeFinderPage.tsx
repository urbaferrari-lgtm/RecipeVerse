import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { motion } from 'framer-motion';
import {
  Refrigerator,
  Plus,
  X,
  Search,
  Clock,
  Sparkles,
  CheckCircle2,
  AlertCircle,
  ShoppingBasket,
  Recycle,
} from 'lucide-react';
import { recipesApi, shoppingApi } from '@/lib/api';
import { useAuth } from '@/context/AuthContext';
import { useToast } from '@/context/ToastContext';
import { VegIndicator } from '@/components/recipe/VegIndicator';
import type { IngredientMatchResult } from '@/types';

const POPULAR_CHIPS = [
  'Paneer',
  'Tomato',
  'Onion',
  'Capsicum',
  'Potato',
  'Spinach',
  'Chickpeas',
  'Basmati Rice',
  'Garlic',
  'Butter',
  'Yogurt',
  'Mushroom',
  'Coconut Milk',
  'Chicken',
  'Egg',
];

export function FridgeFinderPage() {
  const { user } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [selectedIngredients, setSelectedIngredients] = useState<string[]>([
    'Paneer',
    'Tomato',
    'Onion',
    'Capsicum',
  ]);
  const [inputValue, setInputValue] = useState('');
  const [mode, setMode] = useState<'includeMissing' | 'onlyMine'>('includeMissing');
  const [diet, setDiet] = useState('All');
  const [matches, setMatches] = useState<IngredientMatchResult[]>([]);
  const [loadingMatches, setLoadingMatches] = useState(false);

  const { data: catalog } = useQuery({
    queryKey: ['ingredient-catalog'],
    queryFn: recipesApi.getIngredientCatalog,
  });

  const filteredSuggestions = (catalog?.suggestions || POPULAR_CHIPS)
    .filter(
      (s) =>
        inputValue.trim().length > 0 &&
        s.toLowerCase().includes(inputValue.trim().toLowerCase()) &&
        !selectedIngredients.some((sel) => sel.toLowerCase() === s.toLowerCase())
    )
    .slice(0, 6);

  const addIngredient = (ing: string) => {
    const clean = ing.trim();
    if (!clean) return;
    if (selectedIngredients.some((s) => s.toLowerCase() === clean.toLowerCase())) return;
    setSelectedIngredients((prev) => [...prev, clean]);
    setInputValue('');
  };

  const removeIngredient = (ing: string) => {
    setSelectedIngredients((prev) => prev.filter((item) => item !== ing));
  };

  const runMatch = async () => {
    if (selectedIngredients.length === 0) {
      setMatches([]);
      return;
    }
    setLoadingMatches(true);
    try {
      const res = await recipesApi.matchIngredients({
        ingredients: selectedIngredients,
        mode,
        diet,
      });
      setMatches(res.matches);
    } catch {
      showToast('Could not search matching recipes.', 'error');
    } finally {
      setLoadingMatches(false);
    }
  };

  useEffect(() => {
    runMatch();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedIngredients, mode, diet]);

  const handleAddMissingToShopping = async (item: IngredientMatchResult) => {
    if (!user) {
      showToast('Sign in to save missing items to your shopping list.', 'info');
      navigate('/auth');
      return;
    }
    if (item.missingIngredients.length === 0) return;

    try {
      await shoppingApi.addItems(
        item.missingIngredients.map((name) => ({
          name,
          quantity: 1,
          unit: 'pack',
          category: 'Produce',
          recipeId: item.recipe._id,
          recipeTitle: item.recipe.title,
        }))
      );
      showToast(`Added ${item.missingIngredients.length} missing ingredients to Shopping List!`);
    } catch {
      showToast('Failed to add items to shopping list.', 'error');
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-10">
      {/* Header */}
      <div className="rounded-[2rem] bg-[#1B4332] text-[#FFFDF9] p-8 sm:p-10 shadow-xl shadow-[#1B4332]/15">
        <div className="max-w-3xl space-y-4">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/15 text-xs font-bold uppercase tracking-wider text-[#F4845F]">
            <Refrigerator className="w-4 h-4" />
            Smart Ingredient Finder &amp; Leftover Magic
          </div>
          <h1 className="font-display text-3xl sm:text-4xl font-bold leading-tight">
            What&apos;s in your fridge right now?
          </h1>
          <p className="text-sm sm:text-base text-[#D6E4DC]">
            Add the ingredients on your counter—even leftover potatoes, rice, or paneer—and
            we&apos;ll rank matching recipes by ingredient match percentage.
          </p>
        </div>

        {/* Ingredient Input & Selected Chips */}
        <div className="mt-7 bg-[#FFFDF9] text-[#1A241E] rounded-3xl p-5 sm:p-6 space-y-5">
          <div className="relative">
            <form
              onSubmit={(e) => {
                e.preventDefault();
                addIngredient(inputValue);
              }}
              className="flex items-center gap-2"
            >
              <div className="relative flex-1">
                <Search className="w-4 h-4 text-[#6A766E] absolute left-4 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={inputValue}
                  onChange={(e) => setInputValue(e.target.value)}
                  placeholder="Type an ingredient (e.g., Paneer, Potato, Spinach, Chickpeas)..."
                  className="w-full pl-11 pr-4 py-3 rounded-2xl bg-[#FAF6F0] border border-[#E5D9C8] text-sm focus:outline-none focus:border-[#1B4332]"
                />
              </div>
              <button
                type="submit"
                className="px-5 py-3 rounded-2xl bg-[#E85D3F] hover:bg-[#D1492D] text-white font-semibold text-sm inline-flex items-center gap-1.5 transition shrink-0"
              >
                <Plus className="w-4 h-4" /> Add
              </button>
            </form>

            {filteredSuggestions.length > 0 && (
              <div className="absolute left-0 right-24 mt-1.5 z-20 rounded-2xl bg-[#FFFDF9] border border-[#E5D9C8] shadow-xl p-2 flex flex-wrap gap-1.5">
                {filteredSuggestions.map((s) => (
                  <button
                    key={s}
                    type="button"
                    onClick={() => addIngredient(s)}
                    className="px-3 py-1.5 rounded-full bg-[#FAF6F0] hover:bg-[#1B4332] hover:text-white text-xs font-semibold transition"
                  >
                    + {s}
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Selected Ingredients */}
          <div className="space-y-2">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-xs font-bold uppercase tracking-wider text-[#5B6860]">
                Your Kitchen Basket ({selectedIngredients.length})
              </span>
              <div className="flex items-center gap-3 text-xs">
                <button
                  type="button"
                  onClick={() => setSelectedIngredients(['Paneer', 'Tomato', 'Onion', 'Capsicum'])}
                  className="font-semibold text-[#1B4332] hover:underline"
                >
                  Preset: Paneer Feast
                </button>
                <button
                  type="button"
                  onClick={() => setSelectedIngredients(['Potato', 'Onion', 'Cumin Seeds'])}
                  className="font-semibold text-[#E85D3F] hover:underline inline-flex items-center gap-1"
                >
                  <Recycle className="w-3.5 h-3.5" /> Preset: Leftover Pantry
                </button>
                {selectedIngredients.length > 0 && (
                  <button
                    type="button"
                    onClick={() => setSelectedIngredients([])}
                    className="font-semibold text-[#6A766E] hover:text-[#D1492D]"
                  >
                    Clear All
                  </button>
                )}
              </div>
            </div>

            {selectedIngredients.length > 0 ? (
              <div className="flex flex-wrap gap-2">
                {selectedIngredients.map((ing) => (
                  <span
                    key={ing}
                    className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-[#1B4332] text-white text-xs font-semibold"
                  >
                    {ing}
                    <button
                      type="button"
                      onClick={() => removeIngredient(ing)}
                      aria-label={`Remove ${ing}`}
                      className="hover:text-[#F4845F] transition"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  </span>
                ))}
              </div>
            ) : (
              <p className="text-xs text-[#6A766E] py-1">
                Select ingredients below or type above to discover instant matches.
              </p>
            )}
          </div>

          {/* Quick-Add Suggestions */}
          <div className="pt-2 border-t border-[#F2EAE0] space-y-2">
            <span className="text-[11px] font-bold uppercase tracking-wider text-[#6A766E]">
              Quick Tap Ingredients
            </span>
            <div className="flex flex-wrap gap-1.5">
              {POPULAR_CHIPS.map((chip) => {
                const isAdded = selectedIngredients.some(
                  (s) => s.toLowerCase() === chip.toLowerCase()
                );
                return (
                  <button
                    key={chip}
                    type="button"
                    onClick={() => (isAdded ? removeIngredient(chip) : addIngredient(chip))}
                    className={`px-3 py-1 rounded-full text-xs font-semibold border transition ${
                      isAdded
                        ? 'bg-[#E6F0EB] border-[#1B4332] text-[#1B4332]'
                        : 'bg-[#FAF6F0] border-[#E5D9C8] text-[#4B5850] hover:border-[#1B4332]'
                    }`}
                  >
                    {isAdded ? '✓ ' : '+ '}
                    {chip}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Mode Toggle & Diet */}
          <div className="pt-3 border-t border-[#F2EAE0] flex flex-wrap items-center justify-between gap-4">
            <div className="inline-flex p-1 rounded-full bg-[#FAF6F0] border border-[#E5D9C8]">
              <button
                type="button"
                onClick={() => setMode('includeMissing')}
                className={`px-4 py-2 rounded-full text-xs font-bold transition ${
                  mode === 'includeMissing'
                    ? 'bg-[#1B4332] text-white shadow-sm'
                    : 'text-[#4B5850] hover:text-[#1B4332]'
                }`}
              >
                Include Missing Ingredients
              </button>
              <button
                type="button"
                onClick={() => setMode('onlyMine')}
                className={`px-4 py-2 rounded-full text-xs font-bold transition ${
                  mode === 'onlyMine'
                    ? 'bg-[#E85D3F] text-white shadow-sm'
                    : 'text-[#4B5850] hover:text-[#1B4332]'
                }`}
              >
                Use Only My Ingredients
              </button>
            </div>

            <div className="flex items-center gap-2">
              <span className="text-xs font-semibold text-[#5B6860]">Diet:</span>
              <select
                value={diet}
                onChange={(e) => setDiet(e.target.value)}
                className="px-3.5 py-2 rounded-full bg-[#FAF6F0] border border-[#E5D9C8] text-xs font-bold text-[#1B4332]"
              >
                <option value="All">All Diets</option>
                <option value="Vegetarian">Vegetarian</option>
                <option value="Vegan">Vegan</option>
                <option value="Non-Vegetarian">Non-Vegetarian</option>
              </select>
            </div>
          </div>
        </div>
      </div>

      {/* Results Grid */}
      <div className="space-y-5">
        <div className="flex items-center justify-between">
          <h2 className="font-display text-2xl font-bold text-[#1B4332]">
            {loadingMatches
              ? 'Calculating ingredient matches...'
              : `${matches.length} Matching Recipe${matches.length === 1 ? '' : 's'}`}
          </h2>
        </div>

        {matches.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {matches.map((item) => (
              <motion.div
                key={item.recipe._id}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                className="rounded-3xl bg-[#FFFDF9] overflow-hidden shadow-[0_8px_30px_-10px_rgba(27,67,50,0.1)] border border-[#E5D9C8]/60 flex flex-col sm:flex-row"
              >
                <Link
                  to={`/recipes/${item.recipe.slug}`}
                  className="sm:w-48 shrink-0 relative aspect-[4/3] sm:aspect-auto bg-[#EAE0D2]"
                >
                  <img
                    src={item.recipe.image}
                    alt={item.recipe.title}
                    className="w-full h-full object-cover"
                  />
                  <span className="absolute top-3 left-3 px-2.5 py-1 rounded-full bg-[#1B4332] text-white text-xs font-extrabold shadow">
                    {item.matchPercentage}% Match
                  </span>
                </Link>

                <div className="p-5 flex-1 flex flex-col justify-between gap-3">
                  <div>
                    <div className="flex items-center justify-between gap-2 mb-1">
                      <VegIndicator isVeg={item.recipe.isVeg} showLabel />
                      <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#5B6860]">
                        <Clock className="w-3.5 h-3.5 text-[#E85D3F]" />
                        {item.recipe.totalTime}m · {item.recipe.difficulty}
                      </span>
                    </div>

                    <Link to={`/recipes/${item.recipe.slug}`}>
                      <h3 className="font-display text-xl font-bold text-[#1B4332] hover:text-[#E85D3F] transition">
                        {item.recipe.title}
                      </h3>
                    </Link>

                    {/* Match Progress Bar */}
                    <div className="mt-2.5 h-1.5 w-full rounded-full bg-[#F2EAE0] overflow-hidden">
                      <div
                        className="h-full rounded-full bg-[#2D6A4F]"
                        style={{ width: `${item.matchPercentage}%` }}
                      />
                    </div>

                    <div className="mt-3 space-y-1.5 text-xs">
                      <p className="text-[#1B4332] flex items-start gap-1.5">
                        <CheckCircle2 className="w-4 h-4 text-[#2D6A4F] shrink-0 mt-0.5" />
                        <span>
                          <strong>You have ({item.matchedCount}):</strong>{' '}
                          {item.matchedIngredients.join(', ')}
                        </span>
                      </p>

                      {item.missingIngredients.length > 0 ? (
                        <p className="text-[#A62D1D] flex items-start gap-1.5">
                          <AlertCircle className="w-4 h-4 text-[#E85D3F] shrink-0 mt-0.5" />
                          <span>
                            <strong>Missing ({item.missingIngredients.length}):</strong>{' '}
                            {item.missingIngredients.join(', ')}
                          </span>
                        </p>
                      ) : (
                        <p className="text-[#2D6A4F] font-bold inline-flex items-center gap-1">
                          <Sparkles className="w-3.5 h-3.5" /> Ready to cook with your pantry!
                        </p>
                      )}
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-[#F2EAE0]">
                    <Link
                      to={`/recipes/${item.recipe.slug}`}
                      className="px-4 py-2 rounded-full bg-[#1B4332] text-white text-xs font-bold hover:bg-[#23533F] transition"
                    >
                      View Recipe
                    </Link>
                    {item.missingIngredients.length > 0 && (
                      <button
                        type="button"
                        onClick={() => handleAddMissingToShopping(item)}
                        className="px-3.5 py-2 rounded-full bg-[#FAF6F0] hover:bg-[#EFE7DB] text-[#1B4332] text-xs font-semibold border border-[#E5D9C8] inline-flex items-center gap-1.5"
                      >
                        <ShoppingBasket className="w-3.5 h-3.5 text-[#E85D3F]" />
                        Add Missing
                      </button>
                    )}
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        ) : (
          !loadingMatches && (
            <div className="rounded-3xl bg-[#FFFDF9] p-10 text-center border border-[#E5D9C8] space-y-3">
              <Refrigerator className="w-10 h-10 text-[#E85D3F] mx-auto" />
              <h3 className="font-display text-xl font-bold text-[#1B4332]">
                No close pantry matches in &ldquo;Use Only My Ingredients&rdquo; mode
              </h3>
              <p className="text-sm text-[#5B6860]">
                Switch to &ldquo;Include Missing Ingredients&rdquo; or add a couple more staples
                like Onion or Tomato.
              </p>
              <button
                type="button"
                onClick={() => setMode('includeMissing')}
                className="px-5 py-2.5 rounded-full bg-[#1B4332] text-white text-sm font-semibold"
              >
                Show Recipes Including Missing Items
              </button>
            </div>
          )
        )}
      </div>
    </div>
  );
}
