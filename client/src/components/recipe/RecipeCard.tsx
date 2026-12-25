import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Clock, Heart, Star, Flame } from 'lucide-react';
import type { Recipe } from '@/types';
import { VegIndicator } from './VegIndicator';
import { cookbookApi } from '@/lib/api';
import { useAuth } from '@/context/AuthContext';
import { useToast } from '@/context/ToastContext';

interface RecipeCardProps {
  recipe: Recipe;
  onFavoriteChange?: (recipeId: string, isFavorited: boolean) => void;
  badgeText?: string;
}

export function RecipeCard({ recipe, onFavoriteChange, badgeText }: RecipeCardProps) {
  const { user } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();
  const [favorited, setFavorited] = useState(Boolean(recipe.isFavorited));
  const [busy, setBusy] = useState(false);

  const handleFavorite = async (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();

    if (!user) {
      showToast('Sign in to save favorites to your personal cookbook.', 'info');
      navigate('/auth');
      return;
    }

    if (busy) return;
    setBusy(true);
    const optimistic = !favorited;
    setFavorited(optimistic);
    try {
      const res = await cookbookApi.toggleFavorite(recipe._id);
      setFavorited(res.isFavorited);
      onFavoriteChange?.(recipe._id, res.isFavorited);
      showToast(res.message, 'success');
    } catch {
      setFavorited(!optimistic);
      showToast('Could not update favorite right now.', 'error');
    } finally {
      setBusy(false);
    }
  };

  return (
    <motion.article
      whileHover={{ y: -4 }}
      transition={{ duration: 0.22, ease: 'easeOut' }}
      className="group relative flex flex-col rounded-3xl bg-[#FFFDF9] shadow-[0_6px_28px_-8px_rgba(27,67,50,0.09)] hover:shadow-[0_18px_40px_-12px_rgba(27,67,50,0.16)] overflow-hidden transition-shadow"
    >
      <Link to={`/recipes/${recipe.slug}`} className="flex flex-col flex-1">
        <div className="relative aspect-[4/3] overflow-hidden bg-[#F2EAE0]">
          <img
            src={recipe.image}
            alt={recipe.title}
            loading="lazy"
            className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/45 via-transparent to-black/10" />

          {/* Top Left Veg & Optional Badge */}
          <div className="absolute top-3 left-3 flex items-center gap-2">
            <div className="px-2 py-1 rounded-full bg-[#FFFDF9]/92 backdrop-blur-sm shadow-sm flex items-center gap-1.5">
              <VegIndicator isVeg={recipe.isVeg} dietType={recipe.dietType} />
              <span className="text-[11px] font-semibold text-[#1A241E]">{recipe.cuisine}</span>
            </div>
            {badgeText && (
              <span className="px-2.5 py-1 rounded-full bg-[#E85D3F] text-white text-[11px] font-bold tracking-wide shadow-sm">
                {badgeText}
              </span>
            )}
          </div>

          {/* Top Right Favorite Heart */}
          <button
            type="button"
            onClick={handleFavorite}
            aria-label={favorited ? 'Remove from favorites' : 'Save to favorites'}
            className="absolute top-3 right-3 w-9 h-9 rounded-full bg-[#FFFDF9]/90 backdrop-blur-sm flex items-center justify-center shadow-sm hover:scale-110 active:scale-95 transition"
          >
            <Heart
              className={`w-4 h-4 transition-colors ${
                favorited ? 'fill-[#E85D3F] text-[#E85D3F]' : 'text-[#1B4332]'
              }`}
            />
          </button>

          {/* Bottom Time & Rating overlay */}
          <div className="absolute bottom-3 left-3 right-3 flex items-center justify-between text-white">
            <span className="inline-flex items-center gap-1 text-xs font-semibold bg-black/45 backdrop-blur-md px-2.5 py-1 rounded-full">
              <Clock className="w-3.5 h-3.5 text-[#F4845F]" />
              {recipe.totalTime} min
            </span>
            <span className="inline-flex items-center gap-1 text-xs font-semibold bg-black/45 backdrop-blur-md px-2.5 py-1 rounded-full">
              <Star className="w-3.5 h-3.5 fill-[#E09F3E] text-[#E09F3E]" />
              {recipe.averageRating.toFixed(1)}
            </span>
          </div>
        </div>

        <div className="p-4 sm:p-5 flex flex-col flex-1 justify-between gap-3">
          <div>
            <h3 className="font-display text-lg font-bold text-[#1A241E] leading-snug group-hover:text-[#1B4332] transition-colors line-clamp-2">
              {recipe.title}
            </h3>
            <p className="mt-1 text-xs text-[#5B6860] line-clamp-2 leading-relaxed">
              {recipe.subtitle || recipe.description}
            </p>
          </div>

          <div className="flex items-center justify-between pt-2 border-t border-[#F2EAE0] text-xs">
            <div className="flex items-center gap-2">
              <span
                className={`px-2.5 py-0.5 rounded-full font-semibold ${
                  recipe.difficulty === 'Easy'
                    ? 'bg-[#E6F0EB] text-[#1B4332]'
                    : recipe.difficulty === 'Medium'
                    ? 'bg-[#FBF2DE] text-[#8E5D12]'
                    : 'bg-[#FCEBE6] text-[#B8391E]'
                }`}
              >
                {recipe.difficulty}
              </span>
              <span className="inline-flex items-center gap-0.5 text-[#5B6860]">
                <Flame className="w-3.5 h-3.5 text-[#E85D3F]" />
                {recipe.nutrition.calories} kcal
              </span>
            </div>
            <span className="font-mono font-semibold text-[#1B4332]">
              ~₹{recipe.costPerServingInr}/srv
            </span>
          </div>
        </div>
      </Link>
    </motion.article>
  );
}
