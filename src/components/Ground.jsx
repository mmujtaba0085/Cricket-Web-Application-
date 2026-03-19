import React from 'react';
import './Ground.css';

/**
 * Ground — 2D cricket field visual.
 * Pure CSS/SVG layout: oval field, pitch, crease lines.
 */
export default function Ground({ children }) {
  return (
    <div className="ground-wrapper">
      {/* Oval outfield */}
      <div className="ground-oval">
        {/* Inner circle */}
        <div className="inner-circle" />
        {/* Pitch strip */}
        <div className="pitch-strip">
          {/* Crease lines */}
          <div className="crease crease-top" />
          <div className="stumps stumps-top">
            <span /><span /><span />
          </div>
          <div className="crease crease-bottom" />
          <div className="stumps stumps-bottom">
            <span /><span /><span />
          </div>
        </div>
        {/* Game area overlaid on top of pitch */}
        <div className="pitch-action">
          {children}
        </div>
      </div>
    </div>
  );
}
