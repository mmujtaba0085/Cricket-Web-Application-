import { useState, useRef, useCallback, useEffect } from 'react';
import {
  OUTCOMES,
  AGGRESSIVE_PROBS,
  DEFENSIVE_PROBS,
  buildBreakpoints,
  resolveOutcome,
} from '../constants/probabilities';
import { getCommentary } from '../constants/commentary';

// ─── Match Config ──────────────────────────────────────────────
const TOTAL_BALLS   = 12; // 2 overs
const TOTAL_WICKETS = 2;

// Slider speed: completes one full left→right traversal every SLIDER_PERIOD_MS ms
const SLIDER_PERIOD_MS = 1800;

// Ball animation duration in ms — slider must NOT start until ball arrives
const BALL_ANIM_DURATION_MS = 600;

/**
 * Game phase FSM:
 *   'idle'        — fresh start, style already selected; Bowl button visible
 *   'bowling'     — ball flying; slider NOT yet moving (waiting for ball to arrive)
 *   'sliderActive'— ball arrived; slider moving; player must click HIT
 *   'swinging'    — player clicked; bat swing plays; result being resolved
 *   'result'      — ResultOverlay shown (always, even on last ball)
 *   'gameOver'    — match finished; GameOver screen shown
 */
export function useGameState() {
  const [runs,          setRuns]          = useState(0);
  const [wickets,       setWickets]       = useState(0);
  const [ballsPlayed,   setBallsPlayed]   = useState(0);
  const [battingStyle,  setBattingStyle]  = useState('aggressive');
  const [gamePhase,     setGamePhase]     = useState('idle');
  const [sliderPos,     setSliderPos]     = useState(0);
  const [lastResult,    setLastResult]    = useState(null);  // OUTCOMES entry
  const [commentary,    setCommentary]    = useState('');
  const [ballAnimating, setBallAnimating] = useState(false); // ball flying
  const [swinging,      setSwinging]      = useState(false); // bat swing
  const [isMatchOver,   setIsMatchOver]   = useState(false); // flag used in result

  // Refs to avoid stale closures inside rAF loop
  const sliderPosRef = useRef(0);
  const animFrameRef = useRef(null);
  const startTimeRef = useRef(null);
  const pausedRef    = useRef(false);
  // Snapshot clicked value synchronously (avoid async state)
  const clickedPosRef = useRef(null);

  // ─── Slider loop ─────────────────────────────────────────────
  const startSlider = useCallback(() => {
    pausedRef.current = false;
    startTimeRef.current = null;

    const tick = (ts) => {
      if (pausedRef.current) return;
      if (!startTimeRef.current) startTimeRef.current = ts;
      const elapsed = ts - startTimeRef.current;
      // Triangle wave: 0→1→0→1…
      const cycle = (elapsed % (SLIDER_PERIOD_MS * 2)) / (SLIDER_PERIOD_MS * 2);
      const pos = cycle < 0.5 ? cycle * 2 : 2 - cycle * 2;
      sliderPosRef.current = pos;
      setSliderPos(pos);
      animFrameRef.current = requestAnimationFrame(tick);
    };
    animFrameRef.current = requestAnimationFrame(tick);
  }, []);

  const stopSlider = useCallback(() => {
    pausedRef.current = true;
    if (animFrameRef.current) cancelAnimationFrame(animFrameRef.current);
  }, []);

  // Cleanup
  useEffect(() => () => stopSlider(), [stopSlider]);

  // ─── Actions ──────────────────────────────────────────────────

  /** Select batting style (allowed only in 'idle') */
  const selectStyle = useCallback((style) => {
    setBattingStyle(style);
  }, []);

  /**
   * Bowl — starts the delivery sequence:
   *  1. Ball animation plays (BALL_ANIM_DURATION_MS)
   *  2. After ball arrives → slider starts (phase 'sliderActive')
   */
  const startBall = useCallback(() => {
    setBallAnimating(true);
    setSwinging(false);
    setSliderPos(0);
    sliderPosRef.current = 0;
    setGamePhase('bowling');

    // After ball animation completes → activate slider
    setTimeout(() => {
      setBallAnimating(false);
      setGamePhase('sliderActive');
      startSlider();
    }, BALL_ANIM_DURATION_MS);
  }, [startSlider]);

  /**
   * Handle HIT click — only active when phase is 'sliderActive'.
   * Sequence:
   *  1. Freeze slider, snapshot position
   *  2. Trigger bat swing (visual)
   *  3. After swing (500ms) → resolve outcome, update score, show result
   */
  const handleClick = useCallback(() => {
    if (gamePhase !== 'sliderActive') return;

    // 1. Freeze slider immediately, capture position
    stopSlider();
    clickedPosRef.current = sliderPosRef.current;

    // 2. Trigger bat swing animation
    setSwinging(true);
    setGamePhase('swinging');

    // 3. After swing plays out, resolve outcome
    setTimeout(() => {
      setSwinging(false);

      const pos = clickedPosRef.current;

      // Deterministic outcome resolution
      const probs       = battingStyle === 'aggressive' ? AGGRESSIVE_PROBS : DEFENSIVE_PROBS;
      const breakpoints = buildBreakpoints(probs);
      const idx         = resolveOutcome(pos, breakpoints);
      const outcome     = OUTCOMES[idx];

      // Commentary
      const commentaryKey =
        outcome.key === 'wicket' ? 'wicket'
        : outcome.key === 'six'  ? 'six'
        : outcome.key === 'four' ? 'four'
        : outcome.key === 'three'? 'three'
        : outcome.key === 'two'  ? 'two'
        : outcome.key === 'one'  ? 'one'
        : 'dot';
      setCommentary(getCommentary(commentaryKey));

      // Update score
      const newBalls   = ballsPlayed + 1;
      const newWickets = outcome.key === 'wicket' ? wickets + 1 : wickets;
      const newRuns    = outcome.runs != null ? runs + outcome.runs : runs;

      setBallsPlayed(newBalls);
      setWickets(newWickets);
      setRuns(newRuns);
      setLastResult(outcome);

      // Always show result first — even on last ball
      const matchOver = (newWickets >= TOTAL_WICKETS || newBalls >= TOTAL_BALLS);
      setIsMatchOver(matchOver);
      setGamePhase('result');
    }, 500);
  }, [gamePhase, battingStyle, ballsPlayed, wickets, runs, stopSlider]);

  /**
   * Continue after result overlay.
   * If match is over → go to gameOver; otherwise → back to idle for next ball.
   */
  const nextBall = useCallback(() => {
    if (isMatchOver) {
      setGamePhase('gameOver');
    } else {
      setLastResult(null);
      setCommentary('');
      setSliderPos(0);
      sliderPosRef.current = 0;
      setIsMatchOver(false);
      setGamePhase('idle');
    }
  }, [isMatchOver]);

  const restartGame = useCallback(() => {
    stopSlider();
    setRuns(0);
    setWickets(0);
    setBallsPlayed(0);
    setBattingStyle('aggressive');
    setLastResult(null);
    setCommentary('');
    setSliderPos(0);
    sliderPosRef.current = 0;
    setBallAnimating(false);
    setSwinging(false);
    setIsMatchOver(false);
    setGamePhase('idle');
  }, [stopSlider]);

  // Derived values
  const overs = Math.floor(ballsPlayed / 6);
  const balls = ballsPlayed % 6;
  const currentProbs = battingStyle === 'aggressive' ? AGGRESSIVE_PROBS : DEFENSIVE_PROBS;

  return {
    // State
    runs, wickets, ballsPlayed, overs, balls,
    battingStyle, gamePhase,
    sliderPos, lastResult, commentary,
    ballAnimating, swinging, isMatchOver,
    currentProbs,
    // Constants
    TOTAL_BALLS, TOTAL_WICKETS,
    // Actions
    selectStyle, startBall, handleClick, nextBall, restartGame,
  };
}
