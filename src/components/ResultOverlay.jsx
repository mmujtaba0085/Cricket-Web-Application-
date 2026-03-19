import React, { useEffect, useState } from 'react';
import './ResultOverlay.css';

/**
 * ResultOverlay — shown after every delivery.
 *
 * Props:
 *   result      — OUTCOMES entry (has .key, .label, .color, .runs)
 *   commentary  — string
 *   isMatchOver — boolean: if true, button says "See Final Score" instead of "Next Ball"
 *   onNext      — called when user clicks to continue
 */
export default function ResultOverlay({ result, commentary, isMatchOver, onNext }) {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    if (result) {
      // Small tick so the component mounts before the transition fires
      const t = requestAnimationFrame(() => setVisible(true));
      return () => cancelAnimationFrame(t);
    }
  }, [result]);

  if (!result) return null;

  const isWicket   = result.key === 'wicket';
  const isBoundary = result.key === 'six' || result.key === 'four';

  return (
    <div
      className={`result-overlay
        ${visible         ? 'result-visible'    : ''}
        ${isWicket        ? 'overlay-wicket'    : ''}
        ${isBoundary      ? 'overlay-boundary'  : ''}
        ${!isWicket && !isBoundary ? 'overlay-normal' : ''}`}
      onClick={onNext}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && onNext()}
      aria-label="Click to continue"
    >
      <div className="result-card" onClick={(e) => e.stopPropagation()}>
        {/* Outcome emoji */}
        <div className="result-emoji">
          {isWicket ? '💀' : isBoundary ? '🔥' : '✅'}
        </div>

        {/* Outcome label */}
        <div className="result-label" style={{ color: result.color }}>
          {result.label}
        </div>

        {/* Runs badge */}
        {result.runs != null && (
          <div className="result-runs-badge" style={{ borderColor: result.color }}>
            {result.runs === 0
              ? 'Dot Ball'
              : `+${result.runs} ${result.runs === 1 ? 'run' : 'runs'}`}
          </div>
        )}

        {/* Commentary */}
        <div className="result-commentary-box">
          <span className="commentary-icon">🎙️</span>
          <p className="result-commentary">"{commentary}"</p>
        </div>

        {/* Continue button */}
        <button
          className={`result-continue-btn ${isMatchOver ? 'btn-gameover' : 'btn-next'}`}
          onClick={onNext}
        >
          {isMatchOver ? '📊 See Final Score' : '▶ Next Ball'}
        </button>
      </div>
    </div>
  );
}
