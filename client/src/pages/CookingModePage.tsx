import React, { useEffect, useRef, useState } from 'react';
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import {
  X,
  ChevronLeft,
  ChevronRight,
  Play,
  Pause,
  RotateCcw,
  Volume2,
  VolumeX,
  CheckCircle2,
  Check,
  ListChecks,
  Timer,
  Sparkles,
} from 'lucide-react';
import { authApi, recipesApi } from '@/lib/api';
import { useAuth } from '@/context/AuthContext';
import { useToast } from '@/context/ToastContext';

function playCompletionChime() {
  try {
    const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    const ctx = new AudioCtx();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(660, ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(880, ctx.currentTime + 0.25);
    gain.gain.setValueAtTime(0.18, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.7);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + 0.75);
  } catch {
    // AudioContext blocked or unavailable
  }
}

export function CookingModePage() {
  const { slug } = useParams<{ slug: string }>();
  const [searchParams] = useSearchParams();
  const scale = Math.max(1, Number(searchParams.get('scale') || 1));
  const navigate = useNavigate();
  const { user } = useAuth();
  const { showToast } = useToast();

  const { data, isLoading } = useQuery({
    queryKey: ['recipe', slug],
    queryFn: () => recipesApi.getBySlug(slug!),
    enabled: Boolean(slug),
  });

  const recipe = data?.recipe;
  const [stepIdx, setStepIdx] = useState(0);
  const [completedSteps, setCompletedSteps] = useState<Record<number, boolean>>({});
  const [checkedIngredients, setCheckedIngredients] = useState<Record<number, boolean>>({});
  const [showIngredients, setShowIngredients] = useState(true);
  const [isSpeaking, setIsSpeaking] = useState(false);

  // Timer state in seconds
  const [secondsLeft, setSecondsLeft] = useState(180);
  const [timerRunning, setTimerRunning] = useState(false);
  const startTimestampRef = useRef<number>(Date.now());

  const currentStep = recipe?.steps[stepIdx];

  useEffect(() => {
    if (currentStep) {
      setSecondsLeft((currentStep.durationMinutes || 3) * 60);
      setTimerRunning(false);
      if ('speechSynthesis' in window) {
        window.speechSynthesis.cancel();
        setIsSpeaking(false);
      }
    }
  }, [stepIdx, currentStep]);

  useEffect(() => {
    if (!timerRunning) return;
    const id = setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          setTimerRunning(false);
          playCompletionChime();
          showToast(`Step ${stepIdx + 1} timer complete!`, 'info');
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(id);
  }, [timerRunning, stepIdx, showToast]);

  useEffect(() => {
    return () => {
      if ('speechSynthesis' in window) window.speechSynthesis.cancel();
    };
  }, []);

  if (isLoading || !recipe || !currentStep) {
    return (
      <div className="fixed inset-0 z-50 bg-[#0F291E] text-[#FFFDF9] flex items-center justify-center">
        <div className="text-center space-y-3">
          <Sparkles className="w-8 h-8 text-[#E85D3F] mx-auto animate-spin" />
          <p className="font-display text-xl">Preparing your Interactive Kitchen…</p>
        </div>
      </div>
    );
  }

  const totalSteps = recipe.steps.length;
  const doneCount = Object.values(completedSteps).filter(Boolean).length;
  const progressPct = Math.round(((stepIdx + 1) / totalSteps) * 100);

  const toggleSpeak = () => {
    if (!('speechSynthesis' in window)) {
      showToast('Voice synthesis is not supported in this browser.', 'error');
      return;
    }
    if (isSpeaking) {
      window.speechSynthesis.cancel();
      setIsSpeaking(false);
      return;
    }
    window.speechSynthesis.cancel();
    const text = `Step ${currentStep.stepNumber}: ${currentStep.title}. ${currentStep.instruction}${
      currentStep.tip ? `. Chef tip: ${currentStep.tip}` : ''
    }`;
    const utter = new SpeechSynthesisUtterance(text);
    utter.rate = 0.96;
    utter.onend = () => setIsSpeaking(false);
    setIsSpeaking(true);
    window.speechSynthesis.speak(utter);
  };

  const handleFinishDish = async () => {
    const elapsedMins = Math.max(
      1,
      Math.round((Date.now() - startTimestampRef.current) / 60000)
    );
    if (user) {
      await authApi.recordCooked(recipe._id, elapsedMins).catch(() => {});
    }
    showToast(`Bon appétit! "${recipe.title}" completed!`);
    navigate(`/recipes/${recipe.slug}`);
  };

  const mins = Math.floor(secondsLeft / 60);
  const secs = secondsLeft % 60;

  return (
    <div className="fixed inset-0 z-50 bg-[#0F291E] text-[#FFFDF9] flex flex-col overflow-hidden">
      {/* Top Bar & Progress */}
      <header className="px-4 sm:px-8 py-4 border-b border-white/10 flex items-center justify-between gap-4 bg-[#143326]">
        <div className="min-w-0">
          <span className="text-[11px] font-bold uppercase tracking-widest text-[#F4845F]">
            Interactive Cooking Mode · {scale}x Batch
          </span>
          <h1 className="font-display text-lg sm:text-xl font-bold truncate">{recipe.title}</h1>
        </div>

        <div className="flex items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={() => setShowIngredients((s) => !s)}
            className="px-3.5 py-2 rounded-full bg-white/10 hover:bg-white/20 text-xs font-semibold inline-flex items-center gap-1.5 transition"
          >
            <ListChecks className="w-4 h-4 text-[#74C69D]" />
            <span className="hidden sm:inline">Ingredients</span>
          </button>

          <Link
            to={`/recipes/${recipe.slug}`}
            aria-label="Exit cooking mode"
            className="p-2.5 rounded-full bg-white/10 hover:bg-[#E85D3F] transition"
          >
            <X className="w-5 h-5" />
          </Link>
        </div>
      </header>

      {/* Full-Width Progress Bar */}
      <div className="h-1.5 w-full bg-white/10">
        <div
          className="h-full bg-[#E85D3F] transition-all duration-300"
          style={{ width: `${progressPct}%` }}
        />
      </div>

      {/* Main Workspace */}
      <div className="flex-1 overflow-y-auto grid grid-cols-1 lg:grid-cols-12">
        {/* Step Display Area */}
        <main
          className={`${
            showIngredients ? 'lg:col-span-8' : 'lg:col-span-12'
          } p-6 sm:p-10 lg:p-14 flex flex-col justify-between gap-8 max-w-4xl mx-auto w-full`}
        >
          {/* Step Dots */}
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              {recipe.steps.map((s, idx) => (
                <button
                  key={s.stepNumber}
                  type="button"
                  onClick={() => setStepIdx(idx)}
                  className={`h-8 px-3 rounded-full font-mono text-xs font-bold transition flex items-center gap-1 ${
                    idx === stepIdx
                      ? 'bg-[#E85D3F] text-white'
                      : completedSteps[idx]
                      ? 'bg-[#2D6A4F] text-[#D8F3DC]'
                      : 'bg-white/10 text-white/70 hover:bg-white/20'
                  }`}
                >
                  {completedSteps[idx] && <Check className="w-3 h-3" />}
                  {s.stepNumber}
                </button>
              ))}
            </div>
            <span className="text-xs font-semibold text-[#B7D4C3]">
              {doneCount} of {totalSteps} steps completed
            </span>
          </div>

          {/* Active Step Card */}
          <div className="space-y-6 my-auto">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 text-xs font-bold text-[#F4845F]">
              Step {currentStep.stepNumber} of {totalSteps}
            </div>

            <h2 className="font-display text-3xl sm:text-5xl font-bold leading-tight">
              {currentStep.title}
            </h2>

            <p className="text-lg sm:text-2xl text-[#E8F1EC] leading-relaxed font-normal">
              {currentStep.instruction}
            </p>

            {currentStep.tip && (
              <div className="rounded-2xl bg-[#1B4332] border border-[#2D6A4F] p-4 text-sm text-[#D8F3DC]">
                <strong className="text-[#F4845F]">Chef&apos;s Tip:</strong> {currentStep.tip}
              </div>
            )}

            {/* Built-in Countdown Timer + Voice Guide */}
            <div className="flex flex-wrap items-center gap-4 pt-2">
              <div className="rounded-2xl bg-[#153527] border border-white/10 px-5 py-3 flex items-center gap-4">
                <Timer className="w-5 h-5 text-[#F4845F]" />
                <span className="font-mono text-2xl sm:text-3xl font-bold tracking-wider">
                  {String(mins).padStart(2, '0')}:{String(secs).padStart(2, '0')}
                </span>
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => setTimerRunning((r) => !r)}
                    className="w-9 h-9 rounded-full bg-[#E85D3F] hover:bg-[#D1492D] flex items-center justify-center transition"
                    aria-label={timerRunning ? 'Pause timer' : 'Start timer'}
                  >
                    {timerRunning ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4 ml-0.5" />}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setTimerRunning(false);
                      setSecondsLeft((currentStep.durationMinutes || 3) * 60);
                    }}
                    className="p-2 rounded-full bg-white/10 hover:bg-white/20 transition"
                    aria-label="Reset timer"
                  >
                    <RotateCcw className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setSecondsLeft((s) => s + 60)}
                    className="px-2.5 py-1 rounded-full bg-white/10 hover:bg-white/20 text-xs font-mono"
                  >
                    +1m
                  </button>
                </div>
              </div>

              <button
                type="button"
                onClick={toggleSpeak}
                className={`px-5 py-3.5 rounded-2xl text-sm font-bold inline-flex items-center gap-2 transition ${
                  isSpeaking
                    ? 'bg-[#74C69D] text-[#0F291E]'
                    : 'bg-white/10 hover:bg-white/20 text-white'
                }`}
              >
                {isSpeaking ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
                {isSpeaking ? 'Stop Voice Guide' : 'Read Step Aloud'}
              </button>

              <button
                type="button"
                onClick={() =>
                  setCompletedSteps((prev) => ({ ...prev, [stepIdx]: !prev[stepIdx] }))
                }
                className={`px-5 py-3.5 rounded-2xl text-sm font-bold inline-flex items-center gap-2 transition ${
                  completedSteps[stepIdx]
                    ? 'bg-[#2D6A4F] text-white'
                    : 'bg-white/10 hover:bg-white/20 text-white'
                }`}
              >
                <CheckCircle2 className="w-4 h-4" />
                {completedSteps[stepIdx] ? 'Step Done' : 'Mark Step Done'}
              </button>
            </div>
          </div>

          {/* Bottom Previous / Next Controls */}
          <div className="pt-6 border-t border-white/10 flex items-center justify-between gap-4">
            <button
              type="button"
              disabled={stepIdx === 0}
              onClick={() => setStepIdx((i) => Math.max(0, i - 1))}
              className="px-6 py-3.5 rounded-full bg-white/10 hover:bg-white/20 disabled:opacity-35 font-semibold text-sm inline-flex items-center gap-2 transition"
            >
              <ChevronLeft className="w-4 h-4" /> Previous
            </button>

            {stepIdx < totalSteps - 1 ? (
              <button
                type="button"
                onClick={() => {
                  setCompletedSteps((prev) => ({ ...prev, [stepIdx]: true }));
                  setStepIdx((i) => Math.min(totalSteps - 1, i + 1));
                }}
                className="px-8 py-3.5 rounded-full bg-[#E85D3F] hover:bg-[#D1492D] text-white font-bold text-sm inline-flex items-center gap-2 shadow-xl transition"
              >
                Next Step <ChevronRight className="w-4 h-4" />
              </button>
            ) : (
              <button
                type="button"
                onClick={handleFinishDish}
                className="px-8 py-3.5 rounded-full bg-[#74C69D] hover:bg-[#52B788] text-[#0F291E] font-extrabold text-sm inline-flex items-center gap-2 shadow-xl transition"
              >
                <CheckCircle2 className="w-5 h-5" /> Finish &amp; Serve Dish
              </button>
            )}
          </div>
        </main>

        {/* Ingredient Checklist Sidebar */}
        {showIngredients && (
          <aside className="lg:col-span-4 border-t lg:border-t-0 lg:border-l border-white/10 bg-[#143326] p-6 space-y-4 overflow-y-auto">
            <div className="flex items-center justify-between">
              <h3 className="font-display text-xl font-bold">Ingredient Checklist</h3>
              <span className="text-xs font-mono text-[#B7D4C3]">
                {recipe.servings * scale} servings
              </span>
            </div>
            <ul className="space-y-2.5">
              {recipe.ingredients.map((ing, i) => {
                const checked = Boolean(checkedIngredients[i]);
                const qty = Math.round(ing.quantity * scale * 100) / 100;
                return (
                  <li key={i}>
                    <button
                      type="button"
                      onClick={() =>
                        setCheckedIngredients((prev) => ({ ...prev, [i]: !prev[i] }))
                      }
                      className={`w-full text-left p-3 rounded-2xl border flex items-start gap-3 transition ${
                        checked
                          ? 'bg-[#0F291E]/60 border-white/5 text-white/45 line-through'
                          : 'bg-[#1B4332] border-white/10 text-white hover:border-[#74C69D]/50'
                      }`}
                    >
                      <span
                        className={`mt-0.5 w-5 h-5 rounded-md border flex items-center justify-center shrink-0 ${
                          checked ? 'bg-[#74C69D] border-[#74C69D] text-[#0F291E]' : 'border-white/40'
                        }`}
                      >
                        {checked && <Check className="w-3.5 h-3.5" />}
                      </span>
                      <span className="text-sm">
                        <strong className="font-mono text-[#F4845F]">
                          {qty} {ing.unit}
                        </strong>{' '}
                        {ing.name}
                      </span>
                    </button>
                  </li>
                );
              })}
            </ul>
          </aside>
        )}
      </div>
    </div>
  );
}
