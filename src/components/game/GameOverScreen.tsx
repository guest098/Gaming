interface Props {
  score: number;
  coins: number;
  highScore: number;
  onRestart: () => void;
}

export default function GameOverScreen({ score, coins, highScore, onRestart }: Props) {
  return (
    <div className="absolute inset-0 bg-background/90 flex flex-col items-center justify-center z-20 backdrop-blur-sm">
      <p className="text-accent text-xl mb-6 game-text-glow">💀 GAME OVER</p>
      <div className="space-y-2 text-center mb-6">
        <p className="text-[10px] text-foreground">SCORE: {score}</p>
        <p className="text-[9px] text-warning">COINS: ⭐ {coins}</p>
        <p className="text-[8px] text-muted-foreground">BEST: {highScore}</p>
      </div>
      <button
        onClick={onRestart}
        className="px-6 py-2.5 bg-primary text-primary-foreground text-[10px] game-glow hover:brightness-125 transition-all"
      >
        ▶ TRY AGAIN
      </button>
    </div>
  );
}
