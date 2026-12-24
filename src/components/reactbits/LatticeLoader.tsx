"use client";

import { IconRefresh } from "@tabler/icons-react";

export function LatticeLoader({ error = false, onRetry }: { error?: boolean; onRetry?: () => void }) {
  return (
    <div className="lattice-loader" role="status" aria-live="polite">
      <div className={`lattice-grid ${error ? "lattice-error" : ""}`}>
        {Array.from({ length: 9 }, (_, i) => <span key={i} />)}
      </div>
      <span className="lattice-label">{error ? "Unable to load" : "Loading"}</span>
      {error && onRetry && <button className="lattice-retry" onClick={onRetry}><IconRefresh size={16} /> Retry</button>}
    </div>
  );
}
