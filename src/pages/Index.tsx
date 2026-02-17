import { useState, useCallback, useEffect, useRef } from 'react';
import { SimulationState, PerformanceMetrics } from '@/game/types';
import { playCoinSound, playHitSound, playGameOverSound, startBackgroundMusic, stopBackgroundMusic, resumeAudio } from '@/game/audio';
import GameScene from '@/components/game3d/GameScene';
import StartScreen from '@/components/game/StartScreen';
import GameOverScreen from '@/components/game/GameOverScreen';
import GameOverlay from '@/components/game/GameOverlay';
import CrashOverlay from '@/components/game/CrashOverlay';
import SimulationPanel from '@/components/game/SimulationPanel';

export default function Index() {
  const [isRunning, setIsRunning] = useState(false);
  const [isStarted, setIsStarted] = useState(false);
  const [gameOver, setGameOver] = useState(false);
  const [score, setScore] = useState(0);
  const [coins, setCoins] = useState(0);
  const [health, setHealth] = useState(3);
  const [highScore, setHighScore] = useState(0);
  const [resetKey, setResetKey] = useState(0);
  const healthRef = useRef(3);
  const scoreIntervalRef = useRef<number | null>(null);

  const [crashed, setCrashed] = useState(false);
  const [showStorageError, setShowStorageError] = useState(false);
  const [showGraphicsMsg, setShowGraphicsMsg] = useState(false);

  const [simState, setSimState] = useState<SimulationState>({
    lowFps: false,
    lagStutter: false,
    overheating: false,
    storageProblem: false,
    graphicsReduction: false,
    crashSimulation: false,
  });
  const [metrics, setMetrics] = useState<PerformanceMetrics>({
    fps: 60,
    temperature: 30,
    graphicsQuality: 'Ultra',
  });

  const startGame = useCallback(() => {
    resumeAudio();
    setIsRunning(true);
    setIsStarted(true);
    setGameOver(false);
    setCrashed(false);
    setScore(0);
    setCoins(0);
    setHealth(3);
    healthRef.current = 3;
    setMetrics({ fps: 60, temperature: 30, graphicsQuality: 'Ultra' });
    setResetKey(k => k + 1);
    startBackgroundMusic();
  }, []);

  const restartGame = useCallback(() => {
    setHighScore(h => Math.max(h, score));
    startGame();
  }, [startGame, score]);

  const handleGameOver = useCallback(() => {
    setIsRunning(false);
    setGameOver(true);
    setHighScore(h => Math.max(h, score));
    stopBackgroundMusic();
    playGameOverSound();
  }, [score]);

  const handleCoinCollect = useCallback(() => {
    setCoins(c => c + 1);
    setScore(s => s + 100);
    playCoinSound();
  }, []);

  const handleHit = useCallback(() => {
    setHealth(healthRef.current);
    playHitSound();
  }, []);

  // Score over time
  useEffect(() => {
    if (isRunning && !gameOver && !crashed) {
      scoreIntervalRef.current = window.setInterval(() => {
        setScore(s => s + 1);
      }, 100);
      return () => { if (scoreIntervalRef.current) clearInterval(scoreIntervalRef.current); };
    }
  }, [isRunning, gameOver, crashed]);

  // Crash simulation
  useEffect(() => {
    if (simState.crashSimulation && isRunning && !crashed) {
      const delay = 10000 + Math.random() * 20000;
      const t = setTimeout(() => {
        setCrashed(true);
        setIsRunning(false);
        stopBackgroundMusic();
      }, delay);
      return () => clearTimeout(t);
    }
  }, [simState.crashSimulation, isRunning, crashed]);

  // Storage error
  useEffect(() => {
    if (simState.storageProblem && isRunning) {
      let t: number;
      const show = () => {
        setShowStorageError(true);
        setTimeout(() => setShowStorageError(false), 3500);
        t = window.setTimeout(show, 12000 + Math.random() * 8000);
      };
      t = window.setTimeout(show, 3000);
      return () => clearTimeout(t);
    } else {
      setShowStorageError(false);
    }
  }, [simState.storageProblem, isRunning]);

  // Graphics reduction message
  useEffect(() => {
    if (simState.graphicsReduction && metrics.graphicsQuality !== 'Ultra') {
      setShowGraphicsMsg(true);
      const t = setTimeout(() => setShowGraphicsMsg(false), 3000);
      return () => clearTimeout(t);
    }
  }, [simState.graphicsReduction, metrics.graphicsQuality]);

  const toggleSim = useCallback((key: keyof SimulationState) => {
    setSimState(prev => ({ ...prev, [key]: !prev[key] }));
  }, []);

  const showOverheatWarning = simState.overheating && metrics.temperature > 60;

  return (
    <div className="min-h-screen bg-background flex items-center justify-center p-2 gap-3">
      {/* Game area */}
      <div className="relative border-2 border-border crt-curve overflow-hidden" style={{ width: 640, height: 480 }}>
        <div className="scanlines absolute inset-0 z-10 pointer-events-none" />

        <GameScene
          isRunning={isRunning && !crashed}
          simState={simState}
          metrics={metrics}
          setMetrics={setMetrics}
          onCoinCollect={handleCoinCollect}
          onHit={handleHit}
          onGameOver={handleGameOver}
          healthRef={healthRef}
          resetKey={resetKey}
        />

        {isRunning && !gameOver && !crashed && (
          <GameOverlay
            score={score}
            coins={coins}
            health={health}
            metrics={metrics}
            showStorageError={showStorageError}
            showOverheatWarning={showOverheatWarning}
            showGraphicsMessage={showGraphicsMsg}
          />
        )}

        {!isStarted && <StartScreen onStart={startGame} highScore={highScore} />}
        {gameOver && !crashed && (
          <GameOverScreen score={score} coins={coins} highScore={Math.max(highScore, score)} onRestart={restartGame} />
        )}
        {crashed && <CrashOverlay onRestart={restartGame} />}
      </div>

      {/* Side panel */}
      <div className="flex flex-col gap-2 w-[200px]">
        <SimulationPanel simState={simState} onToggle={toggleSim} />
        <div className="bg-card border border-border p-2 text-[7px] text-muted-foreground space-y-1">
          <p className="text-primary text-[8px] mb-1">🎮 CONTROLS</p>
          <p>← → or A/D: Switch lanes</p>
          <p>SPACE or ↑: Jump</p>
          <p>Collect ⭐ avoid 💀</p>
        </div>
        <div className="bg-card border border-border p-2 text-[6px] text-muted-foreground">
          <p className="text-primary text-[7px] mb-1">🔊 AUDIO</p>
          <p>Music & SFX play automatically</p>
        </div>
      </div>
    </div>
  );
}
