interface Props {
  onRestart: () => void;
}

export default function CrashOverlay({ onRestart }: Props) {
  return (
    <div className="absolute inset-0 bg-background/95 flex flex-col items-center justify-center z-30">
      <div className="border-2 border-destructive p-6 max-w-[320px] text-center space-y-4">
        <p className="text-destructive text-sm">💥 FATAL ERROR</p>
        <p className="text-[9px] text-foreground">
          Game crashed due to insufficient memory.
        </p>
        <div className="text-[7px] text-muted-foreground text-left space-y-0.5 bg-muted/30 p-2 border border-border">
          <p>Error code: 0xDEADBEEF</p>
          <p>Memory: 512MB / 512MB USED</p>
          <p>VRAM: 128MB / 128MB USED</p>
          <p>GPU: Generic Integrated Graphics</p>
          <p>Process terminated unexpectedly</p>
        </div>
        <button
          onClick={onRestart}
          className="px-5 py-2 bg-destructive text-destructive-foreground text-[9px] hover:brightness-125 transition-all"
        >
          🔄 RESTART GAME
        </button>
      </div>
    </div>
  );
}
