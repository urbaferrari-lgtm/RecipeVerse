import React from 'react';
import { BrowserRouter, Route, Routes, useLocation } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { AuthProvider } from '@/context/AuthContext';
import { ToastProvider } from '@/context/ToastContext';
import { ChefProvider } from '@/context/ChefContext';
import { Navbar } from '@/components/layout/Navbar';
import { Footer } from '@/components/layout/Footer';
import { FloatingAIChef } from '@/components/ai/FloatingAIChef';
import { HomePage } from '@/pages/HomePage';
import { ExplorePage } from '@/pages/ExplorePage';
import { FridgeFinderPage } from '@/pages/FridgeFinderPage';
import { RecipeDetailsPage } from '@/pages/RecipeDetailsPage';
import { CookingModePage } from '@/pages/CookingModePage';
import { CookbookPage } from '@/pages/CookbookPage';
import { AIChefPage } from '@/pages/AIChefPage';
import { ClipsPage } from '@/pages/ClipsPage';
import { AuthPage } from '@/pages/AuthPage';

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 60 * 1000,
      retry: 1,
    },
  },
});

function AppShell() {
  const location = useLocation();
  const isCookingMode = location.pathname.startsWith('/cook/');

  return (
    <div className="min-h-screen flex flex-col bg-[#FAF6F0] text-[#1A241E]">
      {!isCookingMode && <Navbar />}
      <main className="flex-1">
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/explore" element={<ExplorePage />} />
          <Route path="/fridge" element={<FridgeFinderPage />} />
          <Route path="/recipes/:slug" element={<RecipeDetailsPage />} />
          <Route path="/cook/:slug" element={<CookingModePage />} />
          <Route path="/cookbook" element={<CookbookPage />} />
          <Route path="/ai-chef" element={<AIChefPage />} />
          <Route path="/clips" element={<ClipsPage />} />
          <Route path="/auth" element={<AuthPage />} />
        </Routes>
      </main>
      {!isCookingMode && <Footer />}
      {!isCookingMode && <FloatingAIChef />}
    </div>
  );
}

export function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <ToastProvider>
        <AuthProvider>
          <ChefProvider>
            <BrowserRouter>
              <AppShell />
            </BrowserRouter>
          </ChefProvider>
        </AuthProvider>
      </ToastProvider>
    </QueryClientProvider>
  );
}

export default App;
