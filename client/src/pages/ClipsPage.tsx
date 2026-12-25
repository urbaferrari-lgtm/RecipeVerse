import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { PlaySquare, Clock, ArrowRight } from 'lucide-react';
import { recipesApi } from '@/lib/api';
import { VideoClipPlayer } from '@/components/recipe/VideoClipPlayer';
import { VegIndicator } from '@/components/recipe/VegIndicator';

export function ClipsPage() {
  const [cuisineFilter, setCuisineFilter] = useState('All');

  const { data, isLoading } = useQuery({
    queryKey: ['clips-recipes', cuisineFilter],
    queryFn: () =>
      recipesApi.list({
        cuisine: cuisineFilter !== 'All' ? cuisineFilter : undefined,
        limit: 18,
      }),
  });

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-widest text-[#E85D3F]">
            <PlaySquare className="w-4 h-4" /> Interactive Culinary Reels
          </span>
          <h1 className="font-display text-3xl sm:text-4xl font-bold text-[#1B4332] mt-1">
            Recipe Video Clips &amp; Tutorials
          </h1>
          <p className="text-sm text-[#5B6860] mt-1">
            Short step-by-step technique previews with audio walkthroughs and instant recipe links.
          </p>
        </div>

        <div className="flex flex-wrap gap-1.5">
          {['All', 'Indian', 'Italian', 'Thai', 'Chinese', 'Japanese'].map((c) => (
            <button
              key={c}
              type="button"
              onClick={() => setCuisineFilter(c)}
              className={`px-3.5 py-2 rounded-full text-xs font-bold transition ${
                cuisineFilter === c
                  ? 'bg-[#1B4332] text-white'
                  : 'bg-[#FFFDF9] border border-[#E5D9C8] text-[#1B4332]'
              }`}
            >
              {c}
            </button>
          ))}
        </div>
      </div>

      {isLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="h-80 rounded-3xl bg-[#EAE0D2] animate-pulse" />
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          {data?.recipes.slice(0, 8).map((recipe) => (
            <div
              key={recipe._id}
              className="rounded-3xl bg-[#FFFDF9] p-4 border border-[#E5D9C8]/80 shadow-sm space-y-4"
            >
              <VideoClipPlayer recipe={recipe} compact />
              <div className="px-2 pb-1 flex items-center justify-between gap-4">
                <div className="min-w-0">
                  <div className="flex items-center gap-2 mb-1">
                    <VegIndicator isVeg={recipe.isVeg} />
                    <span className="text-xs font-semibold text-[#5B6860]">
                      {recipe.cuisine}
                    </span>
                    <span className="inline-flex items-center gap-1 text-xs text-[#E85D3F] font-semibold">
                      <Clock className="w-3 h-3" /> {recipe.totalTime}m
                    </span>
                  </div>
                  <h2 className="font-display text-xl font-bold text-[#1B4332] truncate">
                    {recipe.videoClip?.title || recipe.title}
                  </h2>
                </div>
                <Link
                  to={`/recipes/${recipe.slug}`}
                  className="px-4 py-2.5 rounded-full bg-[#1B4332] hover:bg-[#23533F] text-white text-xs font-bold inline-flex items-center gap-1 shrink-0 transition"
                >
                  Full Recipe <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
