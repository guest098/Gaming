import { PerformanceMetrics } from '@/game/types';

interface Props {
  score: number;
  coins: number;
  health: number;
  metrics: PerformanceMetrics;
  showStorageError: boolean;
  showOverheatWarning: boolean;
  showGraphicsMessage: boolean;
}

export default function GameOverlay({ score, coins, health, metrics, showStorageError, showOverheatWarning, showGraphicsMessage }: Props) {
  return (
    <>
      {/* Top HUD */}
      <div className="absolute top-3 left-3 right-3 flex justify-between items-start z-10 pointer-events-none">
        <div className="space-y-1.5">
          <p className="text-[9px] text-foreground game-text-glow">SCORE: {score}</p>
          <p className="text-[8px] text-warning">⭐ {coins}</p>
          <div className="flex gap-1 mt-1">
            {[...Array(3)].map((_, i) => (
              <div
                key={i}
                className={`w-5 h-3 border transition-colors ${
                  i < health ? 'border-accent bg-accent/80' : 'border-border bg-muted/30'
                }`}
              />
            ))}
          </div>
        </div>
        <div className="text-right space-y-0.5 bg-background/60 px-2 py-1 border border-border">
          <p className={`text-[8px] font-bold ${metrics.fps < 20 ? 'text-accent' : metrics.fps < 40 ? 'text-warning' : 'text-primary'}`}>
            {metrics.fps} FPS
          </p>
          <p className="text-[7px] text-muted-foreground">Q: {metrics.graphicsQuality}</p>
          {metrics.temperature > 40 && (
            <p className="text-[7px] text-warning">🌡 {Math.round(metrics.temperature)}°C</p>
          )}
        </div>
      </div>

      {/* Warning popups */}
      {showOverheatWarning && (
        <div className="absolute top-16 left-1/2 -translate-x-1/2 bg-warning/90 text-warning-foreground px-4 py-2 z-10 text-[8px] text-center border-2 border-warning animate-pulse">
          🔥 DEVICE OVERHEATING<br />PERFORMANCE REDUCED
        </div>
      )}

      {showStorageError && (
        <div className="absolute top-1/3 left-1/2 -translate-x-1/2 bg-destructive/95 text-destructive-foreground px-5 py-4 z-10 text-[8px] text-center border-2 border-destructive max-w-[300px]">
          ❌ STORAGE ERROR<br /><br />
          Not enough storage to load HD textures.<br />
          <span className="text-[7px] opacity-80">Loading low-res assets...</span>
          <div className="mt-2 w-full bg-destructive-foreground/20 h-1.5">
            <div className="bg-destructive-foreground h-full animate-pulse" style={{ width: '60%' }} />
          </div>
        </div>
      )}

      {showGraphicsMessage && (
        <div className="absolute bottom-16 left-1/2 -translate-x-1/2 bg-secondary/90 text-secondary-foreground px-4 py-2 z-10 text-[8px] text-center border border-border">
          📉 Graphics reduced for performance
        </div>
      )}
    </>
  );
}
