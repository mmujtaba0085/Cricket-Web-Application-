import React from 'react';
import './Ball.css';

/**
 * Ball — cricket ball that plays a bowling animation.
 * The ball starts at the bowler end (top of pitch) and travels
 * toward the batsman (downward) when `animating` is true.
 */
export default function Ball({ animating }) {
  return (
    <div className={`ball-container ${animating ? 'bowling' : ''}`} aria-label="Cricket ball">
      <div className="cricket-ball">
        {/* Seam curved line */}
        <div className="seam seam-curve-1" />
        <div className="seam seam-curve-2" />
        {/* Shine highlight */}
        <div className="ball-shine" />
      </div>
    </div>
  );
}
