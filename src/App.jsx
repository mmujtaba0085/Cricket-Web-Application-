import React from 'react';
import { useGameState } from './hooks/useGameState';
import Ground from './components/Ground';
import Scoreboard from './components/Scoreboard';
import BattingStyleSelector from './components/BattingStyleSelector';
import PowerBar from './components/PowerBar';
import Batsman from './components/Batsman';
import Ball from './components/Ball';
import ResultOverlay from './components/ResultOverlay';
import GameOver from './components/GameOver';
import './App.css';

/**
 * App — root component.
 *
 * Phase flow:
 *  idle → (Bowl clicked) → bowling → sliderActive → (HIT clicked)
 *  → swinging → result → (tap to continue) → idle | gameOver
 */
export default function App() {
  const {
    runs, wickets, ballsPlayed, overs, balls,
    battingStyle, gamePhase,
    sliderPos, lastResult, commentary,
    ballAnimating, swinging, isMatchOver,
    currentProbs,
    TOTAL_BALLS, TOTAL_WICKETS,
    selectStyle, startBall, handleClick, nextBall, restartGame,
  } = useGameState();

  // Phases where the main game screen (ground + controls) is visible
  const isPlayPhase = ['idle', 'bowling', 'sliderActive', 'swinging'].includes(gamePhase);

  return (
    <div className="app-root">
      {/* ── Header ── */}
      <header className="app-header">
        <h1 className="app-title">🏏 Cricket 2D</h1>
        <span className="app-subtitle">Roll No: 22i-2123 · Section A</span>
      </header>

      <main className="app-main">
        {/* ── Scoreboard ── */}
        <Scoreboard
          runs={runs}
          wickets={wickets}
          overs={overs}
          balls={balls}
          battingStyle={battingStyle}
          totalBalls={TOTAL_BALLS}
          totalWickets={TOTAL_WICKETS}
        />

        {/* ── Cricket Ground: Ball (top/bowler end) + Batsman (bottom) ── */}
        <Ground>
          <Ball animating={ballAnimating} />
          <Batsman swinging={swinging} />
        </Ground>

        {/* ── Batting Style Selector — visible only in 'idle' ── */}
        {gamePhase === 'idle' && (
          <BattingStyleSelector
            selected={battingStyle}
            onSelect={selectStyle}
            disabled={false}
          />
        )}

        {/* ── Power Bar + Bowl / HIT button ── */}
        {isPlayPhase && (
          <PowerBar
            probs={currentProbs}
            sliderPos={sliderPos}
            gamePhase={gamePhase}
            onBowl={startBall}
            onClick={handleClick}
          />
        )}
      </main>

      {/* ── Result Overlay — always shown after each ball ── */}
      {gamePhase === 'result' && lastResult && (
        <ResultOverlay
          result={lastResult}
          commentary={commentary}
          isMatchOver={isMatchOver}
          onNext={nextBall}
        />
      )}

      {/* ── Game Over ── */}
      {gamePhase === 'gameOver' && (
        <GameOver
          runs={runs}
          wickets={wickets}
          ballsPlayed={ballsPlayed}
          totalBalls={TOTAL_BALLS}
          totalWickets={TOTAL_WICKETS}
          onRestart={restartGame}
        />
      )}
    </div>
  );
}
