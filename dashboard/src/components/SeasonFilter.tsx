"use client";

interface SeasonFilterProps {
  seasons: string[];
  selected: string;
  onChange: (season: string) => void;
}

export default function SeasonFilter({
  seasons,
  selected,
  onChange,
}: SeasonFilterProps) {
  return (
    <div className="flex items-center gap-2">
      <span className="text-xs text-muted">Season:</span>
      <div className="flex gap-1">
        {seasons.map((s) => (
          <button
            key={s}
            onClick={() => onChange(s)}
            className={`rounded-md px-3 py-1.5 text-xs font-medium transition-all ${
              selected === s
                ? "bg-accent text-white"
                : "bg-white/5 text-muted hover:bg-white/10 hover:text-white"
            }`}
          >
            {s}
          </button>
        ))}
      </div>
    </div>
  );
}
