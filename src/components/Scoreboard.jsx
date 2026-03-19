import React from 'react';
import './Scoreboard.css';

/** Scoreboard — runs / wickets / overs / balls / mode */
export default function Scoreboard({
  runs, wickets, overs, balls,
  battingStyle, totalBalls, totalWickets
}) {
  const ballsPlayed   = overs * 6 + balls;
  const ballsLeft     = totalBalls - ballsPlayed;
  const wicketsLeft   = totalWickets - wickets;

  return (
    <div className="scoreboard">
      {/* ── Main score row ── */}
      <div className="scoreboard-main">
        <div className="score-runs-block">
          <span className="score-runs">{runs}</span>
          <span className="score-sep">/</span>
          <span className="score-wickets">{wickets}</span>
        </div>

        <div className="score-overs-block">
          <span className="overs-label">Overs</span>
          <span className="overs-value">{overs}.{balls}</span>
          <span className="overs-total">/ 2.0</span>
        </div>
      </div>

      {/* ── Meta info row ── */}
      <div className="scoreboard-meta">
        <span
          className={`mode-badge ${battingStyle === 'aggressive' ? 'mode-aggressive' : 'mode-defensive'}`}
        >
          {battingStyle === 'aggressive' ? '⚡ Aggressive' : '🛡️ Defensive'}
        </span>

        <div className="meta-pills">
          <span className="pill">
            🎯 {ballsLeft} ball{ballsLeft !== 1 ? 's' : ''} left
          </span>
          <span className={`pill ${wicketsLeft === 0 ? 'pill-danger' : ''}`}>
            💀 {wicketsLeft} wicket{wicketsLeft !== 1 ? 's' : ''} left
          </span>
        </div>
      </div>

      {/* ── Over progress dots ── */}
      <div className="over-dots">
        {Array.from({ length: totalBalls }).map((_, i) => (
          <span
            key={i}
            className={`dot ${i < ballsPlayed ? 'dot-played' : ''} ${i % 6 === 5 ? 'dot-end-over' : ''}`}
            title={`Ball ${i + 1}`}
          />
        ))}
      </div>
    </div>
  );
}
