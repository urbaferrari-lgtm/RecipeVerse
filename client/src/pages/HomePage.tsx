import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { motion } from 'framer-motion';
import {
  Search,
  Sparkles,
  ArrowRight,
  Clock,
  Star,
  Shuffle,
  Refrigerator,
  Flame,
  Compass,
  PlaySquare,
  ChefHat,
  Timer,
} from 'lucide-react';
import { recipesApi } from '@/lib/api';
import { useChef } from '@/context/ChefContext';
import { RecipeCard } from '@/components/recipe/RecipeCard';
import { RecipeSkeleton } from '@/components/recipe/RecipeSkeleton';
import { VideoClipPlayer } from '@/components/recipe/VideoClipPlayer';

const MOODS = [
  { label: 'Comforting', emoji: '🍲' },
  { label: 'Quick Fix', emoji: '⚡' },
  { label: 'Energizing', emoji: '🥗' },
  { label: 'Cozy Rainy Day', emoji: '🌧️' },
  { label: 'Party Pleaser', emoji: '✨' },
  { label: 'Light & Fresh', emoji: '🌿' },
];

const REGIONAL_INDIAN = [
  'North Indian',
  'South Indian',
  'Punjabi',
  'Hyderabadi',
  'Maharashtrian',
  'Gujarati',
];

