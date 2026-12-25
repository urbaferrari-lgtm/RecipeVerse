import React, { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ChefHat,
  Sparkles,
  Send,
  X,
  Minimize2,
  Clock,
  ArrowRight,
  RotateCcw,
} from 'lucide-react';
import { aiChefApi } from '@/lib/api';
import { useChef } from '@/context/ChefContext';
import type { AIMessage } from '@/types';

const QUICK_PROMPTS = [
  'What can I cook with potatoes and onions?',
  'Suggest a high-protein vegetarian dinner.',
  'How can I make restaurant-style paneer?',
  'Replace eggs in this recipe.',
  'Suggest a dinner under ₹150.',
];

function renderFormattedText(text: string) {
  return text.split('\n').map((line, i) => {
    const parts = line.split(/(\*\*.*?\*\*)/g);
    return (
      <p key={i} className={i > 0 ? 'mt-1.5' : ''}>
        {parts.map((part, idx) =>
          part.startsWith('**') && part.endsWith('**') ? (
            <strong key={idx} className="font-semibold text-[#1B4332]">
              {part.slice(2, -2)}
            </strong>
          ) : (
            <span key={idx}>{part}</span>
          )
        )}
      </p>
    );
  });
}

export function FloatingAIChef() {
  const {
    isOpen,
    setIsOpen,
    activeRecipeSlug,
    activeRecipeTitle,
    pendingPrompt,
    clearPendingPrompt,
    sessionId,
    resetSession,
  } = useChef();

  const [messages, setMessages] = useState<AIMessage[]>([]);
  const [input, setInput] = useState('');
  const [quickBarText, setQuickBarText] = useState('');
  const [isSending, setIsSending] = useState(false);
  const scrollRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    let active = true;
    aiChefApi
      .getConversation(sessionId)
      .then((res) => {
        if (active && res.messages.length > 0) {
          setMessages(res.messages);
        }
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [sessionId]);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, isSending, isOpen]);

  const sendMessage = async (textToSend: string) => {
    const clean = textToSend.trim();
    if (!clean || isSending) return;

    const optimisticUserMsg: AIMessage = {
      role: 'user',
      content: clean,
      createdAt: new Date().toISOString(),
    };
    setMessages((prev) => [...prev, optimisticUserMsg]);
    setInput('');
    setIsSending(true);

    try {
      const res = await aiChefApi.chat({
        message: clean,
        sessionId,
        recipeSlug: activeRecipeSlug,
      });
      setMessages(res.messages);
    } catch {
      setMessages((prev) => [
        ...prev,
        {
          role: 'assistant',
          content:
            'My kitchen line hit a brief hiccup. Make sure the backend server is running and try asking again!',
        },
      ]);
    } finally {
      setIsSending(false);
    }
  };

  useEffect(() => {
    if (isOpen && pendingPrompt) {
      const p = pendingPrompt;
      clearPendingPrompt();
      sendMessage(p);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isOpen, pendingPrompt]);

  const handleQuickBarSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!quickBarText.trim()) {
      setIsOpen(true);
      return;
    }
    const text = quickBarText;
    setQuickBarText('');
    setIsOpen(true);
    sendMessage(text);
  };

  const handleClear = async () => {
    await aiChefApi.clearConversation(sessionId).catch(() => {});
    setMessages([]);
    resetSession();
  };

  return (
    <>
      {/* Collapsed Floating AI Chat Bar (Desktop) & Button (Mobile) */}
      {!isOpen && (
        <div className="fixed bottom-4 right-4 left-4 sm:left-auto sm:bottom-6 sm:right-6 z-50 flex justify-end">
          {/* Desktop Floating Quick Chat Bar */}
          <form
            onSubmit={handleQuickBarSubmit}
            className="hidden sm:flex items-center gap-2 p-1.5 pl-3 rounded-full bg-[#1B4332] text-[#FFFDF9] shadow-2xl shadow-[#1B4332]/30 border border-white/15 max-w-md"
          >
            <button
              type="button"
              onClick={() => setIsOpen(true)}
              className="flex items-center gap-2 shrink-0 pr-1"
            >
              <span className="w-8 h-8 rounded-full bg-[#E85D3F] flex items-center justify-center shadow-sm">
                <ChefHat className="w-4 h-4 text-white" />
              </span>
              <span className="text-xs font-bold tracking-wide text-[#FFFDF9]">AI Chef</span>
            </button>
            <input
              type="text"
              value={quickBarText}
              onChange={(e) => setQuickBarText(e.target.value)}
              placeholder="Ask AI Chef anything..."
              className="w-48 bg-white/10 text-xs text-white placeholder:text-white/65 px-3 py-2 rounded-full focus:outline-none focus:bg-white/15"
            />
            <button
              type="submit"
              aria-label="Open AI Chef"
              className="w-8 h-8 rounded-full bg-[#E85D3F] hover:bg-[#D1492D] flex items-center justify-center transition shrink-0"
            >
              <Sparkles className="w-4 h-4 text-white" />
            </button>
          </form>

          {/* Mobile Responsive Floating Bar */}
          <button
            type="button"
            onClick={() => setIsOpen(true)}
            className="sm:hidden w-full flex items-center justify-between px-4 py-3 rounded-2xl bg-[#1B4332] text-white shadow-2xl border border-white/15"
          >
            <span className="flex items-center gap-2.5">
              <span className="w-8 h-8 rounded-xl bg-[#E85D3F] flex items-center justify-center">
                <ChefHat className="w-4 h-4 text-white" />
              </span>
              <span className="text-left">
                <span className="block text-xs font-bold">Ask RecipeVerse AI Chef</span>
                <span className="block text-[11px] text-white/70">
                  Substitutions, leftover ideas, budget meals…
                </span>
              </span>
            </span>
            <Sparkles className="w-4 h-4 text-[#F4845F]" />
          </button>
        </div>
      )}

      {/* Expanded Modern AI Chef Panel */}
      <AnimatePresence>
        {isOpen && (
          <motion.aside
            initial={{ opacity: 0, y: 24, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.96 }}
            transition={{ duration: 0.22 }}
            className="fixed bottom-3 right-3 left-3 sm:left-auto sm:bottom-6 sm:right-6 z-50 sm:w-[420px] h-[78vh] sm:h-[580px] rounded-3xl bg-[#FFFDF9] shadow-2xl shadow-[#1B4332]/25 border border-[#E5D9C8] flex flex-col overflow-hidden"
          >
            {/* Header */}
            <div className="px-5 py-4 bg-[#1B4332] text-[#FFFDF9] flex items-center justify-between gap-3">
              <div className="flex items-center gap-3 min-w-0">
                <span className="w-10 h-10 rounded-2xl bg-[#E85D3F] flex items-center justify-center shrink-0">
                  <ChefHat className="w-5 h-5 text-white" />
                </span>
                <div className="min-w-0">
                  <h3 className="font-display text-base font-bold leading-tight">
                    RecipeVerse AI Chef
                  </h3>
                  <p className="text-[11px] text-[#B7D4C3] truncate">
                    {activeRecipeTitle
                      ? `Assisting with: ${activeRecipeTitle}`
                      : 'Always-on culinary co-pilot'}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-1">
                {messages.length > 0 && (
                  <button
                    type="button"
                    onClick={handleClear}
                    title="Start fresh conversation"
                    className="p-2 rounded-full text-white/75 hover:text-white hover:bg-white/10 transition"
                  >
                    <RotateCcw className="w-4 h-4" />
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => setIsOpen(false)}
                  aria-label="Minimize AI Chef"
                  className="p-2 rounded-full text-white/75 hover:text-white hover:bg-white/10 transition"
                >
                  <Minimize2 className="w-4 h-4 hidden sm:block" />
                  <X className="w-4 h-4 sm:hidden" />
                </button>
              </div>
            </div>

            {/* Messages Area */}
            <div ref={scrollRef} className="flex-1 overflow-y-auto p-4 space-y-4 bg-[#FAF6F0]">
              {messages.length === 0 && (
                <div className="space-y-4">
                  <div className="rounded-2xl bg-[#FFFDF9] p-4 border border-[#E5D9C8]/80 text-sm text-[#2E3B33] leading-relaxed">
                    <p className="font-display font-bold text-[#1B4332] mb-1">
                      Namaste! What are we cooking today?
                    </p>
                    <p className="text-xs text-[#5B6860]">
                      Ask me for recipes from ingredients in your fridge, eggless swaps,
                      restaurant-style techniques, portion scaling, or meals under ₹150.
                    </p>
                  </div>

                  <div className="space-y-2">
                    <p className="text-[11px] font-bold uppercase tracking-wider text-[#6A766E] px-1">
                      Try asking
                    </p>
                    <div className="flex flex-wrap gap-1.5">
                      {QUICK_PROMPTS.map((q) => (
                        <button
                          key={q}
                          type="button"
                          onClick={() => sendMessage(q)}
                          className="text-left text-xs px-3 py-1.5 rounded-full bg-[#FFFDF9] hover:bg-[#1B4332] text-[#1B4332] hover:text-white border border-[#E5D9C8] transition"
                        >
                          {q}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              )}

              {messages.map((m, idx) => (
                <div
                  key={idx}
                  className={`flex flex-col ${m.role === 'user' ? 'items-end' : 'items-start'}`}
                >
                  <div
                    className={`max-w-[88%] rounded-2xl px-4 py-3 text-xs sm:text-[13px] leading-relaxed ${
                      m.role === 'user'
                        ? 'bg-[#1B4332] text-[#FFFDF9] rounded-br-sm'
                        : 'bg-[#FFFDF9] text-[#1A241E] border border-[#E5D9C8]/80 rounded-bl-sm shadow-sm'
                    }`}
                  >
                    {m.role === 'user' ? m.content : renderFormattedText(m.content)}

                    {m.suggestedRecipes && m.suggestedRecipes.length > 0 && (
                      <div className="mt-3 pt-2.5 border-t border-[#F2EAE0] space-y-1.5">
                        {m.suggestedRecipes.map((rec) => (
                          <Link
                            key={rec.slug}
                            to={`/recipes/${rec.slug}`}
                            onClick={() => setIsOpen(false)}
                            className="flex items-center justify-between gap-2 p-2 rounded-xl bg-[#FAF6F0] hover:bg-[#E6F0EB] transition group"
                          >
                            <div className="min-w-0">
                              <p className="font-semibold text-xs text-[#1B4332] truncate">
                                {rec.title}
                              </p>
                              <p className="text-[11px] text-[#5B6860] flex items-center gap-1.5">
                                <Clock className="w-3 h-3 text-[#E85D3F]" />
                                {rec.cookTime}m · {rec.reason}
                              </p>
                            </div>
                            <ArrowRight className="w-3.5 h-3.5 text-[#E85D3F] shrink-0 group-hover:translate-x-0.5 transition-transform" />
                          </Link>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              ))}

              {isSending && (
                <div className="flex items-start">
                  <div className="rounded-2xl px-4 py-3 bg-[#FFFDF9] border border-[#E5D9C8] text-xs text-[#5B6860] flex items-center gap-2">
                    <Sparkles className="w-3.5 h-3.5 text-[#E85D3F] animate-spin" />
                    AI Chef is simmering an idea…
                  </div>
                </div>
              )}
            </div>

            {/* Input Form */}
            <form
              onSubmit={(e) => {
                e.preventDefault();
                sendMessage(input);
              }}
              className="p-3 bg-[#FFFDF9] border-t border-[#E5D9C8] flex items-center gap-2"
            >
              <input
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="Ask about ingredients, swaps, ₹ budget..."
                className="flex-1 px-4 py-2.5 rounded-full bg-[#FAF6F0] border border-[#E5D9C8] text-sm focus:outline-none focus:border-[#1B4332]"
              />
              <button
                type="submit"
                disabled={isSending || !input.trim()}
                aria-label="Send message"
                className="w-10 h-10 rounded-full bg-[#E85D3F] hover:bg-[#D1492D] disabled:opacity-50 text-white flex items-center justify-center transition shrink-0"
              >
                <Send className="w-4 h-4" />
              </button>
            </form>
          </motion.aside>
        )}
      </AnimatePresence>
    </>
  );
}
