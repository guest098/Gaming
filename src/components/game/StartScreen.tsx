interface Props {
  onStart: () => void;
  highScore: number;
}

export default function StartScreen({ onStart, highScore }: Props) {
  return (
    <div className="absolute inset-0 flex flex-col items-center justify-center bg-background/95 z-20 backdrop-blur-sm">
      <div className="text-center">
        <p className="text-[10px] text-muted-foreground mb-2">— PRESENTS —</p>
        <h1 className="text-2xl text-primary game-text-glow mb-1 tracking-wider">LOW-END</h1>
        <h2 className="text-sm text-primary game-text-glow mb-1">GAMING</h2>
        <h2 className="text-lg text-accent game-text-glow mb-8">SIMULATOR 3D</h2>

        <div className="text-[8px] text-muted-foreground mb-6 space-y-1.5 max-w-[280px] mx-auto">
          <p>🏃 Run through a 3D world</p>
          <p>⭐ Collect coins for score</p>
          <p>💀 Dodge obstacles & enemies</p>
          <p>⚠️ Toggle low-end problems to suffer</p>
        </div>

        <div className="text-[7px] text-muted-foreground mb-6 space-y-1">
          <p>← → or A/D — Switch lanes</p>
          <p>SPACE or ↑ — Jump</p>
        </div>

        {highScore > 0 && (
          <p className="text-[9px] text-warning mb-4">🏆 HIGH SCORE: {highScore}</p>
        )}

        <button
          onClick={onStart}
          className="px-8 py-3 bg-primary text-primary-foreground text-xs game-glow hover:brightness-125 transition-all animate-blink"
        >
          ▶ START GAME
        </button>
      </div>
    </div>
  );
}
