import React, { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ChefHat,
  Sparkles,
  Send,
  Clock,
  ArrowRight,
  RotateCcw,
  Utensils,
} from 'lucide-react';
import { aiChefApi } from '@/lib/api';
import { useChef } from '@/context/ChefContext';
import type { AIMessage } from '@/types';

const PROMPT_CATEGORIES = [
  {
    title: 'From My Pantry',
    prompts: [
      'What can I cook with potatoes and onions?',
      'I have paneer, tomato, onion, and capsicum. What should I make?',
    ],
  },
  {
    title: 'Dietary & Protein',
    prompts: [
      'Suggest a high-protein vegetarian dinner.',
      'Replace eggs in this recipe.',
    ],
  },
  {
    title: 'Chef Techniques & Budget',
    prompts: [
      'How can I make restaurant-style paneer?',
      'Suggest a dinner under ₹150.',
    ],
  },
];

function renderFormattedText(text: string) {
  return text.split('\n').map((line, i) => {
    const parts = line.split(/(\*\*.*?\*\*)/g);
    return (
      <p key={i} className={i > 0 ? 'mt-2' : ''}>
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

export function AIChefPage() {
  const { sessionId, resetSession } = useChef();
  const [messages, setMessages] = useState<AIMessage[]>([]);
  const [input, setInput] = useState('');
  const [sending, setSending] = useState(false);
  const [providerName, setProviderName] = useState<string>('');
  const listRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    aiChefApi
      .getConversation(sessionId)
      .then((res) => setMessages(res.messages))
      .catch(() => {});
  }, [sessionId]);

  useEffect(() => {
    if (listRef.current) {
      listRef.current.scrollTop = listRef.current.scrollHeight;
    }
  }, [messages, sending]);

  const sendMessage = async (text: string) => {
    const clean = text.trim();
    if (!clean || sending) return;
    setMessages((prev) => [...prev, { role: 'user', content: clean }]);
    setInput('');
    setSending(true);
    try {
      const res = await aiChefApi.chat({ message: clean, sessionId });
      setMessages(res.messages);
      setProviderName(res.provider);
    } catch {
      setMessages((prev) => [
        ...prev,
        {
          role: 'assistant',
          content: 'Unable to reach AI Chef service right now. Please try again shortly.',
        },
      ]);
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left Sidebar Prompts */}
        <aside className="lg:col-span-4 space-y-5">
          <div className="rounded-3xl bg-[#1B4332] text-[#FFFDF9] p-6 space-y-3 shadow-lg">
            <span className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#F4845F]">
              <ChefHat className="w-4 h-4" /> AI Chef Studio
            </span>
            <h1 className="font-display text-3xl font-bold leading-tight">
              Your Culinary Co-Pilot
            </h1>
            <p className="text-xs text-[#D6E4DC] leading-relaxed">
              Maintains conversation context for recipe substitutions, vegetarian swaps, portion
              scaling, cooking times, and INR budget planning.
            </p>
            {providerName && (
              <span className="inline-block px-2.5 py-1 rounded-full bg-white/15 text-[11px] font-mono">
                Engine: {providerName === 'groq' ? 'Groq LLM' : 'RecipeVerse Culinary Engine'}
              </span>
            )}
          </div>

          <div className="rounded-3xl bg-[#FFFDF9] p-5 border border-[#E5D9C8] space-y-4">
            {PROMPT_CATEGORIES.map((group) => (
              <div key={group.title} className="space-y-2">
                <h3 className="text-[11px] font-bold uppercase tracking-wider text-[#5B6860]">
                  {group.title}
                </h3>
                <div className="space-y-1.5">
                  {group.prompts.map((p) => (
                    <button
                      key={p}
                      type="button"
                      onClick={() => sendMessage(p)}
                      className="w-full text-left px-3.5 py-2.5 rounded-2xl bg-[#FAF6F0] hover:bg-[#1B4332] text-[#1A241E] hover:text-white text-xs font-semibold transition"
                    >
                      {p}
                    </button>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </aside>

        {/* Main Chat Panel */}
        <section className="lg:col-span-8 rounded-[2rem] bg-[#FFFDF9] border border-[#E5D9C8] shadow-xl flex flex-col h-[74vh] overflow-hidden">
          <div className="px-6 py-4 border-b border-[#E5D9C8] flex items-center justify-between bg-[#FFFDF9]">
            <div className="flex items-center gap-2.5">
              <Utensils className="w-5 h-5 text-[#E85D3F]" />
              <span className="font-display text-lg font-bold text-[#1B4332]">
                Active Kitchen Session
              </span>
            </div>
            {messages.length > 0 && (
              <button
                type="button"
                onClick={async () => {
                  await aiChefApi.clearConversation(sessionId).catch(() => {});
                  setMessages([]);
                  resetSession();
                }}
                className="text-xs font-semibold text-[#5B6860] hover:text-[#D1492D] inline-flex items-center gap-1"
              >
                <RotateCcw className="w-3.5 h-3.5" /> Reset Chat
              </button>
            )}
          </div>

          <div ref={listRef} className="flex-1 overflow-y-auto p-6 space-y-4 bg-[#FAF6F0]">
            {messages.length === 0 && (
              <div className="h-full flex flex-col items-center justify-center text-center max-w-md mx-auto space-y-3">
                <span className="w-14 h-14 rounded-3xl bg-[#1B4332] text-[#F4845F] flex items-center justify-center shadow-lg">
                  <Sparkles className="w-7 h-7" />
                </span>
                <h2 className="font-display text-2xl font-bold text-[#1B4332]">
                  Ask anything about cooking
                </h2>
                <p className="text-sm text-[#5B6860]">
                  Pick a prompt from the left or tell me what ingredients are sitting in your
                  fridge!
                </p>
              </div>
            )}

            {messages.map((m, idx) => (
              <div
                key={idx}
                className={`flex flex-col ${m.role === 'user' ? 'items-end' : 'items-start'}`}
              >
                <div
                  className={`max-w-[85%] rounded-3xl px-5 py-3.5 text-sm leading-relaxed ${
                    m.role === 'user'
                      ? 'bg-[#1B4332] text-white rounded-br-sm'
                      : 'bg-[#FFFDF9] text-[#1A241E] border border-[#E5D9C8] rounded-bl-sm shadow-sm'
                  }`}
                >
                  {m.role === 'user' ? m.content : renderFormattedText(m.content)}

                  {m.suggestedRecipes && m.suggestedRecipes.length > 0 && (
                    <div className="mt-4 pt-3 border-t border-[#F2EAE0] grid grid-cols-1 sm:grid-cols-2 gap-2">
                      {m.suggestedRecipes.map((rec) => (
                        <Link
                          key={rec.slug}
                          to={`/recipes/${rec.slug}`}
                          className="flex items-center justify-between gap-2 p-2.5 rounded-2xl bg-[#FAF6F0] hover:bg-[#E6F0EB] transition"
                        >
                          <div className="min-w-0">
                            <p className="font-bold text-xs text-[#1B4332] truncate">{rec.title}</p>
                            <p className="text-[11px] text-[#5B6860] flex items-center gap-1">
                              <Clock className="w-3 h-3 text-[#E85D3F]" />
                              {rec.cookTime}m · {rec.reason}
                            </p>
                          </div>
                          <ArrowRight className="w-4 h-4 text-[#E85D3F] shrink-0" />
                        </Link>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            ))}

            {sending && (
              <div className="inline-flex items-center gap-2 px-4 py-2.5 rounded-2xl bg-[#FFFDF9] border border-[#E5D9C8] text-xs font-semibold text-[#5B6860]">
                <Sparkles className="w-4 h-4 text-[#E85D3F] animate-spin" /> Chef is writing your
                recipe guide…
              </div>
            )}
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              sendMessage(input);
            }}
            className="p-4 bg-[#FFFDF9] border-t border-[#E5D9C8] flex items-center gap-3"
          >
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask e.g. 'What can I cook with potatoes and onions?'"
              className="flex-1 px-5 py-3 rounded-full bg-[#FAF6F0] border border-[#E5D9C8] text-sm focus:outline-none focus:border-[#1B4332]"
            />
            <button
              type="submit"
              disabled={sending || !input.trim()}
              className="px-6 py-3 rounded-full bg-[#E85D3F] hover:bg-[#D1492D] disabled:opacity-50 text-white font-bold text-sm inline-flex items-center gap-2 transition"
            >
              Send <Send className="w-4 h-4" />
            </button>
          </form>
        </section>
      </div>
    </div>
  );
}