export function HomePage() {
  const navigate = useNavigate();
  const { openChefWithPrompt } = useChef();
  const [searchQuery, setSearchQuery] = useState('');
  const [surprising, setSurprising] = useState(false);

  const { data, isLoading, isError, refetch } = useQuery({
    queryKey: ['home-feed'],
    queryFn: recipesApi.getHomeFeed,
  });

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const q = searchQuery.trim();
    navigate(q ? `/explore?q=${encodeURIComponent(q)}` : '/explore');
  };

  const handleSurpriseMe = async () => {
    if (surprising) return;
    setSurprising(true);
    try {
      const { recipe } = await recipesApi.surpriseMe();
      navigate(`/recipes/${recipe.slug}`);
    } finally {
      setSurprising(false);
    }
  };

  return (
    <div className="space-y-16 sm:space-y-20 pb-12">
      {/* HERO SECTION */}
      <section className="relative overflow-hidden pt-6 sm:pt-10 pb-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
            {/* Hero Copy */}
            <motion.div
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45 }}
              className="lg:col-span-6 space-y-6"
            >
              <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#E6F0EB] text-[#1B4332] text-xs font-bold tracking-wide">
                <Sparkles className="w-3.5 h-3.5 text-[#E85D3F]" />
                AI-POWERED CULINARY DISCOVERY
              </div>

              <h1 className="font-display text-4xl sm:text-5xl xl:text-[3.55rem] font-extrabold text-[#1B4332] leading-[1.08] tracking-tight">
                Turn Your Ingredients Into Something{' '}
                <span className="text-[#E85D3F] italic font-semibold">Delicious.</span>
              </h1>

              <p className="text-base sm:text-lg text-[#4B5850] leading-relaxed max-w-xl">
                Search thousands of flavor pairings from what&apos;s already in your fridge, cook
                step-by-step with built-in voice timers, and chat anytime with an AI Chef tailored
                to Indian and global home kitchens.
              </p>

              {/* Editorial Search Bar */}
              <form
                onSubmit={handleSearch}
                className="flex items-center p-1.5 pl-4 rounded-full bg-[#FFFDF9] shadow-[0_12px_36px_-10px_rgba(27,67,50,0.14)] border border-[#E5D9C8] focus-within:border-[#1B4332] transition"
              >
                <Search className="w-5 h-5 text-[#6A766E] shrink-0" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search dishes, ingredients or cuisines..."
                  className="flex-1 px-3 py-2.5 bg-transparent text-sm sm:text-base text-[#1A241E] placeholder:text-[#86918A] focus:outline-none"
                />
                <button
                  type="submit"
                  className="px-5 py-2.5 rounded-full bg-[#1B4332] hover:bg-[#23533F] text-white text-sm font-semibold transition shrink-0"
                >
                  Search
                </button>
              </form>

              {/* Primary CTAs */}
              <div className="flex flex-wrap items-center gap-3 pt-1">
                <Link
                  to="/explore"
                  className="inline-flex items-center gap-2 px-6 py-3.5 rounded-full bg-[#1B4332] hover:bg-[#23533F] text-[#FFFDF9] font-semibold text-sm shadow-lg shadow-[#1B4332]/20 transition"
                >
                  Explore Recipes
                  <ArrowRight className="w-4 h-4" />
                </Link>
                <button
                  type="button"
                  onClick={() => openChefWithPrompt()}
                  className="inline-flex items-center gap-2 px-6 py-3.5 rounded-full bg-[#E85D3F] hover:bg-[#D1492D] text-white font-semibold text-sm shadow-lg shadow-[#E85D3F]/25 transition"
                >
                  <Sparkles className="w-4 h-4" />
                  Ask AI Chef
                </button>
                <button
                  type="button"
                  onClick={handleSurpriseMe}
                  disabled={surprising}
                  className="inline-flex items-center gap-2 px-5 py-3.5 rounded-full bg-[#FFFDF9] hover:bg-[#EFE7DB] text-[#1B4332] font-semibold text-sm border border-[#E5D9C8] transition"
                >
                  <Shuffle className="w-4 h-4 text-[#E85D3F]" />
                  {surprising ? 'Picking...' : 'Surprise Me'}
                </button>
              </div>
            </motion.div>

            {/* Hero Photography + Floating Recipe of the Day */}
            <motion.div
              initial={{ opacity: 0, scale: 0.97 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.5, delay: 0.08 }}
              className="lg:col-span-6 relative"
            >
              <div className="relative rounded-[2rem] overflow-hidden shadow-[0_24px_60px_-15px_rgba(27,67,50,0.22)] aspect-[4/3] sm:aspect-[16/11] bg-[#EAE0D2]">
                <img
                  src="/images/hero-feast.jpg"
                  alt="Vibrant editorial culinary spread with charred paneer tikka, fresh tomatoes, and herbs"
                  className="w-full h-full object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#0F291E]/65 via-transparent to-transparent" />

                {data?.recipeOfTheDay && (
                  <Link
                    to={`/recipes/${data.recipeOfTheDay.slug}`}
                    className="absolute bottom-4 left-4 right-4 sm:right-auto sm:max-w-sm rounded-2xl bg-[#FFFDF9]/95 backdrop-blur-md p-3.5 shadow-xl flex items-center gap-3.5 hover:scale-[1.02] transition-transform"
                  >
                    <img
                      src={data.recipeOfTheDay.image}
                      alt={data.recipeOfTheDay.title}
                      className="w-16 h-16 rounded-xl object-cover shrink-0"
                    />
                    <div className="min-w-0 flex-1">
                      <span className="text-[10px] font-extrabold uppercase tracking-wider text-[#E85D3F]">
                        Recipe of the Day
                      </span>
                      <p className="font-display font-bold text-sm text-[#1B4332] truncate">
                        {data.recipeOfTheDay.title}
                      </p>
                      <div className="flex items-center gap-3 mt-1 text-xs text-[#5B6860]">
                        <span className="inline-flex items-center gap-1">
                          <Clock className="w-3 h-3 text-[#E85D3F]" />
                          {data.recipeOfTheDay.totalTime}m
                        </span>
                        <span className="inline-flex items-center gap-1">
                          <Star className="w-3 h-3 fill-[#E09F3E] text-[#E09F3E]" />
                          {data.recipeOfTheDay.averageRating.toFixed(1)}
                        </span>
                      </div>
                    </div>
                    <ArrowRight className="w-4 h-4 text-[#1B4332] shrink-0" />
                  </Link>
                )}
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* SMART DISCOVERY STRIP: FRIDGE FINDER + MOODS + CHALLENGES */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
          {/* What's in My Fridge Banner */}
          <Link
            to="/fridge"
            className="rounded-3xl bg-[#1B4332] text-[#FFFDF9] p-6 flex flex-col justify-between gap-4 hover:bg-[#23533F] transition shadow-lg shadow-[#1B4332]/15 group"
          >
            <div className="flex items-start justify-between">
              <span className="w-11 h-11 rounded-2xl bg-[#E85D3F] flex items-center justify-center">
                <Refrigerator className="w-5 h-5 text-white" />
              </span>
              <span className="text-xs font-semibold px-3 py-1 rounded-full bg-white/15">
                Match % Engine
              </span>
            </div>
            <div>
              <h2 className="font-display text-2xl font-bold">What&apos;s in My Fridge?</h2>
              <p className="mt-1.5 text-sm text-[#D6E4DC]">
                Tap paneer, tomato, onion, or leftovers to see instant recipe matches.
              </p>
            </div>
            <span className="inline-flex items-center gap-1.5 text-sm font-bold text-[#F4845F] group-hover:translate-x-1 transition-transform">
              Open Smart Ingredient Finder <ArrowRight className="w-4 h-4" />
            </span>
          </Link>

          {/* Mood-Based Cooking */}
          <div className="rounded-3xl bg-[#FFFDF9] p-6 shadow-[0_6px_28px_-8px_rgba(27,67,50,0.08)] flex flex-col justify-between gap-4">
            <div>
              <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#E85D3F]">
                <Flame className="w-4 h-4" />
                Mood-Based Cooking
              </div>
              <h3 className="font-display text-xl font-bold text-[#1B4332] mt-1">
                Cook by how you feel tonight
              </h3>
            </div>
            <div className="flex flex-wrap gap-2">
              {MOODS.map((m) => (
                <Link
                  key={m.label}
                  to={`/explore?mood=${encodeURIComponent(m.label)}`}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-[#FAF6F0] hover:bg-[#1B4332] text-[#1A241E] hover:text-white text-xs font-semibold border border-[#E5D9C8] transition"
                >
                  <span>{m.emoji}</span>
                  {m.label}
                </Link>
              ))}
            </div>
          </div>

          {/* Cooking Time Challenge + Regional India */}
          <div className="rounded-3xl bg-[#FFFDF9] p-6 shadow-[0_6px_28px_-8px_rgba(27,67,50,0.08)] flex flex-col justify-between gap-4">
            <div>
              <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#1B4332]">
                <Timer className="w-4 h-4 text-[#E85D3F]" />
                Cooking Time Challenge
              </div>
              <div className="flex flex-wrap gap-2 mt-2.5">
                <Link
                  to="/explore?timeRange=under15"
                  className="px-3.5 py-1.5 rounded-full bg-[#FCEBE6] hover:bg-[#E85D3F] text-[#D1492D] hover:text-white text-xs font-bold transition"
                >
                  ⚡ 15-Min Sprint
                </Link>
                <Link
                  to="/explore?timeRange=15-30"
                  className="px-3.5 py-1.5 rounded-full bg-[#E6F0EB] hover:bg-[#1B4332] text-[#1B4332] hover:text-white text-xs font-bold transition"
                >
                  🍳 30-Min Weeknight
                </Link>
                <Link
                  to="/explore?leftover=true"
                  className="px-3.5 py-1.5 rounded-full bg-[#FBF2DE] hover:bg-[#E09F3E] text-[#8E5D12] hover:text-white text-xs font-bold transition"
                >
                  ♻️ Leftover Magic
                </Link>
              </div>
            </div>

            <div className="pt-2 border-t border-[#F2EAE0]">
              <div className="flex items-center gap-1.5 text-xs font-bold text-[#5B6860] mb-2">
                <Compass className="w-3.5 h-3.5 text-[#E85D3F]" />
                Regional Indian Explorer
              </div>
              <div className="flex flex-wrap gap-1.5">
                {REGIONAL_INDIAN.map((reg) => (
                  <Link
                    key={reg}
                    to={`/explore?cuisine=Indian&regionalIndian=${encodeURIComponent(reg)}`}
                    className="text-[11px] font-semibold px-2.5 py-1 rounded-full bg-[#FAF6F0] hover:bg-[#EFE7DB] text-[#1B4332]"
                  >
                    {reg}
                  </Link>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {isError && (
        <div className="max-w-3xl mx-auto px-4">
          <div className="rounded-3xl bg-[#FFFDF9] p-8 text-center border border-[#E5D9C8] space-y-3">
            <p className="font-display text-xl font-bold text-[#1B4332]">
              Could not reach the RecipeVerse kitchen API
            </p>
            <p className="text-sm text-[#5B6860]">
              Ensure the backend server is running on port 5000, then retry.
            </p>
            <button
              type="button"
              onClick={() => refetch()}
              className="px-5 py-2.5 rounded-full bg-[#1B4332] text-white text-sm font-semibold"
            >
              Retry Connection
            </button>
          </div>
        </div>
      )}

      {/* POPULAR CATEGORIES */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
        <div className="flex items-end justify-between gap-4">
          <div>
            <span className="text-xs font-bold uppercase tracking-widest text-[#E85D3F]">
              Curated Shelves
            </span>
            <h2 className="font-display text-3xl font-bold text-[#1B4332] mt-1">
              Popular Categories
            </h2>
          </div>
          <Link
            to="/explore"
            className="text-sm font-semibold text-[#1B4332] hover:text-[#E85D3F] inline-flex items-center gap-1"
          >
            View all <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        {isLoading ? (
          <RecipeSkeleton count={3} />
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
            {data?.categories.map((cat) => {
              const paramKey =
                cat.filterType === 'cuisine'
                  ? 'cuisine'
                  : cat.filterType === 'mealType'
                  ? 'mealType'
                  : 'tag';
              return (
                <Link
                  key={cat._id}
                  to={`/explore?${paramKey}=${encodeURIComponent(cat.filterValue)}`}
                  className="group relative rounded-3xl overflow-hidden aspect-[4/5] bg-[#EAE0D2] shadow-sm hover:shadow-xl transition-shadow"
                >
                  <img
                    src={cat.image}
                    alt={cat.name}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#0F291E]/85 via-[#0F291E]/25 to-transparent" />
                  <div className="absolute bottom-3.5 left-3.5 right-3.5 text-white">
                    <p className="font-display text-base font-bold leading-tight">{cat.name}</p>
                    <p className="text-[11px] text-white/80 line-clamp-2 mt-0.5">
                      {cat.description}
                    </p>
                  </div>
                </Link>
              );
            })}
          </div>
        )}
      </section>

      {/* TRENDING RECIPES */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
        <div className="flex items-end justify-between gap-4">
          <div>
            <span className="text-xs font-bold uppercase tracking-widest text-[#E85D3F]">
              Most Cooked This Week
            </span>
            <h2 className="font-display text-3xl font-bold text-[#1B4332] mt-1">
              Trending Recipes
            </h2>
          </div>
          <Link
            to="/explore?sort=popular"
            className="text-sm font-semibold text-[#1B4332] hover:text-[#E85D3F] inline-flex items-center gap-1"
          >
            See all trending <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        {isLoading ? (
          <RecipeSkeleton count={4} />
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {data?.trending.slice(0, 6).map((recipe) => (
              <RecipeCard key={recipe._id} recipe={recipe} />
            ))}
          </div>
        )}
      </section>

      {/* QUICK & EASY MEALS */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
        <div className="flex items-end justify-between gap-4">
          <div>
            <span className="text-xs font-bold uppercase tracking-widest text-[#E85D3F]">
              20 Minutes or Less
            </span>
            <h2 className="font-display text-3xl font-bold text-[#1B4332] mt-1">
              Quick &amp; Easy Meals
            </h2>
          </div>
          <Link
            to="/explore?sort=quickest"
            className="text-sm font-semibold text-[#1B4332] hover:text-[#E85D3F] inline-flex items-center gap-1"
          >
            All quick meals <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        {isLoading ? (
          <RecipeSkeleton count={4} />
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {data?.quickEasy.slice(0, 4).map((recipe) => (
              <RecipeCard key={recipe._id} recipe={recipe} badgeText={`${recipe.totalTime}m`} />
            ))}
          </div>
        )}
      </section>

      {/* INDIAN SPECIAL RECIPES */}
      <section className="bg-[#F2EAE0]/65 py-14">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
          <div className="flex items-end justify-between gap-4">
            <div>
              <span className="text-xs font-bold uppercase tracking-widest text-[#E85D3F]">
                From Kashmir to Kanyakumari
              </span>
              <h2 className="font-display text-3xl font-bold text-[#1B4332] mt-1">
                Indian Special Recipes
              </h2>
            </div>
            <Link
              to="/explore?cuisine=Indian"
              className="text-sm font-semibold text-[#1B4332] hover:text-[#E85D3F] inline-flex items-center gap-1"
            >
              Explore Indian <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          {isLoading ? (
            <RecipeSkeleton count={4} />
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {data?.indianSpecial.slice(0, 6).map((recipe) => (
                <RecipeCard
                  key={recipe._id}
                  recipe={recipe}
                  badgeText={recipe.regionalIndian || 'Indian'}
                />
              ))}
            </div>
          )}
        </div>
      </section>

      {/* CHEF'S RECOMMENDATIONS + VIDEO CLIP SPOTLIGHT */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
        <div className="flex items-end justify-between gap-4">
          <div>
            <span className="text-xs font-bold uppercase tracking-widest text-[#E85D3F]">
              Test Kitchen Picks
            </span>
            <h2 className="font-display text-3xl font-bold text-[#1B4332] mt-1">
              Chef&apos;s Recommendations
            </h2>
          </div>
          <Link
            to="/clips"
            className="text-sm font-semibold text-[#1B4332] hover:text-[#E85D3F] inline-flex items-center gap-1.5"
          >
            <PlaySquare className="w-4 h-4" /> Watch Culinary Clips
          </Link>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <div className="lg:col-span-5">
            {data?.chefPicks?.[0] && (
              <div className="space-y-4">
                <VideoClipPlayer recipe={data.chefPicks[0]} compact />
                <div className="rounded-3xl bg-[#FFFDF9] p-5 border border-[#E5D9C8] flex items-center justify-between gap-4">
                  <div>
                    <span className="text-[11px] font-bold uppercase tracking-wider text-[#E85D3F]">
                      Featured Technique
                    </span>
                    <h3 className="font-display text-lg font-bold text-[#1B4332]">
                      {data.chefPicks[0].videoClip?.title || data.chefPicks[0].title}
                    </h3>
                  </div>
                  <Link
                    to={`/recipes/${data.chefPicks[0].slug}`}
                    className="px-4 py-2 rounded-full bg-[#1B4332] text-white text-xs font-bold shrink-0"
                  >
                    Open Recipe
                  </Link>
                </div>
              </div>
            )}
          </div>

          <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-6">
            {isLoading ? (
              <RecipeSkeleton count={4} />
            ) : (
              data?.chefPicks.slice(0, 4).map((recipe) => (
                <RecipeCard key={recipe._id} recipe={recipe} badgeText="Chef's Pick" />
              ))
            )}
          </div>
        </div>
      </section>

      {/* RECENTLY ADDED RECIPES */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
        <div className="flex items-end justify-between gap-4">
          <div>
            <span className="text-xs font-bold uppercase tracking-widest text-[#E85D3F]">
              Fresh From the Test Kitchen
            </span>
            <h2 className="font-display text-3xl font-bold text-[#1B4332] mt-1">
              Recently Added Recipes
            </h2>
          </div>
          <Link
            to="/explore?sort=recent"
            className="text-sm font-semibold text-[#1B4332] hover:text-[#E85D3F] inline-flex items-center gap-1"
          >
            Browse newest <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        {isLoading ? (
          <RecipeSkeleton count={4} />
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {data?.recentlyAdded.slice(0, 6).map((recipe) => (
              <RecipeCard key={recipe._id} recipe={recipe} />
            ))}
          </div>
        )}
      </section>

      {/* AI CHEF EDITORIAL CALLOUT */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="rounded-[2rem] bg-[#1B4332] text-[#FFFDF9] p-8 sm:p-12 flex flex-col lg:flex-row items-center justify-between gap-8 shadow-2xl shadow-[#1B4332]/20">
          <div className="space-y-3 max-w-2xl">
            <div className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#F4845F]">
              <ChefHat className="w-4 h-4" />
              Always-Available Sous Chef
            </div>
            <h2 className="font-display text-3xl sm:text-4xl font-bold leading-tight">
              Need an egg swap, ₹150 dinner plan, or 2x scaling math?
            </h2>
            <p className="text-[#D6E4DC] text-sm sm:text-base">
              Open the AI Chef Studio or tap the floating assistant anywhere on RecipeVerse AI.
            </p>
          </div>
          <div className="flex flex-wrap gap-3 shrink-0">
            <button
              type="button"
              onClick={() => openChefWithPrompt('Suggest a dinner under ₹150.')}
              className="px-6 py-3.5 rounded-full bg-[#E85D3F] hover:bg-[#D1492D] text-white font-semibold text-sm transition shadow-lg"
            >
              Try: &ldquo;Dinner under ₹150&rdquo;
            </button>
            <Link
              to="/ai-chef"
              className="px-6 py-3.5 rounded-full bg-white/15 hover:bg-white/25 text-white font-semibold text-sm transition"
            >
              Open AI Chef Studio
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
