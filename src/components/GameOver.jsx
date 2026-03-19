import React from 'react';
import './GameOver.css';

/**
 * GameOver — shown at the end of the match.
 * Displays final score, result message, and a restart button.
 */
export default function GameOver({ runs, wickets, ballsPlayed, totalBalls, totalWickets, onRestart }) {
  const dismissed   = wickets >= totalWickets;
  const allOut      = dismissed && ballsPlayed < totalBalls;
  const ballsFaced  = ballsPlayed;
  const overs       = Math.floor(ballsPlayed / 6);
  const balls       = ballsPlayed % 6;

  let resultHeading, resultSub;
  if (runs >= 60) {
    resultHeading = "🏆 Champion Innings!";
    resultSub = "What a sensational display of batting!";
  } else if (runs >= 40) {
    resultHeading = "🔥 Great Knock!";
    resultSub = "Solid innings, the crowd loved it!";
  } else if (runs >= 20) {
    resultHeading = "👏 Decent Effort!";
    resultSub = "Room to improve — try the aggressive mode!";
  } else {
    resultHeading = allOut ? "💀 Bowled Out!" : "⏱️ Time's Up!";
    resultSub = "Better luck next time!";
  }

  return (
    <div className="gameover-overlay" role="dialog" aria-label="Game Over">
      <div className="gameover-card">
        <div className="gameover-trophy">🏏</div>
        <h1 className="gameover-heading">{resultHeading}</h1>
        <p className="gameover-sub">{resultSub}</p>

        <div className="gameover-stats">
          <div className="stat-block">
            <span className="stat-value stat-runs">{runs}</span>
            <span className="stat-label">Runs</span>
          </div>
          <div className="stat-divider" />
          <div className="stat-block">
            <span className="stat-value stat-wickets">{wickets}</span>
            <span className="stat-label">Wickets</span>
          </div>
          <div className="stat-divider" />
          <div className="stat-block">
            <span className="stat-value stat-overs">{overs}.{balls}</span>
            <span className="stat-label">Overs</span>
          </div>
        </div>

        <div className="gameover-summary">
          {dismissed
            ? `Dismissed for ${runs} runs in ${overs}.${balls} overs`
            : `Batted all ${overs}.${balls} overs for ${runs} runs`}
        </div>

        <button id="btn-restart" className="restart-btn" onClick={onRestart}>
          🔄 Play Again
        </button>
      </div>
    </div>
  );
}
