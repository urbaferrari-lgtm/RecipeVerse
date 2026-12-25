import React, { useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import {
  Heart,
  FolderHeart,
  CalendarDays,
  ShoppingBasket,
  Settings2,
  Plus,
  Trash2,
  Check,
  Clock,
  Sparkles,
  History,
  Eye,
} from 'lucide-react';
import { authApi, cookbookApi, recipesApi, shoppingApi } from '@/lib/api';
import { useAuth } from '@/context/AuthContext';
import { useToast } from '@/context/ToastContext';
import { RecipeCard } from '@/components/recipe/RecipeCard';
import type { DietType, SpiceLevel } from '@/types';

const DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'] as const;
const MEAL_SLOTS = ['Breakfast', 'Lunch', 'Dinner'] as const;
const CATEGORIES = [
  'Produce',
  'Dairy & Paneer',
  'Spices & Masalas',
  'Grains & Lentils',
  'Proteins',
  'Pantry & Oils',
  'Herbs & Garnishes',
];

export function CookbookPage() {
  const { user, setUserData } = useAuth();
  const { showToast } = useToast();
  const [searchParams, setSearchParams] = useSearchParams();
  const activeTab = searchParams.get('tab') || 'saved';

  const setTab = (tab: string) => {
    setSearchParams({ tab });
  };

  const { data: dashboard, refetch: refetchDashboard, isLoading: loadingDash } = useQuery({
    queryKey: ['cookbook-dashboard'],
    queryFn: cookbookApi.getDashboard,
    enabled: Boolean(user),
  });

  const { data: shoppingData, refetch: refetchShopping } = useQuery({
    queryKey: ['shopping-list'],
    queryFn: shoppingApi.getList,
    enabled: Boolean(user),
  });

  const { data: allRecipesData } = useQuery({
    queryKey: ['all-recipes-planner'],
    queryFn: () => recipesApi.list({ limit: 30 }),
    enabled: Boolean(user),
  });

  // Collection creation
  const [newColName, setNewColName] = useState('');
  const [newColDesc, setNewColDesc] = useState('');

  // Shopping manual add
  const [itemName, setItemName] = useState('');
  const [itemQty, setItemQty] = useState('250');
  const [itemUnit, setItemUnit] = useState('g');
  const [itemCategory, setItemCategory] = useState('Produce');

  // Planner selector
  const [planDay, setPlanDay] = useState<string>('Monday');
  const [planMeal, setPlanMeal] = useState<'Breakfast' | 'Lunch' | 'Dinner'>('Dinner');
  const [planRecipeId, setPlanRecipeId] = useState('');

  // Preferences form
  const [prefDiet, setPrefDiet] = useState<string>(user?.dietaryPreferences.diet || 'All');
  const [prefSpice, setPrefSpice] = useState<SpiceLevel>(
    user?.dietaryPreferences.spicePreference || 'Medium'
  );
  const [prefBudget, setPrefBudget] = useState<number>(
    user?.dietaryPreferences.weeklyBudgetInr || 2500
  );
  const [prefBio, setPrefBio] = useState<string>(user?.bio || '');

  const groupedShopping = useMemo(() => {
    const items = shoppingData?.items || [];
    const groups: Record<string, typeof items> = {};
    for (const item of items) {
      const cat = item.category || 'Pantry & Oils';
      if (!groups[cat]) groups[cat] = [];
      groups[cat].push(item);
    }
    return groups;
  }, [shoppingData]);

  if (!user) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-20 text-center space-y-5">
        <div className="w-16 h-16 rounded-3xl bg-[#1B4332] text-[#F4845F] flex items-center justify-center mx-auto shadow-lg">
          <FolderHeart className="w-8 h-8" />
        </div>
        <h1 className="font-display text-3xl sm:text-4xl font-bold text-[#1B4332]">
          Your Personal Cookbook &amp; Meal Planner
        </h1>
        <p className="text-sm sm:text-base text-[#5B6860]">
          Sign in to organize favorite recipes into custom collections, manage your smart shopping
          list, and plan balanced weekly meals.
        </p>
        <Link
          to="/auth"
          className="inline-flex items-center gap-2 px-7 py-3.5 rounded-full bg-[#E85D3F] hover:bg-[#D1492D] text-white font-bold text-sm shadow-lg transition"
        >
          Sign In or Try Demo Cookbook
        </Link>
      </div>
    );
  }

  const handleCreateCollection = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newColName.trim()) return;
    try {
      await cookbookApi.createCollection({ name: newColName.trim(), description: newColDesc.trim() });
      setNewColName('');
      setNewColDesc('');
      showToast('Collection created!');
      refetchDashboard();
    } catch {
      showToast('Could not create collection.', 'error');
    }
  };

  const handleDeleteCollection = async (id: string) => {
    try {
      await cookbookApi.deleteCollection(id);
      showToast('Collection removed.');
      refetchDashboard();
    } catch {
      showToast('Failed to delete collection.', 'error');
    }
  };

  const handleAddShoppingItem = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!itemName.trim()) return;
    try {
      await shoppingApi.addItems([
        {
          name: itemName.trim(),
          quantity: Number(itemQty) || 1,
          unit: itemUnit.trim(),
          category: itemCategory,
        },
      ]);
      setItemName('');
      showToast('Item added to shopping list.');
      refetchShopping();
    } catch {
      showToast('Could not add shopping item.', 'error');
    }
  };

  const handleSaveMealSlot = async (e: React.FormEvent) => {
    e.preventDefault();
    const chosenId = planRecipeId || allRecipesData?.recipes[0]?._id;
    if (!chosenId) return;
    try {
      const res = await cookbookApi.saveMealPlanSlot({
        day: planDay,
        mealType: planMeal,
        recipeId: chosenId,
      });
      showToast(res.message);
      refetchDashboard();
    } catch {
      showToast('Could not save meal plan slot.', 'error');
    }
  };

  const handleSavePreferences = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await authApi.updatePreferences({
        bio: prefBio,
        dietaryPreferences: {
          ...user.dietaryPreferences,
          diet: prefDiet as 'All' | DietType,
          spicePreference: prefSpice,
          weeklyBudgetInr: Number(prefBudget) || 2500,
        },
      });
      setUserData(res.user);
      showToast('Dietary preferences updated!');
    } catch {
      showToast('Could not update preferences.', 'error');
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      {/* Header */}
      <div className="rounded-[2rem] bg-[#1B4332] text-[#FFFDF9] p-7 sm:p-9 flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="space-y-2">
          <span className="text-xs font-bold uppercase tracking-widest text-[#F4845F]">
            Personal Culinary Dashboard
          </span>
          <h1 className="font-display text-3xl sm:text-4xl font-bold">
            {user.name}&apos;s Cookbook
          </h1>
          <p className="text-sm text-[#D6E4DC] max-w-xl">{user.bio}</p>
        </div>

        <div className="grid grid-cols-3 gap-3 text-center shrink-0">
          <div className="rounded-2xl bg-white/10 px-4 py-3">
            <span className="block font-mono text-xl font-bold text-[#F4845F]">
              {dashboard?.favorites.length || 0}
            </span>
            <span className="text-[11px] text-[#D6E4DC]">Favorites</span>
          </div>
          <div className="rounded-2xl bg-white/10 px-4 py-3">
            <span className="block font-mono text-xl font-bold text-[#74C69D]">
              {dashboard?.collections.length || 0}
            </span>
            <span className="text-[11px] text-[#D6E4DC]">Collections</span>
          </div>
          <div className="rounded-2xl bg-white/10 px-4 py-3">
            <span className="block font-mono text-xl font-bold text-white">
              {shoppingData?.items.filter((i) => !i.purchased).length || 0}
            </span>
            <span className="text-[11px] text-[#D6E4DC]">To Buy</span>
          </div>
        </div>
      </div>

      {/* Navigation Tabs */}
      <div className="flex flex-wrap gap-2">
        {[
          { id: 'saved', label: 'Saved & History', icon: Heart },
          { id: 'collections', label: 'Collections', icon: FolderHeart },
          { id: 'planner', label: 'Weekly Meal Planner', icon: CalendarDays },
          { id: 'shopping', label: 'Smart Shopping List', icon: ShoppingBasket },
          { id: 'preferences', label: 'Dietary Preferences', icon: Settings2 },
        ].map((t) => {
          const Icon = t.icon;
          const active = activeTab === t.id;
          return (
            <button
              key={t.id}
              type="button"
              onClick={() => setTab(t.id)}
              className={`px-4 py-2.5 rounded-full text-xs sm:text-sm font-bold inline-flex items-center gap-2 transition ${
                active
                  ? 'bg-[#1B4332] text-white shadow-sm'
                  : 'bg-[#FFFDF9] text-[#2E3B33] border border-[#E5D9C8] hover:bg-[#EFE7DB]'
              }`}
            >
              <Icon className={`w-4 h-4 ${active ? 'text-[#F4845F]' : 'text-[#1B4332]'}`} />
              {t.label}
            </button>
          );
        })}
      </div>

      {/* TAB 1: SAVED, RECENTLY VIEWED & COOKING HISTORY */}
      {activeTab === 'saved' && (
        <div className="space-y-12">
          <section className="space-y-4">
            <h2 className="font-display text-2xl font-bold text-[#1B4332]">Favorite Dishes</h2>
            {loadingDash ? (
              <p className="text-sm text-[#5B6860]">Loading favorites...</p>
            ) : dashboard?.favorites.length ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                {dashboard.favorites.map((rec) => (
                  <RecipeCard
                    key={rec._id}
                    recipe={rec}
                    onFavoriteChange={() => refetchDashboard()}
                  />
                ))}
              </div>
            ) : (
              <div className="rounded-3xl bg-[#FFFDF9] p-8 border border-[#E5D9C8] text-center space-y-2">
                <p className="font-semibold text-[#1B4332]">No favorite dishes saved yet.</p>
                <Link to="/explore" className="text-xs font-bold text-[#E85D3F] hover:underline">
                  Explore recipes and tap the heart icon to save them here →
                </Link>
              </div>
            )}
          </section>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            <section className="rounded-3xl bg-[#FFFDF9] p-6 border border-[#E5D9C8]/80 space-y-4">
              <h3 className="font-display text-xl font-bold text-[#1B4332] inline-flex items-center gap-2">
                <Eye className="w-5 h-5 text-[#E85D3F]" /> Recently Viewed
              </h3>
              {dashboard?.recentlyViewed.length ? (
                <div className="space-y-2.5">
                  {dashboard.recentlyViewed.slice(0, 6).map((item, idx) => (
                    <Link
                      key={idx}
                      to={`/recipes/${item.recipe.slug}`}
                      className="flex items-center gap-3 p-2.5 rounded-2xl bg-[#FAF6F0] hover:bg-[#E6F0EB] transition"
                    >
                      <img
                        src={item.recipe.image}
                        alt={item.recipe.title}
                        className="w-12 h-12 rounded-xl object-cover"
                      />
                      <div className="min-w-0 flex-1">
                        <p className="font-semibold text-sm text-[#1B4332] truncate">
                          {item.recipe.title}
                        </p>
                        <p className="text-xs text-[#5B6860]">
                          {item.recipe.cuisine} · {item.recipe.totalTime} mins
                        </p>
                      </div>
                    </Link>
                  ))}
                </div>
              ) : (
                <p className="text-xs text-[#5B6860]">Open any recipe to track recently viewed dishes.</p>
              )}
            </section>

            <section className="rounded-3xl bg-[#FFFDF9] p-6 border border-[#E5D9C8]/80 space-y-4">
              <h3 className="font-display text-xl font-bold text-[#1B4332] inline-flex items-center gap-2">
                <History className="w-5 h-5 text-[#E85D3F]" /> Cooking History
              </h3>
              {dashboard?.cookingHistory.length ? (
                <div className="space-y-2.5">
                  {dashboard.cookingHistory.slice(0, 6).map((entry, idx) => (
                    <Link
                      key={idx}
                      to={`/recipes/${entry.recipe.slug}`}
                      className="flex items-center justify-between gap-3 p-3 rounded-2xl bg-[#FAF6F0] hover:bg-[#E6F0EB] transition"
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <img
                          src={entry.recipe.image}
                          alt={entry.recipe.title}
                          className="w-12 h-12 rounded-xl object-cover"
                        />
                        <div className="min-w-0">
                          <p className="font-semibold text-sm text-[#1B4332] truncate">
                            {entry.recipe.title}
                          </p>
                          <p className="text-xs text-[#5B6860]">
                            Cooked {new Date(entry.cookedAt).toLocaleDateString()}
                          </p>
                        </div>
                      </div>
                      <span className="font-mono text-xs font-bold text-[#2D6A4F] shrink-0">
                        {entry.durationMinutes}m
                      </span>
                    </Link>
                  ))}
                </div>
              ) : (
                <p className="text-xs text-[#5B6860]">
                  Complete a dish in Interactive Cooking Mode to log your culinary streak!
                </p>
              )}
            </section>
          </div>
        </div>
      )}

      {/* TAB 2: CUSTOM COLLECTIONS */}
      {activeTab === 'collections' && (
        <div className="space-y-8">
          <form
            onSubmit={handleCreateCollection}
            className="rounded-3xl bg-[#FFFDF9] p-6 border border-[#E5D9C8] grid grid-cols-1 md:grid-cols-12 gap-3 items-end"
          >
            <div className="md:col-span-4">
              <label className="block text-xs font-bold text-[#5B6860] mb-1">
                New Collection Name
              </label>
              <input
                type="text"
                value={newColName}
                onChange={(e) => setNewColName(e.target.value)}
                placeholder="e.g., Monsoon Comforts"
                className="w-full px-4 py-2.5 rounded-2xl bg-[#FAF6F0] border border-[#E5D9C8] text-sm"
              />
            </div>
            <div className="md:col-span-6">
              <label className="block text-xs font-bold text-[#5B6860] mb-1">
                Description (optional)
              </label>
              <input
                type="text"
                value={newColDesc}
                onChange={(e) => setNewColDesc(e.target.value)}
                placeholder="Hot chai, crispy snacks, and warm curries"
                className="w-full px-4 py-2.5 rounded-2xl bg-[#FAF6F0] border border-[#E5D9C8] text-sm"
              />
            </div>
            <div className="md:col-span-2">
              <button
                type="submit"
                className="w-full py-2.5 px-4 rounded-2xl bg-[#E85D3F] hover:bg-[#D1492D] text-white text-sm font-bold inline-flex items-center justify-center gap-1.5"
              >
                <Plus className="w-4 h-4" /> Create
              </button>
            </div>
          </form>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {dashboard?.collections.map((col) => (
              <div
                key={col._id}
                className="rounded-3xl bg-[#FFFDF9] p-6 border border-[#E5D9C8]/80 space-y-4 shadow-sm"
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <h3 className="font-display text-xl font-bold text-[#1B4332]">{col.name}</h3>
                    {col.description && (
                      <p className="text-xs text-[#5B6860] mt-0.5">{col.description}</p>
                    )}
                  </div>
                  {!col.isDefault && (
                    <button
                      type="button"
                      onClick={() => handleDeleteCollection(col._id)}
                      className="p-2 rounded-full text-[#86918A] hover:text-[#D1492D] hover:bg-[#FCEBE6]"
                      aria-label="Delete collection"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  )}
                </div>

                {col.recipes.length > 0 ? (
                  <div className="space-y-2">
                    {col.recipes.map((r) => (
                      <div
                        key={r._id}
                        className="flex items-center justify-between gap-3 p-2.5 rounded-2xl bg-[#FAF6F0]"
                      >
                        <Link
                          to={`/recipes/${r.slug}`}
                          className="flex items-center gap-3 min-w-0 flex-1"
                        >
                          <img
                            src={r.image}
                            alt={r.title}
                            className="w-11 h-11 rounded-xl object-cover shrink-0"
                          />
                          <div className="min-w-0">
                            <p className="font-semibold text-sm text-[#1B4332] truncate">
                              {r.title}
                            </p>
                            <p className="text-[11px] text-[#5B6860] flex items-center gap-1">
                              <Clock className="w-3 h-3 text-[#E85D3F]" /> {r.totalTime}m · ~₹
                              {r.costPerServingInr}
                            </p>
                          </div>
                        </Link>
                        <button
                          type="button"
                          onClick={async () => {
                            await cookbookApi.toggleRecipeInCollection(col._id, r._id);
                            refetchDashboard();
                          }}
                          className="text-xs font-semibold text-[#86918A] hover:text-[#D1492D] px-2"
                        >
                          Remove
                        </button>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-xs text-[#6A766E] py-3">
                    Empty collection—open any recipe and click &ldquo;Cookbook&rdquo; to add dishes here.
                  </p>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 3: HEALTHY WEEKLY MEAL PLANNER */}
      {activeTab === 'planner' && (
        <div className="space-y-6">
          <form
            onSubmit={handleSaveMealSlot}
            className="rounded-3xl bg-[#FFFDF9] p-6 border border-[#E5D9C8] grid grid-cols-1 md:grid-cols-12 gap-3 items-end"
          >
            <div className="md:col-span-3">
              <label className="block text-xs font-bold text-[#5B6860] mb-1">Day</label>
              <select
                value={planDay}
                onChange={(e) => setPlanDay(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-2xl bg-[#FAF6F0] border border-[#E5D9C8] text-sm font-semibold"
              >
                {DAYS.map((d) => (
                  <option key={d} value={d}>
                    {d}
                  </option>
                ))}
              </select>
            </div>
            <div className="md:col-span-3">
              <label className="block text-xs font-bold text-[#5B6860] mb-1">Meal Slot</label>
              <select
                value={planMeal}
                onChange={(e) =>
                  setPlanMeal(e.target.value as 'Breakfast' | 'Lunch' | 'Dinner')
                }
                className="w-full px-3.5 py-2.5 rounded-2xl bg-[#FAF6F0] border border-[#E5D9C8] text-sm font-semibold"
              >
                {MEAL_SLOTS.map((m) => (
                  <option key={m} value={m}>
                    {m}
                  </option>
                ))}
              </select>
            </div>
            <div className="md:col-span-4">
              <label className="block text-xs font-bold text-[#5B6860] mb-1">Recipe</label>
              <select
                value={planRecipeId || allRecipesData?.recipes[0]?._id || ''}
                onChange={(e) => setPlanRecipeId(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-2xl bg-[#FAF6F0] border border-[#E5D9C8] text-sm font-semibold"
              >
                {allRecipesData?.recipes.map((r) => (
                  <option key={r._id} value={r._id}>
                    {r.title} ({r.totalTime}m · ~₹{r.costPerServingInr})
                  </option>
                ))}
              </select>
            </div>
            <div className="md:col-span-2">
              <button
                type="submit"
                className="w-full py-2.5 px-4 rounded-2xl bg-[#1B4332] hover:bg-[#23533F] text-white text-sm font-bold"
              >
                Assign Meal
              </button>
            </div>
          </form>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
            {DAYS.map((day) => {
              const slots = (dashboard?.mealPlan || []).filter((s) => s.day === day);
              return (
                <div
                  key={day}
                  className="rounded-3xl bg-[#FFFDF9] p-5 border border-[#E5D9C8]/80 space-y-3"
                >
                  <h3 className="font-display text-lg font-bold text-[#1B4332]">{day}</h3>
                  {MEAL_SLOTS.map((mealType) => {
                    const match = slots.find((s) => s.mealType === mealType);
                    return (
                      <div key={mealType} className="rounded-2xl bg-[#FAF6F0] p-3">
                        <div className="flex items-center justify-between text-[11px] font-bold uppercase text-[#E85D3F]">
                          <span>{mealType}</span>
                          {match && (
                            <button
                              type="button"
                              onClick={async () => {
                                await cookbookApi.removeMealPlanSlot(day, mealType);
                                refetchDashboard();
                              }}
                              className="text-[#86918A] hover:text-[#D1492D]"
                            >
                              Clear
                            </button>
                          )}
                        </div>
                        {match ? (
                          <Link
                            to={`/recipes/${match.recipe.slug}`}
                            className="block mt-1 font-semibold text-xs text-[#1B4332] hover:underline"
                          >
                            {match.recipe.title}
                            <span className="block text-[11px] font-normal text-[#5B6860] mt-0.5">
                              {match.recipe.nutrition.calories} kcal · ~₹
                              {match.recipe.costPerServingInr}
                            </span>
                          </Link>
                        ) : (
                          <p className="text-[11px] text-[#86918A] mt-1">Unplanned</p>
                        )}
                      </div>
                    );
                  })}
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* TAB 4: SMART SHOPPING LIST */}
      {activeTab === 'shopping' && (
        <div className="space-y-6">
          <div className="rounded-3xl bg-[#FFFDF9] p-6 border border-[#E5D9C8] space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="font-display text-2xl font-bold text-[#1B4332]">
                  Smart Shopping List
                </h2>
                <p className="text-xs text-[#5B6860]">
                  Grouped by grocery aisle with Indian measurement units
                </p>
              </div>
              {shoppingData?.items.some((i) => i.purchased) && (
                <button
                  type="button"
                  onClick={async () => {
                    await shoppingApi.clearCompleted();
                    showToast('Cleared purchased items.');
                    refetchShopping();
                  }}
                  className="px-4 py-2 rounded-full bg-[#FCEBE6] text-[#D1492D] text-xs font-bold"
                >
                  Clear Completed Items
                </button>
              )}
            </div>

            <form
              onSubmit={handleAddShoppingItem}
              className="grid grid-cols-1 sm:grid-cols-12 gap-2.5 pt-2"
            >
              <input
                type="text"
                value={itemName}
                onChange={(e) => setItemName(e.target.value)}
                placeholder="Add item (e.g., Fresh Paneer, Coriander)..."
                className="sm:col-span-5 px-4 py-2.5 rounded-2xl bg-[#FAF6F0] border border-[#E5D9C8] text-sm"
              />
              <input
                type="number"
                step="any"
                value={itemQty}
                onChange={(e) => setItemQty(e.target.value)}
                className="sm:col-span-2 px-3 py-2.5 rounded-2xl bg-[#FAF6F0] border border-[#E5D9C8] text-sm font-mono"
              />
              <select
                value={itemUnit}
                onChange={(e) => setItemUnit(e.target.value)}
                className="sm:col-span-2 px-3 py-2.5 rounded-2xl bg-[#FAF6F0] border border-[#E5D9C8] text-sm"
              >
                <option value="g">g</option>
                <option value="kg">kg</option>
                <option value="ml">ml</option>
                <option value="pcs">pcs</option>
                <option value="cup">cup</option>
                <option value="tbsp">tbsp</option>
                <option value="pack">pack</option>
              </select>
              <select
                value={itemCategory}
                onChange={(e) => setItemCategory(e.target.value)}
                className="sm:col-span-2 px-3 py-2.5 rounded-2xl bg-[#FAF6F0] border border-[#E5D9C8] text-xs font-semibold"
              >
                {CATEGORIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
              <button
                type="submit"
                className="sm:col-span-1 py-2.5 rounded-2xl bg-[#1B4332] text-white font-bold text-sm flex items-center justify-center"
                aria-label="Add shopping item"
              >
                <Plus className="w-4 h-4" />
              </button>
            </form>
          </div>

          {Object.keys(groupedShopping).length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {Object.entries(groupedShopping).map(([category, items]) => (
                <div
                  key={category}
                  className="rounded-3xl bg-[#FFFDF9] p-6 border border-[#E5D9C8]/80 space-y-3"
                >
                  <h3 className="font-display text-lg font-bold text-[#1B4332] border-b border-[#F2EAE0] pb-2">
                    {category}
                  </h3>
                  <ul className="space-y-2">
                    {items.map((item) => (
                      <li
                        key={item._id}
                        className="flex items-center justify-between gap-3 p-2.5 rounded-2xl bg-[#FAF6F0]"
                      >
                        <button
                          type="button"
                          onClick={async () => {
                            await shoppingApi.updateItem(item._id, { purchased: !item.purchased });
                            refetchShopping();
                          }}
                          className="flex items-center gap-3 text-left flex-1 min-w-0"
                        >
                          <span
                            className={`w-5 h-5 rounded-md border flex items-center justify-center shrink-0 ${
                              item.purchased
                                ? 'bg-[#1B4332] border-[#1B4332] text-white'
                                : 'bg-white border-[#CBBBA6]'
                            }`}
                          >
                            {item.purchased && <Check className="w-3.5 h-3.5" />}
                          </span>
                          <span
                            className={`text-sm truncate ${
                              item.purchased ? 'line-through text-[#86918A]' : 'text-[#1A241E]'
                            }`}
                          >
                            {item.name}
                          </span>
                        </button>

                        <div className="flex items-center gap-2 shrink-0">
                          <input
                            type="number"
                            step="any"
                            defaultValue={item.quantity}
                            onBlur={async (e) => {
                              const val = Number(e.target.value);
                              if (val > 0 && val !== item.quantity) {
                                await shoppingApi.updateItem(item._id, { quantity: val });
                                refetchShopping();
                              }
                            }}
                            className="w-16 px-2 py-1 rounded-lg bg-white border border-[#E5D9C8] text-xs font-mono text-center"
                          />
                          <span className="text-xs font-mono text-[#5B6860] w-9">
                            {item.unit}
                          </span>
                          <button
                            type="button"
                            onClick={async () => {
                              await shoppingApi.removeItem(item._id);
                              refetchShopping();
                            }}
                            className="p-1.5 text-[#86918A] hover:text-[#D1492D]"
                            aria-label="Remove item"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          ) : (
            <div className="rounded-3xl bg-[#FFFDF9] p-10 text-center border border-[#E5D9C8] space-y-2">
              <Sparkles className="w-8 h-8 text-[#E85D3F] mx-auto" />
              <p className="font-display text-xl font-bold text-[#1B4332]">
                Your shopping basket is clear!
              </p>
              <p className="text-xs text-[#5B6860]">
                Open any recipe and click &ldquo;Add All Ingredients to Shopping List&rdquo; or add
                groceries above.
              </p>
            </div>
          )}
        </div>
      )}

      {/* TAB 5: PERSONAL DIETARY PREFERENCES */}
      {activeTab === 'preferences' && (
        <form
          onSubmit={handleSavePreferences}
          className="max-w-2xl rounded-3xl bg-[#FFFDF9] p-7 border border-[#E5D9C8] space-y-5"
        >
          <h2 className="font-display text-2xl font-bold text-[#1B4332]">
            Personal Dietary Profile
          </h2>

          <div>
            <label className="block text-xs font-bold uppercase text-[#5B6860] mb-1.5">
              Bio / Cooking Goal
            </label>
            <textarea
              rows={2}
              value={prefBio}
              onChange={(e) => setPrefBio(e.target.value)}
              className="w-full p-3 rounded-2xl bg-[#FAF6F0] border border-[#E5D9C8] text-sm"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-bold uppercase text-[#5B6860] mb-1.5">
                Preferred Diet
              </label>
              <select
                value={prefDiet}
                onChange={(e) => setPrefDiet(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-2xl bg-[#FAF6F0] border border-[#E5D9C8] text-sm font-semibold"
              >
                <option value="All">All</option>
                <option value="Vegetarian">Vegetarian</option>
                <option value="Vegan">Vegan</option>
                <option value="Eggless">Eggless</option>
                <option value="Non-Vegetarian">Non-Vegetarian</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold uppercase text-[#5B6860] mb-1.5">
                Spice Level
              </label>
              <select
                value={prefSpice}
                onChange={(e) => setPrefSpice(e.target.value as SpiceLevel)}
                className="w-full px-3.5 py-2.5 rounded-2xl bg-[#FAF6F0] border border-[#E5D9C8] text-sm font-semibold"
              >
                <option value="Mild">Mild</option>
                <option value="Medium">Medium</option>
                <option value="Spicy">Spicy</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold uppercase text-[#5B6860] mb-1.5">
                Weekly Budget (₹)
              </label>
              <input
                type="number"
                value={prefBudget}
                onChange={(e) => setPrefBudget(Number(e.target.value))}
                className="w-full px-3.5 py-2.5 rounded-2xl bg-[#FAF6F0] border border-[#E5D9C8] text-sm font-mono"
              />
            </div>
          </div>

          <button
            type="submit"
            className="px-6 py-3 rounded-full bg-[#1B4332] hover:bg-[#23533F] text-white text-sm font-bold transition"
          >
            Save Preferences
          </button>
        </form>
      )}
    </div>
  );
}
