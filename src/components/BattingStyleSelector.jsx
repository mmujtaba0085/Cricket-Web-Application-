import React from 'react';
import './BattingStyleSelector.css';

/**
 * BattingStyleSelector — two style buttons shown during 'idle' phase.
 * Selecting a style updates state immediately; Bowl button is separate.
 */
export default function BattingStyleSelector({ selected, onSelect, disabled }) {
  return (
    <div className="style-selector">
      <p className="selector-label">Select Batting Style</p>
      <div className="style-buttons">

        <button
          id="btn-aggressive"
          className={`style-btn aggressive ${selected === 'aggressive' ? 'selected' : ''}`}
          onClick={() => !disabled && onSelect('aggressive')}
          disabled={disabled}
          aria-pressed={selected === 'aggressive'}
        >
          <span className="style-icon">⚡</span>
          <span className="style-name">Aggressive</span>
          <span className="style-desc">High risk · High reward</span>
          <div className="style-probs">
            <span>W: 40%</span><span>6: 15%</span><span>4: 10%</span>
          </div>
        </button>

        <button
          id="btn-defensive"
          className={`style-btn defensive ${selected === 'defensive' ? 'selected' : ''}`}
          onClick={() => !disabled && onSelect('defensive')}
          disabled={disabled}
          aria-pressed={selected === 'defensive'}
        >
          <span className="style-icon">🛡️</span>
          <span className="style-name">Defensive</span>
          <span className="style-desc">Low risk · Safe runs</span>
          <div className="style-probs">
            <span>W: 15%</span><span>6: 1%</span><span>1-2: 48%</span>
          </div>
        </button>

      </div>
    </div>
  );
}
