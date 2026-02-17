import { SimulationState } from '@/game/types';

interface Props {
  simState: SimulationState;
  onToggle: (key: keyof SimulationState) => void;
}

const toggles: { key: keyof SimulationState; label: string; desc: string; icon: string }[] = [
  { key: 'lowFps', label: 'LOW FPS', desc: 'Cap at 15 FPS', icon: '🐌' },
  { key: 'lagStutter', label: 'LAG/STUTTER', desc: 'Random freezes', icon: '⚡' },
  { key: 'overheating', label: 'OVERHEAT', desc: 'Gradual temp rise', icon: '🔥' },
  { key: 'storageProblem', label: 'STORAGE', desc: 'Asset load errors', icon: '💾' },
  { key: 'graphicsReduction', label: 'GFX REDUCE', desc: 'Auto downgrade', icon: '📉' },
  { key: 'crashSimulation', label: 'CRASH SIM', desc: 'Random crash', icon: '💥' },
];

export default function SimulationPanel({ simState, onToggle }: Props) {
  return (
    <div className="bg-card border border-border p-3 space-y-2 w-full">
      <h3 className="text-[9px] text-primary game-text-glow text-center mb-2">
        ⚙ PROBLEM TOGGLES
      </h3>
      {toggles.map(({ key, label, desc, icon }) => (
        <button
          key={key}
          onClick={() => onToggle(key)}
          className={`w-full flex items-center justify-between px-2 py-1.5 border text-[7px] transition-all ${
            simState[key]
              ? 'border-accent bg-accent/10 text-accent'
              : 'border-border bg-muted/30 text-muted-foreground hover:border-primary/50'
          }`}
        >
          <div className="text-left flex items-center gap-1.5">
            <span className="text-[10px]">{icon}</span>
            <div>
              <p className="text-[7px]">{label}</p>
              <p className="text-[5px] opacity-70">{desc}</p>
            </div>
          </div>
          <span className={`text-[9px] font-bold ${simState[key] ? 'text-accent' : 'text-muted-foreground'}`}>
            {simState[key] ? 'ON' : 'OFF'}
          </span>
        </button>
      ))}
    </div>
  );
}
