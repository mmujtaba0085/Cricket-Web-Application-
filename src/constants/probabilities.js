/**
 * Probability tables for each batting style.
 * Each entry: { label, runs, probability, color }
 * Probabilities in each table MUST sum to exactly 1.0
 *
 * The power bar is divided into contiguous segments in this order (left→right):
 *   Wicket | 0 | 1 | 2 | 3 | 4 | 6
 *
 * Outcome resolution:
 *   Build cumulative breakpoints from the table.
 *   Slider position in [0, 1) falls into the segment whose cumulative
 *   upper bound first exceeds the position.
 */

export const OUTCOMES = [
  { key: 'wicket', label: 'WICKET!', runs: null, color: '#e74c3c' },
  { key: 'dot',    label: 'Dot Ball', runs: 0,    color: '#95a5a6' },
  { key: 'one',    label: '1 Run',    runs: 1,    color: '#3498db' },
  { key: 'two',    label: '2 Runs',   runs: 2,    color: '#2ecc71' },
  { key: 'three',  label: '3 Runs',   runs: 3,    color: '#f39c12' },
  { key: 'four',   label: 'FOUR! 🏏', runs: 4,    color: '#9b59b6' },
  { key: 'six',    label: 'SIX! 🔥',  runs: 6,    color: '#f1c40f' },
];

// Aggressive mode — high risk, high reward
export const AGGRESSIVE_PROBS = [0.40, 0.10, 0.10, 0.10, 0.05, 0.10, 0.15];

// Defensive mode — low risk, mostly singles and dots
export const DEFENSIVE_PROBS  = [0.15, 0.25, 0.28, 0.20, 0.07, 0.04, 0.01];

/**
 * Build cumulative breakpoints array for a given probability list.
 * e.g. [0.40, 0.10, 0.10, ...] → [0.40, 0.50, 0.60, ...]
 */
export function buildBreakpoints(probs) {
  const breakpoints = [];
  let cumulative = 0;
  for (const p of probs) {
    cumulative += p;
    breakpoints.push(parseFloat(cumulative.toFixed(10)));
  }
  return breakpoints;
}

/**
 * Resolve outcome index from slider position and breakpoints.
 * @param {number} sliderPos  — value in [0, 1)
 * @param {number[]} breakpoints — cumulative array, e.g. from buildBreakpoints()
 * @returns {number} index into OUTCOMES array
 */
export function resolveOutcome(sliderPos, breakpoints) {
  for (let i = 0; i < breakpoints.length; i++) {
    if (sliderPos < breakpoints[i]) return i;
  }
  return breakpoints.length - 1; // safety fallback
}
