import React, { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import {
  ChefHat,
  Search,
  BookMarked,
  Sparkles,
  ShoppingBasket,
  Menu,
  X,
  Refrigerator,
  PlaySquare,
  User as UserIcon,
  LogOut,
} from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { useChef } from '@/context/ChefContext';

export function Navbar() {
  const { user, logout } = useAuth();
  const { openChefWithPrompt } = useChef();
  const navigate = useNavigate();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [quickSearch, setQuickSearch] = useState('');

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = quickSearch.trim();
    navigate(trimmed ? `/explore?q=${encodeURIComponent(trimmed)}` : '/explore');
    setMobileOpen(false);
  };

  const navLinkClass = ({ isActive }: { isActive: boolean }) =>
    `px-3.5 py-2 rounded-full text-sm font-semibold transition-all ${
      isActive
        ? 'bg-[#1B4332] text-[#FFFDF9] shadow-sm'
        : 'text-[#2E3B33] hover:text-[#1B4332] hover:bg-[#EFE7DB]'
    }`;

  return (
    <header className="sticky top-0 z-40 bg-[#FAF6F0]/90 backdrop-blur-lg border-b border-[#E5D9C8]/70">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="h-18 flex items-center justify-between gap-4">
          {/* Logo */}
          <Link to="/" className="flex items-center gap-2.5 shrink-0 group">
            <span className="w-10 h-10 rounded-2xl bg-[#1B4332] text-[#FFFDF9] flex items-center justify-center shadow-md shadow-[#1B4332]/20 group-hover:scale-105 transition-transform">
              <ChefHat className="w-5 h-5 text-[#F4845F]" />
            </span>
            <div className="leading-none">
              <span className="font-display text-xl font-bold tracking-tight text-[#1B4332]">
                RecipeVerse
              </span>
              <span className="ml-1 text-xs font-extrabold uppercase tracking-wider px-1.5 py-0.5 rounded-md bg-[#E85D3F]/15 text-[#D1492D]">
                AI
              </span>
            </div>
          </Link>

          {/* Desktop Navigation */}
          <nav className="hidden lg:flex items-center gap-1">
            <NavLink to="/" end className={navLinkClass}>
              Home
            </NavLink>
            <NavLink to="/explore" className={navLinkClass}>
              Explore Recipes
            </NavLink>
            <NavLink to="/fridge" className={navLinkClass}>
              <span className="inline-flex items-center gap-1.5">
                <Refrigerator className="w-4 h-4 text-[#E85D3F]" />
                Fridge Finder
              </span>
            </NavLink>
            <NavLink to="/ai-chef" className={navLinkClass}>
              <span className="inline-flex items-center gap-1.5">
                <Sparkles className="w-4 h-4 text-[#E85D3F]" />
                AI Chef
              </span>
            </NavLink>
            <NavLink to="/cookbook" className={navLinkClass}>
              My Cookbook
            </NavLink>
          </nav>

          {/* Desktop Compact Search & Actions */}
          <div className="hidden md:flex items-center gap-2.5">
            <form onSubmit={handleSearch} className="relative">
              <Search className="w-4 h-4 text-[#6A766E] absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="search"
                value={quickSearch}
                onChange={(e) => setQuickSearch(e.target.value)}
                placeholder="Search dishes, ingredients..."
                className="w-52 xl:w-64 pl-9 pr-3 py-2 rounded-full bg-[#FFFDF9] border border-[#E5D9C8] text-sm placeholder:text-[#86918A] focus:outline-none focus:border-[#1B4332] transition"
              />
            </form>

            <Link
              to="/clips"
              title="Recipe Video Clips"
              className="p-2.5 rounded-full bg-[#FFFDF9] border border-[#E5D9C8] text-[#1B4332] hover:bg-[#EFE7DB] transition"
            >
              <PlaySquare className="w-4 h-4" />
            </Link>

            <Link
              to="/cookbook?tab=shopping"
              title="Smart Shopping List"
              className="p-2.5 rounded-full bg-[#FFFDF9] border border-[#E5D9C8] text-[#1B4332] hover:bg-[#EFE7DB] transition"
            >
              <ShoppingBasket className="w-4 h-4" />
            </Link>

            {user ? (
              <div className="flex items-center gap-2 pl-1">
                <Link
                  to="/cookbook"
                  className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-[#1B4332] text-[#FFFDF9] text-sm font-semibold hover:bg-[#23533F] transition"
                >
                  <span className="w-6 h-6 rounded-full bg-[#E85D3F] text-white text-xs font-bold flex items-center justify-center">
                    {user.name.charAt(0).toUpperCase()}
                  </span>
                  <span className="max-w-24 truncate">{user.name.split(' ')[0]}</span>
                </Link>
                <button
                  type="button"
                  onClick={logout}
                  title="Sign out"
                  aria-label="Sign out"
                  className="p-2 rounded-full text-[#5B6860] hover:text-[#D1492D] hover:bg-[#FCEBE6] transition"
                >
                  <LogOut className="w-4 h-4" />
                </button>
              </div>
            ) : (
              <Link
                to="/auth"
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#1B4332] text-[#FFFDF9] text-sm font-semibold hover:bg-[#23533F] transition shadow-sm"
              >
                <UserIcon className="w-4 h-4" />
                Sign In
              </Link>
            )}
          </div>

          {/* Mobile Menu Toggle */}
          <div className="flex lg:hidden items-center gap-2">
            <button
              type="button"
              onClick={() => openChefWithPrompt()}
              className="px-3 py-2 rounded-full bg-[#E85D3F] text-white text-xs font-bold inline-flex items-center gap-1 shadow-sm"
            >
              <Sparkles className="w-3.5 h-3.5" />
              AI Chef
            </button>
            <button
              type="button"
              onClick={() => setMobileOpen((o) => !o)}
              aria-label="Toggle menu"
              className="p-2 rounded-xl bg-[#FFFDF9] border border-[#E5D9C8] text-[#1B4332]"
            >
              {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {/* Mobile Drawer */}
        {mobileOpen && (
          <div className="lg:hidden pb-5 pt-2 space-y-3 border-t border-[#E5D9C8]">
            <form onSubmit={handleSearch} className="relative">
              <Search className="w-4 h-4 text-[#6A766E] absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="search"
                value={quickSearch}
                onChange={(e) => setQuickSearch(e.target.value)}
                placeholder="Search dishes, ingredients or cuisines..."
                className="w-full pl-10 pr-4 py-2.5 rounded-2xl bg-[#FFFDF9] border border-[#E5D9C8] text-sm"
              />
            </form>

            <div className="grid grid-cols-2 gap-2">
              <Link
                to="/"
                onClick={() => setMobileOpen(false)}
                className="px-4 py-2.5 rounded-2xl bg-[#FFFDF9] font-semibold text-sm text-[#1B4332]"
              >
                Home
              </Link>
              <Link
                to="/explore"
                onClick={() => setMobileOpen(false)}
                className="px-4 py-2.5 rounded-2xl bg-[#FFFDF9] font-semibold text-sm text-[#1B4332]"
              >
                Explore Recipes
              </Link>
              <Link
                to="/fridge"
                onClick={() => setMobileOpen(false)}
                className="px-4 py-2.5 rounded-2xl bg-[#FFFDF9] font-semibold text-sm text-[#1B4332]"
              >
                Fridge Finder
              </Link>
              <Link
                to="/ai-chef"
                onClick={() => setMobileOpen(false)}
                className="px-4 py-2.5 rounded-2xl bg-[#FFFDF9] font-semibold text-sm text-[#1B4332]"
              >
                AI Chef Studio
              </Link>
              <Link
                to="/clips"
                onClick={() => setMobileOpen(false)}
                className="px-4 py-2.5 rounded-2xl bg-[#FFFDF9] font-semibold text-sm text-[#1B4332]"
              >
                Video Clips
              </Link>
              <Link
                to="/cookbook"
                onClick={() => setMobileOpen(false)}
                className="px-4 py-2.5 rounded-2xl bg-[#FFFDF9] font-semibold text-sm text-[#1B4332]"
              >
                My Cookbook
              </Link>
            </div>

            <div className="flex items-center justify-between pt-2">
              {user ? (
                <>
                  <span className="text-sm font-semibold text-[#1B4332]">
                    Signed in as {user.name}
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      logout();
                      setMobileOpen(false);
                    }}
                    className="px-3.5 py-1.5 rounded-full bg-[#FCEBE6] text-[#D1492D] text-xs font-bold"
                  >
                    Sign Out
                  </button>
                </>
              ) : (
                <Link
                  to="/auth"
                  onClick={() => setMobileOpen(false)}
                  className="w-full text-center py-2.5 rounded-2xl bg-[#1B4332] text-white font-semibold text-sm"
                >
                  Sign In / Create Cookbook Account
                </Link>
              )}
            </div>
          </div>
        )}
      </div>
    </header>
  );
}
