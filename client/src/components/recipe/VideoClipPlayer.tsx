import React, { useEffect, useRef, useState } from 'react';
import { Play, Pause, RotateCcw, Sparkles, Volume2, VolumeX } from 'lucide-react';
import type { Recipe } from '@/types';

interface VideoClipPlayerProps {
  recipe: Recipe;
  compact?: boolean;
}

/**
 * Interactive HTML5 Canvas culinary preview clip player.
 * Renders smooth motion framing over the dish photography with synchronized step highlights,
 * real play/pause/seek controls, and optional Web Speech narration so clips never rely on broken URLs.
 */
export function VideoClipPlayer({ recipe, compact = false }: VideoClipPlayerProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const imgRef = useRef<HTMLImageElement | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isMuted, setIsMuted] = useState(true);
  const [progress, setProgress] = useState(0); // 0..100
  const [imgLoaded, setImgLoaded] = useState(false);

  const duration = recipe.videoClip?.durationSeconds || 24;
  const highlights = recipe.videoClip?.highlights?.length
    ? recipe.videoClip.highlights
    : recipe.steps.slice(0, 3).map((s) => s.title);

  useEffect(() => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.src = recipe.videoClip?.thumbnail || recipe.image;
    img.onload = () => {
      imgRef.current = img;
      setImgLoaded(true);
    };
  }, [recipe.image, recipe.videoClip?.thumbnail]);

  useEffect(() => {
    if (!isPlaying) return;
    const intervalMs = 50;
    const step = (intervalMs / 1000 / duration) * 100;
    const timer = setInterval(() => {
      setProgress((prev) => {
        if (prev + step >= 100) {
          setIsPlaying(false);
          return 100;
        }
        return prev + step;
      });
    }, intervalMs);

    return () => clearInterval(timer);
  }, [isPlaying, duration]);

  useEffect(() => {
    if (!isMuted && isPlaying && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
      const text = `${recipe.title}. Key techniques: ${highlights.join('. ')}`;
      const utter = new SpeechSynthesisUtterance(text);
      utter.rate = 0.98;
      window.speechSynthesis.speak(utter);
    } else if ('speechSynthesis' in window && (!isPlaying || isMuted)) {
      window.speechSynthesis.cancel();
    }
    return () => {
      if ('speechSynthesis' in window) window.speechSynthesis.cancel();
    };
  }, [isPlaying, isMuted, recipe.title, highlights]);

  useEffect(() => {
    const canvas = canvasRef.current;
    const img = imgRef.current;
    if (!canvas || !img || !imgLoaded) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const w = canvas.width;
    const h = canvas.height;
    const t = progress / 100;

    // Smooth Ken Burns zoom & pan across the dish
    const zoom = 1 + 0.14 * Math.sin(t * Math.PI);
    const panX = (t - 0.5) * 28;
    const panY = Math.sin(t * Math.PI * 2) * 10;

    ctx.clearRect(0, 0, w, h);
    ctx.save();
    ctx.translate(w / 2 + panX, h / 2 + panY);
    ctx.scale(zoom, zoom);

    const imgAspect = img.width / img.height;
    const canvasAspect = w / h;
    let drawW = w;
    let drawH = h;
    if (imgAspect > canvasAspect) {
      drawH = h;
      drawW = h * imgAspect;
    } else {
      drawW = w;
      drawH = w / imgAspect;
    }
    ctx.drawImage(img, -drawW / 2, -drawH / 2, drawW, drawH);
    ctx.restore();

    // Editorial dark vignette at bottom for caption clarity
    const grad = ctx.createLinearGradient(0, h * 0.45, 0, h);
    grad.addColorStop(0, 'rgba(15, 41, 30, 0)');
    grad.addColorStop(1, 'rgba(15, 41, 30, 0.85)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);

    // Highlight Pill Caption
    const segIdx = Math.min(
      highlights.length - 1,
      Math.floor((t * highlights.length) % highlights.length)
    );
    const activeCaption = highlights[segIdx] || recipe.title;

    ctx.fillStyle = 'rgba(255, 253, 249, 0.94)';
    ctx.font = '600 15px "Plus Jakarta Sans", sans-serif';
    ctx.fillText(`Step Focus ${segIdx + 1}/${highlights.length}: ${activeCaption}`, 20, h - 22);
  }, [progress, imgLoaded, highlights, recipe.title]);

  const activeHighlightIndex = Math.min(
    highlights.length - 1,
    Math.floor(((progress / 100) * highlights.length) % highlights.length)
  );
  const currentSec = Math.round((progress / 100) * duration);

  const togglePlay = () => {
    if (progress >= 100) setProgress(0);
    setIsPlaying((p) => !p);
  };

  return (
    <div className="rounded-3xl overflow-hidden bg-[#0F291E] text-[#FFFDF9] shadow-lg">
      <div className={`relative ${compact ? 'aspect-[16/10]' : 'aspect-video'} bg-[#1B4332]`}>
        <canvas
          ref={canvasRef}
          width={800}
          height={compact ? 500 : 450}
          className="w-full h-full object-cover block"
        />

        {/* Top badge */}
        <div className="absolute top-3 left-3 right-3 flex items-center justify-between pointer-events-none">
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-black/50 backdrop-blur-md text-xs font-semibold">
            <Sparkles className="w-3.5 h-3.5 text-[#F4845F]" />
            Culinary Technique Clip
          </span>
          <span className="px-2.5 py-1 rounded-full bg-black/50 backdrop-blur-md font-mono text-xs">
            0:{String(currentSec).padStart(2, '0')} / 0:{String(duration).padStart(2, '0')}
          </span>
        </div>

        {/* Center Play overlay when paused */}
        {!isPlaying && (
          <button
            type="button"
            onClick={togglePlay}
            aria-label="Play recipe tutorial clip"
            className="absolute inset-0 flex items-center justify-center bg-black/20 hover:bg-black/30 transition group"
          >
            <span className="w-16 h-16 rounded-full bg-[#E85D3F] text-white flex items-center justify-center shadow-2xl group-hover:scale-110 transition-transform">
              <Play className="w-7 h-7 fill-white ml-1" />
            </span>
          </button>
        )}
      </div>

      {/* Controls Bar */}
      <div className="p-4 space-y-3 bg-[#153527]">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={togglePlay}
            aria-label={isPlaying ? 'Pause clip' : 'Play clip'}
            className="w-9 h-9 rounded-full bg-[#E85D3F] hover:bg-[#D1492D] text-white flex items-center justify-center transition shrink-0"
          >
            {isPlaying ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4 ml-0.5" />}
          </button>

          <input
            type="range"
            min={0}
            max={100}
            value={progress}
            onChange={(e) => setProgress(Number(e.target.value))}
            aria-label="Seek video clip"
            className="flex-1 accent-[#E85D3F] cursor-pointer h-1.5"
          />

          <button
            type="button"
            onClick={() => {
              setProgress(0);
              setIsPlaying(true);
            }}
            aria-label="Replay clip"
            className="p-2 rounded-full text-white/75 hover:text-white hover:bg-white/10 transition"
          >
            <RotateCcw className="w-4 h-4" />
          </button>

          <button
            type="button"
            onClick={() => setIsMuted((m) => !m)}
            aria-label={isMuted ? 'Unmute voice guide' : 'Mute voice guide'}
            className="p-2 rounded-full text-white/75 hover:text-white hover:bg-white/10 transition"
          >
            {isMuted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4 text-[#74C69D]" />}
          </button>
        </div>

        <div className="flex flex-wrap gap-2">
          {highlights.map((h, i) => (
            <button
              key={i}
              type="button"
              onClick={() => {
                setProgress(Math.round((i / highlights.length) * 100));
                setIsPlaying(true);
              }}
              className={`text-xs px-2.5 py-1 rounded-full transition ${
                activeHighlightIndex === i
                  ? 'bg-[#E85D3F] text-white font-semibold'
                  : 'bg-white/10 text-white/80 hover:bg-white/20'
              }`}
            >
              {i + 1}. {h}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
