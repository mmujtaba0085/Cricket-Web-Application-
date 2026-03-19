import React from 'react';
import { OUTCOMES } from '../constants/probabilities';
import './PowerBar.css';

/**
 * PowerBar — probability-segmented bar + slider.
 *
 * Props:
 *   probs      {number[]}  — probability array aligned with OUTCOMES
 *   sliderPos  {number}    — [0,1) current slider x-position
 *   gamePhase  {string}    — current game phase (idle|bowling|sliderActive|swinging)
 *   onBowl     {function}  — Bowl button handler
 *   onClick    {function}  — HIT button / bar-click handler
 */
export default function PowerBar({ probs, sliderPos, gamePhase, onBowl, onClick }) {
  const active  = gamePhase === 'sliderActive';
  const isBowl  = gamePhase === 'idle';
  const swinging = gamePhase === 'swinging';

  // Build segment data
  const segments = OUTCOMES.map((o, i) => ({
    key:   o.key,
    label: o.label,
    color: o.color,
    width: probs[i] * 100,
  }));

  const sliderPercent = sliderPos * 100;

  return (
    <div className="powerbar-section">
      <div className="powerbar-header">
        <span className="powerbar-title">⚡ Power Bar</span>
        <span className="powerbar-hint">
          {active   ? '👆 Click HIT or the bar to play shot!'
          : isBowl  ? 'Select style & press Bowl'
          : gamePhase === 'bowling' ? '⏳ Waiting for delivery…'
          : swinging ? '🏏 Shot played!'
          : ''}
        </span>
      </div>

      {/* ── Segmented bar track ── */}
      <div
        className={`powerbar-track ${active ? 'powerbar-active' : ''}`}
        onClick={active ? onClick : undefined}
        role={active ? 'button' : undefined}
        tabIndex={active ? 0 : -1}
        onKeyDown={active ? (e) => (e.key === ' ' || e.key === 'Enter') && onClick() : undefined}
        aria-label="Power bar — click to determine shot outcome"
        aria-disabled={!active}
      >
        {segments.map((seg, i) => (
          <div
            key={seg.key}
            className="powerbar-segment"
            style={{
              width: `${seg.width}%`,
              background: seg.color,
              borderRadius: i === 0 ? '6px 0 0 6px'
                          : i === segments.length - 1 ? '0 6px 6px 0'
                          : '0',
            }}
            title={`${seg.label}: ${seg.width.toFixed(0)}%`}
          />
        ))}

        {/* ── Moving slider thumb ── */}
        <div
          className={`powerbar-slider ${active ? 'slider-glow' : ''}`}
          style={{ left: `${sliderPercent}%` }}
          aria-hidden="true"
        />
      </div>

      {/* ── Probability Legend ── */}
      <div className="powerbar-legend">
        {segments.map((seg) => (
          <div key={seg.key} className="legend-item">
            <span className="legend-dot" style={{ background: seg.color }} />
            <span className="legend-label">{seg.label}</span>
            <span className="legend-pct">{seg.width.toFixed(0)}%</span>
          </div>
        ))}
      </div>

      {/* ── Action Buttons ── */}
      {isBowl && (
        <button id="btn-bowl" className="bowl-btn" onClick={onBowl}>
          🏏 Bowl!
        </button>
      )}
      {active && (
        <button id="btn-hit" className="hit-btn pulse" onClick={onClick}>
          🎯 HIT!
        </button>
      )}
      {gamePhase === 'bowling' && (
        <div className="bowling-waiting">Ball incoming…</div>
      )}
    </div>
  );
}
