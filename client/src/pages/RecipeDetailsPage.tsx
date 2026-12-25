import React, { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import {
  Clock,
  Star,
  Flame,
  Heart,
  Share2,
  Play,
  BookmarkPlus,
  ShoppingBasket,
  Check,
  Sparkles,
  RefreshCw,
  IndianRupee,
  ChefHat,
  ArrowLeft,
} from 'lucide-react';
import { cookbookApi, recipesApi, reviewsApi, shoppingApi } from '@/lib/api';
import { useAuth } from '@/context/AuthContext';
import { useToast } from '@/context/ToastContext';
import { useChef } from '@/context/ChefContext';
import { VegIndicator } from '@/components/recipe/VegIndicator';
import { VideoClipPlayer } from '@/components/recipe/VideoClipPlayer';
import { RecipeCard } from '@/components/recipe/RecipeCard';
import type { RecipeIngredient, SpiceLevel } from '@/types';

function formatScaledQuantity(qty: number, multiplier: number) {
  const val = qty * multiplier;
  if (Number.isInteger(val)) return String(val);
  return (Math.round(val * 100) / 100).toString();
}

export function RecipeDetailsPage() {
  const { slug } = useParams<{ slug: string }>();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const { user } = useAuth();
  const { showToast } = useToast();
  const { setRecipeContext, openChefWithPrompt } = useChef();

  const [servingMultiplier, setServingMultiplier] = useState<number>(1);
  const [checkedIngredients, setCheckedIngredients] = useState<Record<number, boolean>>({});
  const [openSubIndex, setOpenSubIndex] = useState<number | null>(null);
  const [selectedSpice, setSelectedSpice] = useState<SpiceLevel>('Medium');
  const [isFavorited, setIsFavorited] = useState(false);
  const [collectionModalOpen, setCollectionModalOpen] = useState(false);

  const [reviewRating, setReviewRating] = useState(5);
  const [reviewComment, setReviewComment] = useState('');
  const [submittingReview, setSubmittingReview] = useState(false);

  const { data, isLoading, isError } = useQuery({
    queryKey: ['recipe', slug],
    queryFn: () => recipesApi.getBySlug(slug!),
    enabled: Boolean(slug),
  });

  const recipe = data?.recipe;

  const { data: reviewsData, refetch: refetchReviews } = useQuery({
    queryKey: ['reviews', recipe?._id],
    queryFn: () => reviewsApi.getForRecipe(recipe!._id),
    enabled: Boolean(recipe?._id),
  });

  const { data: dashboardData, refetch: refetchDashboard } = useQuery({
    queryKey: ['cookbook-dashboard'],
    queryFn: cookbookApi.getDashboard,
    enabled: Boolean(user),
  });

  useEffect(() => {
    if (recipe) {
      setIsFavorited(Boolean(recipe.isFavorited));
      setSelectedSpice(recipe.spiceLevel);
      setRecipeContext(recipe.slug, recipe.title);
    }
    return () => setRecipeContext(undefined, undefined);
  }, [recipe, setRecipeContext]);

  if (isLoading) {
    return (
      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-12 space-y-8 animate-pulse">
        <div className="h-96 rounded-[2rem] bg-[#EAE0D2]" />
        <div className="h-8 bg-[#EAE0D2] rounded-full w-2/3" />
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="h-80 rounded-3xl bg-[#F2EAE0]" />
          <div className="lg:col-span-2 h-80 rounded-3xl bg-[#F2EAE0]" />
        </div>
      </div>
    );
  }

  if (isError || !recipe) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-20 text-center space-y-4">
        <h1 className="font-display text-3xl font-bold text-[#1B4332]">Recipe not found</h1>
        <p className="text-sm text-[#5B6860]">
          The recipe you&apos;re looking for may have moved or been renamed.
        </p>
        <Link
          to="/explore"
          className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-[#1B4332] text-white text-sm font-semibold"
        >
          Browse Explore Recipes
        </Link>
      </div>
    );
  }

  const handleToggleFavorite = async () => {
    if (!user) {
      showToast('Sign in to save favorites to your cookbook.', 'info');
      navigate('/auth');
      return;
    }
    try {
      const res = await cookbookApi.toggleFavorite(recipe._id);
      setIsFavorited(res.isFavorited);
      showToast(res.message);
      queryClient.invalidateQueries({ queryKey: ['cookbook-dashboard'] });
    } catch {
      showToast('Could not update favorite.', 'error');
    }
  };

  const handleAddSingleToShopping = async (ing: RecipeIngredient) => {
    if (!user) {
      showToast('Sign in to manage your shopping list.', 'info');
      navigate('/auth');
      return;
    }
    try {
      await shoppingApi.addItems([
        {
          name: ing.name,
          quantity: Math.round(ing.quantity * servingMultiplier * 100) / 100,
          unit: ing.unit,
          category: ing.category,
          recipeId: recipe._id,
          recipeTitle: recipe.title,
        },
      ]);
      showToast(`Added ${ing.name} to Shopping List`);
    } catch {
      showToast('Could not add item.', 'error');
    }
  };

  const handleAddAllToShopping = async () => {
    if (!user) {
      showToast('Sign in to add ingredients to your shopping list.', 'info');
      navigate('/auth');
      return;
    }
    try {
      await shoppingApi.addItems(
        recipe.ingredients.map((ing) => ({
          name: ing.name,
          quantity: Math.round(ing.quantity * servingMultiplier * 100) / 100,
          unit: ing.unit,
          category: ing.category,
          recipeId: recipe._id,
          recipeTitle: recipe.title,
        }))
      );
      showToast(`Added all ${recipe.ingredients.length} ingredients to Shopping List!`);
    } catch {
      showToast('Could not update shopping list.', 'error');
    }
  };

  const handleShare = async () => {
    const shareUrl = window.location.href;
    if (navigator.share) {
      await navigator.share({ title: recipe.title, text: recipe.subtitle, url: shareUrl }).catch(() => {});
    } else {
      await navigator.clipboard.writeText(shareUrl);
      showToast('Recipe link copied to clipboard!');
    }
  };

  const handleSubmitReview = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) {
      showToast('Sign in to publish your review.', 'info');
      navigate('/auth');
      return;
    }
    if (reviewComment.trim().length < 4) {
      showToast('Please write at least a brief comment.', 'error');
      return;
    }
    setSubmittingReview(true);
    try {
      await reviewsApi.create(recipe._id, { rating: reviewRating, comment: reviewComment });
      setReviewComment('');
      showToast('Review published! Thank you.');
      refetchReviews();
      queryClient.invalidateQueries({ queryKey: ['recipe', slug] });
    } catch {
      showToast('Could not submit review.', 'error');
    } finally {
      setSubmittingReview(false);
    }
  };

  const handleToggleCollection = async (collectionId: string) => {
    try {
      const res = await cookbookApi.toggleRecipeInCollection(collectionId, recipe._id);
      showToast(res.message);
      refetchDashboard();
    } catch {
      showToast('Could not update collection.', 'error');
    }
  };

  const spiceAdvice: Record<SpiceLevel, string> = {
    Mild: 'Mild Heat: Halve red chili & omit green chili seeds for a gentle, family-friendly finish.',
    Medium: 'Medium Heat: Balanced aromatic warmth as developed in the RecipeVerse Test Kitchen.',
    Spicy: 'Fiery Heat: Add extra slit bird’s eye green chili and finish with freshly cracked black pepper.',
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-12">
      <Link
        to="/explore"
        className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#5B6860] hover:text-[#1B4332]"
      >
        <ArrowLeft className="w-4 h-4" /> Back to Explore Recipes
      </Link>

      {/* HERO COVER & OVERVIEW */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <div className="lg:col-span-7 relative rounded-[2rem] overflow-hidden shadow-xl aspect-[4/3] bg-[#EAE0D2]">
          <img src={recipe.image} alt={recipe.title} className="w-full h-full object-cover" />
          <div className="absolute top-4 left-4 flex flex-wrap gap-2">
            <span className="px-3 py-1.5 rounded-full bg-[#FFFDF9]/95 backdrop-blur-md shadow flex items-center gap-2">
              <VegIndicator isVeg={recipe.isVeg} dietType={recipe.dietType} showLabel />
            </span>
            <span className="px-3 py-1.5 rounded-full bg-[#1B4332]/90 text-white text-xs font-bold">
              {recipe.cuisine} {recipe.regionalIndian ? `· ${recipe.regionalIndian}` : ''}
            </span>
          </div>
        </div>

        <div className="lg:col-span-5 space-y-6">
          <div className="space-y-3">
            <div className="flex flex-wrap items-center gap-2 text-xs font-semibold text-[#5B6860]">
              {recipe.mealType.map((m) => (
                <span key={m} className="px-2.5 py-1 rounded-full bg-[#EFE7DB] text-[#1B4332]">
                  {m}
                </span>
              ))}
              <span className="inline-flex items-center gap-1 text-[#1A241E] font-bold ml-auto">
                <Star className="w-4 h-4 fill-[#E09F3E] text-[#E09F3E]" />
                {recipe.averageRating.toFixed(1)} ({recipe.reviewCount} reviews)
              </span>
            </div>

            <h1 className="font-display text-3xl sm:text-4xl font-bold text-[#1B4332] leading-tight">
              {recipe.title}
            </h1>
            <p className="text-sm sm:text-base text-[#4B5850] leading-relaxed">
              {recipe.description}
            </p>
          </div>

          {/* Timing & Difficulty Grid */}
          <div className="grid grid-cols-4 gap-2.5 rounded-2xl bg-[#FFFDF9] p-4 border border-[#E5D9C8]">
            <div>
              <span className="block text-[10px] font-bold uppercase text-[#6A766E]">Prep</span>
              <span className="font-mono text-sm font-bold text-[#1B4332]">
                {recipe.prepTime}m
              </span>
            </div>
            <div>
              <span className="block text-[10px] font-bold uppercase text-[#6A766E]">Cook</span>
              <span className="font-mono text-sm font-bold text-[#1B4332]">
                {recipe.cookTime}m
              </span>
            </div>
            <div>
              <span className="block text-[10px] font-bold uppercase text-[#6A766E]">Total</span>
              <span className="font-mono text-sm font-bold text-[#E85D3F]">
                {recipe.totalTime}m
              </span>
            </div>
            <div>
              <span className="block text-[10px] font-bold uppercase text-[#6A766E]">Level</span>
              <span className="text-sm font-bold text-[#1B4332]">{recipe.difficulty}</span>
            </div>
          </div>

          {/* Spice Level Selector */}
          <div className="rounded-2xl bg-[#FFFDF9] p-4 border border-[#E5D9C8] space-y-2.5">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-wider text-[#5B6860] inline-flex items-center gap-1.5">
                <Flame className="w-4 h-4 text-[#E85D3F]" />
                Spice Level Selector
              </span>
              <div className="inline-flex rounded-full bg-[#FAF6F0] p-0.5 border border-[#E5D9C8]">
                {(['Mild', 'Medium', 'Spicy'] as SpiceLevel[]).map((lvl) => (
                  <button
                    key={lvl}
                    type="button"
                    onClick={() => setSelectedSpice(lvl)}
                    className={`px-3 py-1 rounded-full text-xs font-bold transition ${
                      selectedSpice === lvl
                        ? 'bg-[#E85D3F] text-white'
                        : 'text-[#5B6860] hover:text-[#1B4332]'
                    }`}
                  >
                    {lvl}
                  </button>
                ))}
              </div>
            </div>
            <p className="text-xs text-[#4B5850]">{spiceAdvice[selectedSpice]}</p>
          </div>

          {/* Prominent Start Cooking + Cookbook + Share Actions */}
          <div className="space-y-3">
            <Link
              to={`/cook/${recipe.slug}?scale=${servingMultiplier}`}
              className="w-full py-4 px-6 rounded-full bg-[#E85D3F] hover:bg-[#D1492D] text-white font-bold text-base shadow-xl shadow-[#E85D3F]/25 flex items-center justify-center gap-2.5 transition"
            >
              <Play className="w-5 h-5 fill-white" />
              Start Cooking (Interactive Mode)
            </Link>

            <div className="grid grid-cols-3 gap-2.5">
              <button
                type="button"
                onClick={handleToggleFavorite}
                className={`py-2.5 px-3 rounded-2xl text-xs font-bold border flex items-center justify-center gap-1.5 transition ${
                  isFavorited
                    ? 'bg-[#FCEBE6] border-[#E85D3F] text-[#D1492D]'
                    : 'bg-[#FFFDF9] border-[#E5D9C8] text-[#1B4332] hover:bg-[#EFE7DB]'
                }`}
              >
                <Heart className={`w-4 h-4 ${isFavorited ? 'fill-[#E85D3F]' : ''}`} />
                {isFavorited ? 'Saved' : 'Favorite'}
              </button>

              <button
                type="button"
                onClick={() => {
                  if (!user) {
                    showToast('Sign in to organize recipes into collections.', 'info');
                    navigate('/auth');
                    return;
                  }
                  setCollectionModalOpen((o) => !o);
                }}
                className="py-2.5 px-3 rounded-2xl text-xs font-bold bg-[#FFFDF9] border border-[#E5D9C8] text-[#1B4332] hover:bg-[#EFE7DB] flex items-center justify-center gap-1.5 transition"
              >
                <BookmarkPlus className="w-4 h-4 text-[#E85D3F]" />
                Cookbook
              </button>

              <button
                type="button"
                onClick={handleShare}
                className="py-2.5 px-3 rounded-2xl text-xs font-bold bg-[#FFFDF9] border border-[#E5D9C8] text-[#1B4332] hover:bg-[#EFE7DB] flex items-center justify-center gap-1.5 transition"
              >
                <Share2 className="w-4 h-4" />
                Share
              </button>
            </div>

            {collectionModalOpen && dashboardData && (
              <div className="rounded-2xl bg-[#FFFDF9] p-4 border border-[#1B4332]/30 shadow-lg space-y-2">
                <p className="text-xs font-bold text-[#1B4332]">Save to Collection:</p>
                <div className="flex flex-wrap gap-2">
                  {dashboardData.collections.map((col) => {
                    const hasIt = col.recipes.some((r) => r._id === recipe._id);
                    return (
                      <button
                        key={col._id}
                        type="button"
                        onClick={() => handleToggleCollection(col._id)}
                        className={`px-3 py-1.5 rounded-full text-xs font-semibold transition ${
                          hasIt
                            ? 'bg-[#1B4332] text-white'
                            : 'bg-[#FAF6F0] text-[#1B4332] border border-[#E5D9C8]'
                        }`}
                      >
                        {hasIt ? '✓ ' : '+ '}
                        {col.name}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            <button
              type="button"
              onClick={() =>
                openChefWithPrompt(
                  `I'm looking at ${recipe.title}. Can you suggest easy ingredient substitutions or tips to make it restaurant-style?`
                )
              }
              className="w-full py-2.5 px-4 rounded-2xl bg-[#E6F0EB] hover:bg-[#d5e7dd] text-[#1B4332] text-xs font-bold flex items-center justify-center gap-2 transition"
            >
              <Sparkles className="w-4 h-4 text-[#E85D3F]" />
              Ask AI Chef about {recipe.title}
            </button>
          </div>
        </div>
      </div>

      {/* INGREDIENTS & NUTRITION/BUDGET vs COOKING STEPS & VIDEO */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left Column: Ingredients + Nutrition & Budget Estimator */}
        <div className="lg:col-span-5 space-y-6">
          {/* Ingredients Box */}
          <div className="rounded-3xl bg-[#FFFDF9] p-6 shadow-[0_6px_28px_-8px_rgba(27,67,50,0.08)] space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="font-display text-2xl font-bold text-[#1B4332]">Ingredients</h2>
                <p className="text-xs text-[#5B6860]">
                  Scaled for{' '}
                  <strong className="text-[#1B4332]">
                    {recipe.servings * servingMultiplier} servings
                  </strong>
                </p>
              </div>

              {/* Adjustable Servings 1x 2x 3x 4x */}
              <div className="inline-flex rounded-full bg-[#FAF6F0] p-1 border border-[#E5D9C8]">
                {[1, 2, 3, 4].map((mult) => (
                  <button
                    key={mult}
                    type="button"
                    onClick={() => setServingMultiplier(mult)}
                    className={`px-3 py-1 rounded-full font-mono text-xs font-bold transition ${
                      servingMultiplier === mult
                        ? 'bg-[#1B4332] text-white'
                        : 'text-[#5B6860] hover:text-[#1B4332]'
                    }`}
                  >
                    {mult}x
                  </button>
                ))}
              </div>
            </div>

            <ul className="divide-y divide-[#F2EAE0]">
              {recipe.ingredients.map((ing, idx) => {
                const checked = Boolean(checkedIngredients[idx]);
                const hasSubs = ing.substitutions && ing.substitutions.length > 0;
                return (
                  <li key={idx} className="py-3 space-y-2">
                    <div className="flex items-start justify-between gap-3">
                      <label className="flex items-start gap-3 cursor-pointer flex-1">
                        <button
                          type="button"
                          onClick={() =>
                            setCheckedIngredients((prev) => ({ ...prev, [idx]: !prev[idx] }))
                          }
                          aria-label={`Check ${ing.name}`}
                          className={`mt-0.5 w-5 h-5 rounded-md border flex items-center justify-center shrink-0 transition ${
                            checked
                              ? 'bg-[#1B4332] border-[#1B4332] text-white'
                              : 'border-[#CBBBA6] bg-white'
                          }`}
                        >
                          {checked && <Check className="w-3.5 h-3.5" />}
                        </button>
                        <div className={checked ? 'line-through text-[#86918A]' : 'text-[#1A241E]'}>
                          <span className="font-mono text-sm font-bold text-[#1B4332]">
                            {formatScaledQuantity(ing.quantity, servingMultiplier)} {ing.unit}
                          </span>{' '}
                          <span className="text-sm font-medium">{ing.name}</span>
                          {ing.optional && (
                            <span className="ml-1.5 text-[11px] text-[#86918A]">(optional)</span>
                          )}
                          {ing.notes && (
                            <p className="text-[11px] text-[#6A766E] mt-0.5">{ing.notes}</p>
                          )}
                        </div>
                      </label>

                      <div className="flex items-center gap-1 shrink-0">
                        {hasSubs && (
                          <button
                            type="button"
                            onClick={() => setOpenSubIndex(openSubIndex === idx ? null : idx)}
                            title="Smart Ingredient Substitution"
                            className="p-1.5 rounded-full text-[#E85D3F] hover:bg-[#FCEBE6] transition"
                          >
                            <RefreshCw className="w-3.5 h-3.5" />
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => handleAddSingleToShopping(ing)}
                          title="Add to Shopping List"
                          className="p-1.5 rounded-full text-[#1B4332] hover:bg-[#E6F0EB] transition"
                        >
                          <ShoppingBasket className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>

                    {openSubIndex === idx && ing.substitutions && (
                      <div className="ml-8 rounded-xl bg-[#FAF6F0] p-2.5 text-xs space-y-1 border border-[#E5D9C8]">
                        <span className="font-bold text-[#1B4332]">Smart Substitutions:</span>
                        {ing.substitutions.map((sub, sIdx) => (
                          <p key={sIdx} className="text-[#4B5850]">
                            • <strong>{sub.name}</strong> ({sub.ratio}) — {sub.note}
                          </p>
                        ))}
                      </div>
                    )}
                  </li>
                );
              })}
            </ul>

            <button
              type="button"
              onClick={handleAddAllToShopping}
              className="w-full py-3 rounded-2xl bg-[#FAF6F0] hover:bg-[#EFE7DB] text-[#1B4332] font-bold text-sm border border-[#E5D9C8] flex items-center justify-center gap-2 transition"
            >
              <ShoppingBasket className="w-4 h-4 text-[#E85D3F]" />
              Add All Ingredients to Shopping List
            </button>
          </div>

          {/* Nutrition & Budget Estimator */}
          <div className="rounded-3xl bg-[#1B4332] text-[#FFFDF9] p-6 space-y-5 shadow-lg">
            <div className="flex items-start justify-between gap-2">
              <div>
                <h3 className="font-display text-xl font-bold">Nutrition &amp; Budget Estimator</h3>
                <p className="text-[11px] text-[#B7D4C3]">
                  Approximate values per serving (culinary estimate)
                </p>
              </div>
              <span className="px-2.5 py-1 rounded-full bg-white/15 text-[10px] font-bold uppercase">
                Est. Data
              </span>
            </div>

            <div className="grid grid-cols-5 gap-2 text-center">
              {[
                { label: 'Calories', val: `${recipe.nutrition.calories}`, unit: 'kcal' },
                { label: 'Protein', val: `${recipe.nutrition.protein}g`, unit: 'est' },
                { label: 'Carbs', val: `${recipe.nutrition.carbs}g`, unit: 'est' },
                { label: 'Fats', val: `${recipe.nutrition.fats}g`, unit: 'est' },
                { label: 'Fiber', val: `${recipe.nutrition.fiber}g`, unit: 'est' },
              ].map((m) => (
                <div key={m.label} className="rounded-2xl bg-white/10 p-2.5">
                  <span className="block font-mono text-sm font-bold text-[#F4845F]">{m.val}</span>
                  <span className="block text-[10px] text-white/85 font-semibold mt-0.5">
                    {m.label}
                  </span>
                </div>
              ))}
            </div>

            <div className="rounded-2xl bg-white/10 p-4 flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <IndianRupee className="w-5 h-5 text-[#F4845F]" />
                <div>
                  <span className="block text-xs text-[#D6E4DC]">
                    Estimated Recipe Cost ({servingMultiplier}x batch)
                  </span>
                  <span className="font-mono text-lg font-bold">
                    ~₹{recipe.estimatedCostInr * servingMultiplier} total
                  </span>
                </div>
              </div>
              <div className="text-right">
                <span className="block text-[11px] text-[#D6E4DC]">Per Serving</span>
                <span className="font-mono text-base font-bold text-[#74C69D]">
                  ~₹{recipe.costPerServingInr}
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Right Column: Video Clip + Step-by-Step Procedure */}
        <div className="lg:col-span-7 space-y-8">
          <div className="space-y-3">
            <h2 className="font-display text-2xl font-bold text-[#1B4332]">
              Technique Video Preview
            </h2>
            <VideoClipPlayer recipe={recipe} />
          </div>

          <div className="rounded-3xl bg-[#FFFDF9] p-6 sm:p-8 shadow-[0_6px_28px_-8px_rgba(27,67,50,0.08)] space-y-6">
            <div className="flex items-center justify-between gap-4">
              <div>
                <h2 className="font-display text-2xl font-bold text-[#1B4332]">
                  Step-by-Step Procedure
                </h2>
                <p className="text-xs text-[#5B6860] mt-0.5">
                  Prepared by {recipe.author.name} · {recipe.author.role}
                </p>
              </div>
              <Link
                to={`/cook/${recipe.slug}?scale=${servingMultiplier}`}
                className="px-4 py-2 rounded-full bg-[#E85D3F] text-white text-xs font-bold inline-flex items-center gap-1.5 hover:bg-[#D1492D] transition"
              >
                <ChefHat className="w-3.5 h-3.5" /> Focus Mode
              </Link>
            </div>

            <div className="space-y-5">
              {recipe.steps.map((step) => (
                <div
                  key={step.stepNumber}
                  className="rounded-2xl bg-[#FAF6F0] p-5 border border-[#E5D9C8]/70 space-y-2.5"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-2 font-display text-lg font-bold text-[#1B4332]">
                      <span className="w-7 h-7 rounded-full bg-[#1B4332] text-white font-mono text-xs flex items-center justify-center">
                        {step.stepNumber}
                      </span>
                      {step.title}
                    </span>
                    <span className="inline-flex items-center gap-1 text-xs font-mono font-semibold text-[#E85D3F] bg-[#FCEBE6] px-2.5 py-1 rounded-full">
                      <Clock className="w-3 h-3" /> ~{step.durationMinutes}m
                    </span>
                  </div>
                  <p className="text-sm text-[#2E3B33] leading-relaxed pl-9">{step.instruction}</p>
                  {step.tip && (
                    <p className="ml-9 text-xs text-[#1B4332] bg-[#E6F0EB] px-3 py-2 rounded-xl">
                      <strong>Chef&apos;s Tip:</strong> {step.tip}
                    </p>
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* REVIEWS SECTION */}
      <section className="rounded-3xl bg-[#FFFDF9] p-6 sm:p-8 shadow-[0_6px_28px_-8px_rgba(27,67,50,0.08)] space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <h2 className="font-display text-2xl font-bold text-[#1B4332]">
              Home Cook Reviews ({reviewsData?.reviews.length || 0})
            </h2>
            <p className="text-xs text-[#5B6860]">
              Average rating {recipe.averageRating.toFixed(1)} out of 5
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          <form onSubmit={handleSubmitReview} className="lg:col-span-5 space-y-3 bg-[#FAF6F0] p-5 rounded-2xl border border-[#E5D9C8]">
            <h3 className="font-display text-lg font-bold text-[#1B4332]">Leave a Review</h3>
            <div className="flex items-center gap-1.5">
              {[1, 2, 3, 4, 5].map((star) => (
                <button
                  key={star}
                  type="button"
                  onClick={() => setReviewRating(star)}
                  className="p-1"
                >
                  <Star
                    className={`w-6 h-6 ${
                      star <= reviewRating
                        ? 'fill-[#E09F3E] text-[#E09F3E]'
                        : 'text-[#CBBBA6]'
                    }`}
                  />
                </button>
              ))}
            </div>
            <textarea
              rows={3}
              value={reviewComment}
              onChange={(e) => setReviewComment(e.target.value)}
              placeholder="How did it turn out? Any tweaks you loved?"
              className="w-full p-3 rounded-2xl bg-[#FFFDF9] border border-[#E5D9C8] text-sm focus:outline-none focus:border-[#1B4332]"
            />
            <button
              type="submit"
              disabled={submittingReview}
              className="px-5 py-2.5 rounded-full bg-[#1B4332] hover:bg-[#23533F] text-white text-xs font-bold transition"
            >
              {submittingReview ? 'Posting...' : 'Post Review'}
            </button>
          </form>

          <div className="lg:col-span-7 space-y-3">
            {reviewsData?.reviews.length ? (
              reviewsData.reviews.map((rev) => (
                <div
                  key={rev._id}
                  className="p-4 rounded-2xl bg-[#FAF6F0] border border-[#E5D9C8]/70 space-y-1.5"
                >
                  <div className="flex items-center justify-between">
                    <span className="font-semibold text-sm text-[#1B4332]">{rev.userName}</span>
                    <span className="inline-flex items-center gap-1 text-xs font-bold text-[#8E5D12]">
                      <Star className="w-3.5 h-3.5 fill-[#E09F3E] text-[#E09F3E]" />
                      {rev.rating}.0
                    </span>
                  </div>
                  <p className="text-sm text-[#2E3B33]">{rev.comment}</p>
                </div>
              ))
            ) : (
              <p className="text-sm text-[#5B6860] py-6">
                No reviews yet—be the first cook to share your notes!
              </p>
            )}
          </div>
        </div>
      </section>

      {/* SIMILAR RECIPES */}
      {data?.similar && data.similar.length > 0 && (
        <section className="space-y-5">
          <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#1B4332]">
            Similar Recipes You Might Love
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {data.similar.map((sim) => (
              <RecipeCard key={sim._id} recipe={sim} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
