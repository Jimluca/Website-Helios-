"use client";

// Knoppen om op één niveau te filteren ("Alle niveaus", "MBO 4", "HBO Bachelor" ...), met het aantal opleidingen.
export default function LevelFilter({ levels, active, onChange }: { levels: { level: string; count: number }[]; active: string | null; onChange: (level: string | null) => void }) {
  if (levels.length < 2) return null;
  const total = levels.reduce((sum, l) => sum + l.count, 0);

  return (
    <div className="zk-levels" role="group" aria-label="Filter op niveau">
      <button type="button" className={`zk-chip${active === null ? " is-on" : ""}`} aria-pressed={active === null} onClick={() => onChange(null)}>
        Alle niveaus <span className="zk-chip-count">{total}</span>
      </button>
      {levels.map((l) => (
        <button key={l.level} type="button" className={`zk-chip${active === l.level ? " is-on" : ""}`} aria-pressed={active === l.level} onClick={() => onChange(l.level)}>
          {l.level} <span className="zk-chip-count">{l.count}</span>
        </button>
      ))}
    </div>
  );
}
