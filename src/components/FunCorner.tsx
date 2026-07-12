import { useState, lazy, Suspense } from 'react';
import { Sparkles, X, Music2, Gamepad2, Smile } from 'lucide-react';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';

// Lazy-load the heavier legacy playful components — they only mount on demand.
const MusicToggle = lazy(() => import('@/components/MusicToggle'));
const StickmanMascot = lazy(() => import('@/components/StickmanMascot'));
const FloatingGame = lazy(() => import('@/components/FloatingGame'));

/**
 * FunCorner — one small discoverable easter-egg FAB (bottom-left) that
 * exposes the music toggle, mascot, and mini-games on tap. Replaces the
 * cluster of persistent overlays that used to be always on screen.
 */
const FunCorner = () => {
  const [showMusic, setShowMusic] = useState(false);
  const [showMascot, setShowMascot] = useState(false);
  const [showGames, setShowGames] = useState(false);

  return (
    <>
      <div className="fixed bottom-4 left-4 z-40">
        <Popover>
          <PopoverTrigger asChild>
            <button
              aria-label="Fun corner"
              title="Fun corner"
              className="w-11 h-11 rounded-full bg-card border border-border text-muted-foreground hover:text-primary hover:border-primary/60 shadow-soft transition-colors flex items-center justify-center"
            >
              <Sparkles className="w-5 h-5" />
            </button>
          </PopoverTrigger>
          <PopoverContent side="top" align="start" className="w-52 p-2">
            <div className="text-[11px] uppercase tracking-wider text-muted-foreground px-2 pt-1 pb-2">
              Easter eggs
            </div>
            <button
              onClick={() => setShowMusic((v) => !v)}
              className="w-full flex items-center gap-2 px-2 py-2 rounded-md text-sm hover:bg-secondary transition-colors"
            >
              <Music2 className="w-4 h-4 text-primary" />
              {showMusic ? 'Hide' : 'Play'} ambient music
            </button>
            <button
              onClick={() => setShowMascot((v) => !v)}
              className="w-full flex items-center gap-2 px-2 py-2 rounded-md text-sm hover:bg-secondary transition-colors"
            >
              <Smile className="w-4 h-4 text-primary" />
              {showMascot ? 'Dismiss' : 'Meet'} mascot
            </button>
            <button
              onClick={() => setShowGames((v) => !v)}
              className="w-full flex items-center gap-2 px-2 py-2 rounded-md text-sm hover:bg-secondary transition-colors"
            >
              <Gamepad2 className="w-4 h-4 text-primary" />
              {showGames ? 'Close' : 'Open'} mini-games
            </button>
          </PopoverContent>
        </Popover>
      </div>

      <Suspense fallback={null}>
        {showMusic && <MusicToggle />}
        {showMascot && <StickmanMascot />}
        {showGames && <FloatingGame />}
      </Suspense>
    </>
  );
};

export default FunCorner;
