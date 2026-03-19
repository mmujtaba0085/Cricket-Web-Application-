import React from 'react';
import './Batsman.css';

/**
 * Batsman — SVG figure.
 * `swinging` is true ONLY when the player has clicked HIT.
 * The bat-arm group rotates on swing; the whole figure bobs gently at idle.
 */
export default function Batsman({ swinging }) {
  return (
    <div className={`batsman-wrap ${swinging ? 'swinging' : 'idle-bob'}`} aria-label="Batsman">
      <svg
        viewBox="0 0 90 130"
        width="76"
        height="110"
        xmlns="http://www.w3.org/2000/svg"
        className="batsman-svg"
      >
        {/* ── Helmet ── */}
        <ellipse cx="45" cy="18" rx="15" ry="14" fill="#1a3a5c" />
        <rect x="30" y="25" width="30" height="7" rx="3" fill="#112233" />
        {/* ── Face ── */}
        <ellipse cx="45" cy="22" rx="11" ry="11" fill="#f5c380" />
        {/* ── Grille ── */}
        <rect x="36" y="25" width="18" height="5" rx="2" fill="#1a3a5c" opacity="0.75" />

        {/* ── Body / shirt (blue) ── */}
        <rect x="30" y="35" width="30" height="36" rx="7" fill="#1a4fd6" />
        {/* ── Shirt number ── */}
        <text x="45" y="57" textAnchor="middle" fontSize="10" fontWeight="bold" fill="#fff" opacity="0.7">7</text>

        {/* ── Pads (legs) ── */}
        <rect x="31" y="70" width="12" height="40" rx="6" fill="#e8e0c0" />
        <rect x="47" y="70" width="12" height="40" rx="6" fill="#e8e0c0" />
        {/* Pad lines */}
        <line x1="37" y1="76" x2="37" y2="106" stroke="#bbb0" strokeWidth="1.5" />
        <line x1="53" y1="76" x2="53" y2="106" stroke="#bbb0" strokeWidth="1.5" />

        {/* ── Shoes ── */}
        <ellipse cx="37" cy="110" rx="10" ry="4" fill="#222" />
        <ellipse cx="53" cy="110" rx="10" ry="4" fill="#222" />

        {/* ── Left arm (non-dominant) ── */}
        <line x1="30" y1="40" x2="14" y2="58" stroke="#f5c380" strokeWidth="8" strokeLinecap="round" />

        {/* ── Right arm + bat — rotates on swing ── */}
        <g className="bat-arm">
          {/* Arm */}
          <line x1="60" y1="40" x2="76" y2="58" stroke="#f5c380" strokeWidth="8" strokeLinecap="round" />
          {/* Bat handle */}
          <rect x="73" y="50" width="5" height="22" rx="2.5" fill="#c8a06a"
            transform="rotate(20 75 61)" />
          {/* Bat blade */}
          <rect x="69" y="68" width="12" height="30" rx="3" fill="#d4a96a"
            transform="rotate(20 75 83)" />
          {/* Bat edge highlight */}
          <rect x="79" y="68" width="3" height="30" rx="1.5" fill="#e8c890"
            transform="rotate(20 80 83)" opacity="0.65" />
        </g>
      </svg>
    </div>
  );
}
