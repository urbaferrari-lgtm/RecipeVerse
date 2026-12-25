import React from 'react';
import { Link } from 'react-router-dom';
import { ChefHat, Sparkles, Refrigerator, BookMarked, PlaySquare } from 'lucide-react';

export function Footer() {
  return (
    <footer className="mt-20 bg-[#1B4332] text-[#FAF6F0]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-10">
          <div className="md:col-span-2 space-y-4">
            <Link to="/" className="inline-flex items-center gap-2.5">
              <span className="w-10 h-10 rounded-2xl bg-[#FFFDF9] text-[#1B4332] flex items-center justify-center">
                <ChefHat className="w-5 h-5 text-[#E85D3F]" />
              </span>
              <span className="font-display text-2xl font-bold text-[#FFFDF9]">
                RecipeVerse <span className="text-[#F4845F]">AI</span>
              </span>
            </Link>
            <p className="text-sm text-[#D6E4DC] max-w-md leading-relaxed">
              An editorial culinary platform powered by smart ingredient matching, an always-ready
              AI Chef, step-by-step interactive cooking timers, and budget-aware meal planning.
            </p>
            <p className="text-xs text-[#9BB8A8]">
              Note: Nutritional macros and INR (₹) cost breakdowns are thoughtfully calculated
              culinary estimates and may vary by brand and local market prices.
            </p>
          </div>

          <div>
            <h4 className="font-display text-base font-bold text-white mb-4">Discover</h4>
            <ul className="space-y-2.5 text-sm text-[#D6E4DC]">
              <li>
                <Link to="/explore" className="hover:text-[#F4845F] transition">
                  Explore All Recipes
                </Link>
              </li>
              <li>
                <Link to="/fridge" className="hover:text-[#F4845F] transition inline-flex items-center gap-1.5">
                  <Refrigerator className="w-3.5 h-3.5" /> What&apos;s in My Fridge
                </Link>
              </li>
              <li>
                <Link to="/clips" className="hover:text-[#F4845F] transition inline-flex items-center gap-1.5">
                  <PlaySquare className="w-3.5 h-3.5" /> Recipe Video Clips
                </Link>
              </li>
              <li>
                <Link to="/explore?cuisine=Indian" className="hover:text-[#F4845F] transition">
                  Regional Indian Explorer
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h4 className="font-display text-base font-bold text-white mb-4">Kitchen Tools</h4>
            <ul className="space-y-2.5 text-sm text-[#D6E4DC]">
              <li>
                <Link to="/ai-chef" className="hover:text-[#F4845F] transition inline-flex items-center gap-1.5">
                  <Sparkles className="w-3.5 h-3.5 text-[#F4845F]" /> AI Chef Assistant
                </Link>
              </li>
              <li>
                <Link to="/cookbook" className="hover:text-[#F4845F] transition inline-flex items-center gap-1.5">
                  <BookMarked className="w-3.5 h-3.5" /> Personal Cookbook
                </Link>
              </li>
              <li>
                <Link to="/cookbook?tab=planner" className="hover:text-[#F4845F] transition">
                  Weekly Meal Planner
                </Link>
              </li>
              <li>
                <Link to="/cookbook?tab=shopping" className="hover:text-[#F4845F] transition">
                  Smart Shopping List
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-12 pt-6 border-t border-white/10 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-[#9BB8A8]">
          <span>© {new Date().getFullYear()} RecipeVerse AI. Crafted for home cooks everywhere.</span>
          <span>Warm Cream · Forest Green · Culinary Coral</span>
        </div>
      </div>
    </footer>
  );
}
