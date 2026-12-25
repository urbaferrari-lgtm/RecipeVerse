import React, { useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import {
  Search,
  SlidersHorizontal,
  X,
  RotateCcw,
  ChevronLeft,
  ChevronRight,
  Sparkles,
} from 'lucide-react';
import { recipesApi } from '@/lib/api';
import { RecipeCard } from '@/components/recipe/RecipeCard';
import { RecipeSkeleton } from '@/components/recipe/RecipeSkeleton';

const DIETS = ['All', 'Vegetarian', 'Non-Vegetarian', 'Vegan', 'Eggless'];
const CUISINES = ['All', 'Indian', 'Italian', 'Chinese', 'Mexican', 'Japanese', 'Continental', 'Thai'];
const MEAL_TYPES = ['All', 'Breakfast', 'Lunch', 'Dinner', 'Snacks', 'Desserts', 'Drinks'];
const TIME_RANGES = [
  { label: 'Any Time', value: '' },
  { label: 'Under 15 mins', value: 'under15' },
  { label: '15–30 mins', value: '15-30' },
  { label: '30–60 mins', value: '30-60' },
  { label: 'Above 60 mins', value: 'over60' },
];
const DIFFICULTIES = ['All', 'Easy', 'Medium', 'Hard'];
const SPICE_LEVELS = ['All', 'Mild', 'Medium', 'Spicy'];
const SORTS = [
  { label: 'Most Popular', value: 'popular' },
  { label: 'Highest Rated', value: 'rating' },
  { label: 'Recently Added', value: 'recent' },
  { label: 'Quickest First', value: 'quickest' },
];

export function ExplorePage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);

  const filters = useMemo(
    () => ({
      q: searchParams.get('q') || '',
      diet: searchParams.get('diet') || 'All',
      cuisine: searchParams.get('cuisine') || 'All',
      regionalIndian: searchParams.get('regionalIndian') || '',
      mealType: searchParams.get('mealType') || 'All',
      timeRange: searchParams.get('timeRange') || '',
      difficulty: searchParams.get('difficulty') || 'All',
      spiceLevel: searchParams.get('spiceLevel') || 'All',
      maxCalories: searchParams.get('maxCalories') || '',
      minProtein: searchParams.get('minProtein') || '',
      maxBudget: searchParams.get('maxBudget') || '',
      minRating: searchParams.get('minRating') || '',
      tag: searchParams.get('tag') || '',
      mood: searchParams.get('mood') || '',
      leftover: searchParams.get('leftover') || '',
      sort: searchParams.get('sort') || 'popular',
      page: Number(searchParams.get('page') || 1),
    }),
    [searchParams]
  );

  const updateFilter = (key: string, value: string | number) => {
    const next = new URLSearchParams(searchParams);
    if (!value || value === 'All') {
      next.delete(key);
    } else {
      next.set(key, String(value));
    }
    if (key !== 'page') next.delete('page');
    setSearchParams(next);
  };

  const resetAll = () => {
    setSearchParams({});
  };

  const { data, isLoading } = useQuery({
    queryKey: ['recipes', filters],
    queryFn: () =>
      recipesApi.list({
        q: filters.q || undefined,
        diet: filters.diet !== 'All' ? filters.diet : undefined,
        cuisine: filters.cuisine !== 'All' ? filters.cuisine : undefined,
        regionalIndian: filters.regionalIndian || undefined,
        mealType: filters.mealType !== 'All' ? filters.mealType : undefined,
        timeRange: filters.timeRange || undefined,
        difficulty: filters.difficulty !== 'All' ? filters.difficulty : undefined,
        spiceLevel: filters.spiceLevel !== 'All' ? filters.spiceLevel : undefined,
        maxCalories: filters.maxCalories || undefined,
        minProtein: filters.minProtein || undefined,
        maxBudget: filters.maxBudget || undefined,
        minRating: filters.minRating || undefined,
        tag: filters.tag || undefined,
        mood: filters.mood || undefined,
        leftover: filters.leftover || undefined,
        sort: filters.sort,
        page: filters.page,
        limit: 9,
      }),
  });

  const FilterPanel = () => (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="font-display text-lg font-bold text-[#1B4332]">Filter Recipes</h2>
        <button
          type="button"
          onClick={resetAll}
          className="text-xs font-semibold text-[#E85D3F] hover:underline inline-flex items-center gap-1"
        >
          <RotateCcw className="w-3.5 h-3.5" /> Reset
        </button>
      </div>

      {/* Diet */}
      <div>
        <label className="block text-xs font-bold uppercase tracking-wider text-[#5B6860] mb-2">
          Diet
        </label>
        <div className="flex flex-wrap gap-1.5">
          {DIETS.map((d) => (
            <button
              key={d}
              type="button"
              onClick={() => updateFilter('diet', d)}
              className={`px-3 py-1.5 rounded-full text-xs font-semibold transition ${
                filters.diet === d
                  ? 'bg-[#1B4332] text-white'
                  : 'bg-[#FAF6F0] text-[#2E3B33] hover:bg-[#EFE7DB]'
              }`}
            >
              {d}
            </button>
          ))}
        </div>
      </div>

      {/* Cuisine */}
      <div>
        <label className="block text-xs font-bold uppercase tracking-wider text-[#5B6860] mb-2">
          Cuisine
        </label>
        <select
          value={filters.cuisine}
          onChange={(e) => updateFilter('cuisine', e.target.value)}
          className="w-full px-3.5 py-2.5 rounded-2xl bg-[#FAF6F0] border border-[#E5D9C8] text-sm font-medium text-[#1A241E]"
        >
          {CUISINES.map((c) => (
            <option key={c} value={c}>
              {c}
            </option>
          ))}
        </select>
      </div>

      {/* Meal Type */}
      <div>
        <label className="block text-xs font-bold uppercase tracking-wider text-[#5B6860] mb-2">
          Meal Type
        </label>
        <div className="flex flex-wrap gap-1.5">
          {MEAL_TYPES.map((m) => (
            <button
              key={m}
              type="button"
              onClick={() => updateFilter('mealType', m)}
              className={`px-3 py-1.5 rounded-full text-xs font-semibold transition ${
                filters.mealType === m
                  ? 'bg-[#E85D3F] text-white'
                  : 'bg-[#FAF6F0] text-[#2E3B33] hover:bg-[#EFE7DB]'
              }`}
            >
              {m}
            </button>
          ))}
        </div>
      </div>

      {/* Cooking Time */}
      <div>
        <label className="block text-xs font-bold uppercase tracking-wider text-[#5B6860] mb-2">
          Cooking Time
        </label>
        <select
          value={filters.timeRange}
          onChange={(e) => updateFilter('timeRange', e.target.value)}
          className="w-full px-3.5 py-2.5 rounded-2xl bg-[#FAF6F0] border border-[#E5D9C8] text-sm font-medium"
        >
          {TIME_RANGES.map((t) => (
            <option key={t.value} value={t.value}>
              {t.label}
            </option>
          ))}
        </select>
      </div>

      {/* Difficulty & Spice */}
      <div className="grid grid-cols-2 gap-3">
        <div>
          <label className="block text-xs font-bold uppercase tracking-wider text-[#5B6860] mb-2">
            Difficulty
          </label>
          <select
            value={filters.difficulty}
            onChange={(e) => updateFilter('difficulty', e.target.value)}
            className="w-full px-3 py-2 rounded-2xl bg-[#FAF6F0] border border-[#E5D9C8] text-xs font-semibold"
          >
            {DIFFICULTIES.map((d) => (
              <option key={d} value={d}>
                {d}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-xs font-bold uppercase tracking-wider text-[#5B6860] mb-2">
            Spice Level
          </label>
          <select
            value={filters.spiceLevel}
            onChange={(e) => updateFilter('spiceLevel', e.target.value)}
            className="w-full px-3 py-2 rounded-2xl bg-[#FAF6F0] border border-[#E5D9C8] text-xs font-semibold"
          >
            {SPICE_LEVELS.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Nutrition, Budget & Rating */}
      <div className="space-y-3 pt-2 border-t border-[#F2EAE0]">
        <div>
          <div className="flex justify-between text-xs font-semibold text-[#5B6860] mb-1">
            <span>Max Budget / Serving</span>
            <span className="font-mono text-[#1B4332]">
              {filters.maxBudget ? `≤ ₹${filters.maxBudget}` : 'Any'}
            </span>
          </div>
          <input
            type="range"
            min={30}
            max={250}
            step={10}
            value={filters.maxBudget || 250}
            onChange={(e) =>
              updateFilter('maxBudget', Number(e.target.value) >= 250 ? '' : e.target.value)
            }
            className="w-full accent-[#E85D3F]"
          />
        </div>

        <div>
          <div className="flex justify-between text-xs font-semibold text-[#5B6860] mb-1">
            <span>Max Calories</span>
            <span className="font-mono text-[#1B4332]">
              {filters.maxCalories ? `≤ ${filters.maxCalories} kcal` : 'Any'}
            </span>
          </div>
          <input
            type="range"
            min={150}
            max={600}
            step={25}
            value={filters.maxCalories || 600}
            onChange={(e) =>
              updateFilter('maxCalories', Number(e.target.value) >= 600 ? '' : e.target.value)
            }
            className="w-full accent-[#1B4332]"
          />
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="block text-[11px] font-bold uppercase text-[#5B6860] mb-1">
              Min Protein
            </label>
            <select
              value={filters.minProtein}
              onChange={(e) => updateFilter('minProtein', e.target.value)}
              className="w-full px-3 py-2 rounded-xl bg-[#FAF6F0] border border-[#E5D9C8] text-xs font-semibold"
            >
              <option value="">Any</option>
              <option value="12">12g+</option>
              <option value="15">15g+</option>
              <option value="20">20g+</option>
            </select>
          </div>
          <div>
            <label className="block text-[11px] font-bold uppercase text-[#5B6860] mb-1">
              Min Rating
            </label>
            <select
              value={filters.minRating}
              onChange={(e) => updateFilter('minRating', e.target.value)}
              className="w-full px-3 py-2 rounded-xl bg-[#FAF6F0] border border-[#E5D9C8] text-xs font-semibold"
            >
              <option value="">Any</option>
              <option value="4.5">4.5★ &amp; up</option>
              <option value="4.8">4.8★ &amp; up</option>
            </select>
          </div>
        </div>
      </div>
    </div>
  );

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      {/* Page Header & Search + Sort */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <span className="text-xs font-bold uppercase tracking-widest text-[#E85D3F]">
            Curated Culinary Library
          </span>
          <h1 className="font-display text-3xl sm:text-4xl font-bold text-[#1B4332] mt-1">
            Explore Recipes
          </h1>
          {(filters.mood || filters.regionalIndian || filters.leftover) && (
            <div className="flex flex-wrap gap-2 mt-2">
              {filters.mood && (
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#E6F0EB] text-[#1B4332] text-xs font-bold">
                  Mood: {filters.mood}
                  <button type="button" onClick={() => updateFilter('mood', '')}>
                    <X className="w-3 h-3" />
                  </button>
                </span>
              )}
              {filters.regionalIndian && (
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#FCEBE6] text-[#D1492D] text-xs font-bold">
                  Region: {filters.regionalIndian}
                  <button type="button" onClick={() => updateFilter('regionalIndian', '')}>
                    <X className="w-3 h-3" />
                  </button>
                </span>
              )}
              {filters.leftover === 'true' && (
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#FBF2DE] text-[#8E5D12] text-xs font-bold">
                  Leftover Magic
                  <button type="button" onClick={() => updateFilter('leftover', '')}>
                    <X className="w-3 h-3" />
                  </button>
                </span>
              )}
            </div>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="relative flex-1 sm:w-64">
            <Search className="w-4 h-4 text-[#6A766E] absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={filters.q}
              onChange={(e) => updateFilter('q', e.target.value)}
              placeholder="Search dishes, ingredients..."
              className="w-full pl-10 pr-4 py-2.5 rounded-full bg-[#FFFDF9] border border-[#E5D9C8] text-sm focus:outline-none focus:border-[#1B4332]"
            />
          </div>

          <select
            value={filters.sort}
            onChange={(e) => updateFilter('sort', e.target.value)}
            aria-label="Sort recipes"
            className="px-4 py-2.5 rounded-full bg-[#FFFDF9] border border-[#E5D9C8] text-sm font-semibold text-[#1B4332]"
          >
            {SORTS.map((s) => (
              <option key={s.value} value={s.value}>
                {s.label}
              </option>
            ))}
          </select>

          <button
            type="button"
            onClick={() => setMobileFiltersOpen(true)}
            className="lg:hidden inline-flex items-center gap-2 px-4 py-2.5 rounded-full bg-[#1B4332] text-white text-sm font-semibold"
          >
            <SlidersHorizontal className="w-4 h-4" />
            Filters
          </button>
        </div>
      </div>

      {/* Main Grid: Desktop Sidebar + Results */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <aside className="hidden lg:block lg:col-span-3 rounded-3xl bg-[#FFFDF9] p-6 shadow-[0_6px_28px_-8px_rgba(27,67,50,0.08)] sticky top-24">
          <FilterPanel />
        </aside>

        <div className="lg:col-span-9 space-y-6">
          <div className="flex items-center justify-between text-xs font-semibold text-[#5B6860]">
            <span>
              {data ? `${data.pagination.total} recipe${data.pagination.total === 1 ? '' : 's'} found` : 'Loading recipes...'}
            </span>
          </div>

          {isLoading ? (
            <RecipeSkeleton count={6} />
          ) : data && data.recipes.length > 0 ? (
            <>
              <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-6">
                {data.recipes.map((recipe) => (
                  <RecipeCard key={recipe._id} recipe={recipe} />
                ))}
              </div>

              {/* Pagination */}
              {data.pagination.totalPages > 1 && (
                <div className="flex items-center justify-center gap-2 pt-4">
                  <button
                    type="button"
                    disabled={filters.page <= 1}
                    onClick={() => updateFilter('page', filters.page - 1)}
                    className="p-2.5 rounded-full bg-[#FFFDF9] border border-[#E5D9C8] disabled:opacity-40 hover:bg-[#EFE7DB]"
                  >
                    <ChevronLeft className="w-4 h-4" />
                  </button>
                  <span className="px-4 py-2 rounded-full bg-[#FFFDF9] border border-[#E5D9C8] text-xs font-bold text-[#1B4332]">
                    Page {data.pagination.page} of {data.pagination.totalPages}
                  </span>
                  <button
                    type="button"
                    disabled={filters.page >= data.pagination.totalPages}
                    onClick={() => updateFilter('page', filters.page + 1)}
                    className="p-2.5 rounded-full bg-[#FFFDF9] border border-[#E5D9C8] disabled:opacity-40 hover:bg-[#EFE7DB]"
                  >
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </div>
              )}
            </>
          ) : (
            <div className="rounded-3xl bg-[#FFFDF9] p-12 text-center border border-[#E5D9C8] space-y-4">
              <Sparkles className="w-10 h-10 text-[#E85D3F] mx-auto" />
              <h3 className="font-display text-2xl font-bold text-[#1B4332]">
                No recipes match those exact filters
              </h3>
              <p className="text-sm text-[#5B6860] max-w-md mx-auto">
                Try loosening the calorie or budget cap, or reset all filters to discover the full
                RecipeVerse kitchen.
              </p>
              <button
                type="button"
                onClick={resetAll}
                className="px-6 py-2.5 rounded-full bg-[#1B4332] text-white text-sm font-semibold"
              >
                Reset Filters
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Mobile Responsive Filter Drawer */}
      {mobileFiltersOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="flex-1 bg-black/40 backdrop-blur-sm"
            onClick={() => setMobileFiltersOpen(false)}
          />
          <div className="w-80 max-w-[85vw] bg-[#FFFDF9] h-full overflow-y-auto p-6 shadow-2xl">
            <div className="flex justify-end mb-2">
              <button
                type="button"
                onClick={() => setMobileFiltersOpen(false)}
                className="p-2 rounded-full bg-[#FAF6F0]"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <FilterPanel />
          </div>
        </div>
      )}
    </div>
  );
}
