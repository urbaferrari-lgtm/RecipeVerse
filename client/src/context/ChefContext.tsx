import React, { createContext, useCallback, useContext, useState } from 'react';

interface ChefContextValue {
  isOpen: boolean;
  setIsOpen: (open: boolean) => void;
  activeRecipeSlug?: string;
  activeRecipeTitle?: string;
  setRecipeContext: (slug?: string, title?: string) => void;
  pendingPrompt: string | null;
  clearPendingPrompt: () => void;
  openChefWithPrompt: (prompt?: string) => void;
  sessionId: string;
  resetSession: () => void;
}

const SESSION_STORAGE_KEY = 'recipeverse_chef_session';

function getOrCreateSessionId() {
  const existing = localStorage.getItem(SESSION_STORAGE_KEY);
  if (existing) return existing;
  const fresh = `rv-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
  localStorage.setItem(SESSION_STORAGE_KEY, fresh);
  return fresh;
}

const ChefContext = createContext<ChefContextValue | null>(null);

export function ChefProvider({ children }: { children: React.ReactNode }) {
  const [isOpen, setIsOpen] = useState(false);
  const [activeRecipeSlug, setActiveRecipeSlug] = useState<string | undefined>(undefined);
  const [activeRecipeTitle, setActiveRecipeTitle] = useState<string | undefined>(undefined);
  const [pendingPrompt, setPendingPrompt] = useState<string | null>(null);
  const [sessionId, setSessionId] = useState<string>(() => getOrCreateSessionId());

  const setRecipeContext = useCallback((slug?: string, title?: string) => {
    setActiveRecipeSlug(slug);
    setActiveRecipeTitle(title);
  }, []);

  const openChefWithPrompt = useCallback((prompt?: string) => {
    if (prompt) setPendingPrompt(prompt);
    setIsOpen(true);
  }, []);

  const clearPendingPrompt = useCallback(() => setPendingPrompt(null), []);

  const resetSession = useCallback(() => {
    const fresh = `rv-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
    localStorage.setItem(SESSION_STORAGE_KEY, fresh);
    setSessionId(fresh);
  }, []);

  return (
    <ChefContext.Provider
      value={{
        isOpen,
        setIsOpen,
        activeRecipeSlug,
        activeRecipeTitle,
        setRecipeContext,
        pendingPrompt,
        clearPendingPrompt,
        openChefWithPrompt,
        sessionId,
        resetSession,
      }}
    >
      {children}
    </ChefContext.Provider>
  );
}

export function useChef() {
  const ctx = useContext(ChefContext);
  if (!ctx) throw new Error('useChef must be used within ChefProvider');
  return ctx;
}
