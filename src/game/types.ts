export interface SimulationState {
  lowFps: boolean;
  lagStutter: boolean;
  overheating: boolean;
  storageProblem: boolean;
  graphicsReduction: boolean;
  crashSimulation: boolean;
}

export interface PerformanceMetrics {
  fps: number;
  temperature: number;
  graphicsQuality: 'Ultra' | 'High' | 'Medium' | 'Low' | 'Potato';
}

export interface GameCallbacks {
  onScoreChange: (score: number) => void;
  onHealthChange: (health: number) => void;
  onGameOver: () => void;
  onCoinCollect: () => void;
  onHit: () => void;
}
