# 2D Cricket Web Application — Assignment Report

**Name:** Muhammad Mujtaba
**Roll Number:** 22i-2123
**Section:** A
**Course:** Web Programming
**Assignment:** 2 — 2D Cricket Batting Game

---

## Table of Contents
1. [Application Overview](#1-application-overview)
2. [Game Logic and Working Mechanism](#2-game-logic-and-working-mechanism)
3. [Probability Mapping to Power Bar](#3-probability-mapping-to-power-bar)
4. [Animation Implementation](#4-animation-implementation)
5. [React Component Architecture](#5-react-component-architecture)
6. [Screenshots](#6-screenshots)

---

## 1. Application Overview

A single-player 2D cricket batting game built with **React 18 + Vite** and vanilla CSS. The player acts as the batsman. Every delivery is decided entirely by the position of a moving slider on a **probability-based power bar** — the game uses **zero randomness** for determining shot outcomes.

**Match Rules:**
- 2 overs = **12 balls** total
- **2 wickets** maximum — losing both ends the game early

**Technology Stack:**

| Layer | Technology |
|---|---|
| Framework | React 18 (Vite scaffold) |
| Language | JavaScript (ES Modules) |
| Styling | Vanilla CSS |
| Rendering | DOM-based (no Canvas) |
| Fonts | Google Fonts — Inter, Orbitron |

---

## 2. Game Logic and Working Mechanism

### 2.1 Game Phase State Machine

The game uses a finite state machine (FSM) inside the [useGameState](file:///d:/vs%20code/web%20prog/Web_Prog/Assignemnt%202/src/hooks/useGameState.js#21-214) custom React hook:

```
idle → bowling → sliderActive → swinging → result → idle (or gameOver)
```

| Phase | What Happens |
|---|---|
| `idle` | Player selects style; "Bowl!" button visible |
| `bowling` | Ball animation plays (600 ms); slider locked |
| `sliderActive` | Ball arrives; slider starts; "HIT!" button appears |
| `swinging` | Player clicked; slider frozen; bat swings (500 ms) |
| `result` | Outcome + commentary shown; player taps to continue |
| `gameOver` | Final score screen after all balls or all wickets |

### 2.2 Batting Styles

- **Aggressive** — High risk, high reward. 40% wicket, 25% boundary (4+6).
- **Defensive** — Low risk, low reward. 15% wicket, 5% boundary (4+6).

Selecting a style immediately updates the power bar segments.

### 2.3 Delivery Sequence

1. Player selects style → clicks **Bowl!**
2. `startBall()`: `ballAnimating = true` → CSS bowling animation plays (600 ms)
3. After 600 ms: phase becomes `sliderActive` → slider starts moving
4. Slider oscillates left↔right at 1800 ms per traversal via `requestAnimationFrame`
5. Player clicks **HIT!**
6. `handleClick()`: slider frozen via ref → `swinging = true` → bat swings (500 ms)
7. After 500 ms: outcome resolved deterministically from slider position → score updated → `result`
8. Player clicks **Next Ball** → `idle`, or **See Final Score** → `gameOver`

### 2.4 Score Tracking

```js
const [runs,        setRuns]        = useState(0);
const [wickets,     setWickets]     = useState(0);
const [ballsPlayed, setBallsPlayed] = useState(0);
```

After each delivery: wicket → `wickets + 1`; runs → `runs + outcome.runs`; always → `ballsPlayed + 1`.
Game ends when `wickets >= 2` OR `ballsPlayed >= 12`.

### 2.5 Restart

`restartGame()` cancels any active `requestAnimationFrame` loop and resets all state to initial values.

---

## 3. Probability Mapping to Power Bar

### 3.1 Probability Tables

#### Aggressive Mode

| Outcome | Probability | Bar Width |
|---------|:-----------:|:---------:|
| Wicket  | 0.40        | 40%       |
| 0 Runs  | 0.10        | 10%       |
| 1 Run   | 0.10        | 10%       |
| 2 Runs  | 0.10        | 10%       |
| 3 Runs  | 0.05        | 5%        |
| 4 Runs  | 0.10        | 10%       |
| 6 Runs  | 0.15        | 15%       |
| **Total** | **1.00** |           |

#### Defensive Mode

| Outcome | Probability | Bar Width |
|---------|:-----------:|:---------:|
| Wicket  | 0.15        | 15%       |
| 0 Runs  | 0.25        | 25%       |
| 1 Run   | 0.28        | 28%       |
| 2 Runs  | 0.20        | 20%       |
| 3 Runs  | 0.07        | 7%        |
| 4 Runs  | 0.04        | 4%        |
| 6 Runs  | 0.01        | 1%        |
| **Total** | **1.00** |           |

### 3.2 Visual Representation

Each segment's CSS width = `probability × 100%` of the bar width:

| Outcome | Color  | Hex     |
|---------|--------|---------|
| Wicket  | Red    | #e74c3c |
| 0 Runs  | Grey   | #95a5a6 |
| 1 Run   | Blue   | #3498db |
| 2 Runs  | Green  | #2ecc71 |
| 3 Runs  | Orange | #f39c12 |
| 4 Runs  | Purple | #9b59b6 |
| 6 Runs  | Gold   | #f1c40f |

A legend below the bar displays each color, label, and percentage.

### 3.3 Outcome Resolution (No Randomness)

**Step 1 — Build cumulative breakpoints:**

```js
// Input:  [0.40, 0.10, 0.10, 0.10, 0.05, 0.10, 0.15]
// Output: [0.40, 0.50, 0.60, 0.70, 0.75, 0.85, 1.00]
function buildBreakpoints(probs) {
  let cumulative = 0;
  return probs.map(p => {
    cumulative += p;
    return parseFloat(cumulative.toFixed(10));
  });
}
```

**Step 2 — Map slider position to outcome:**

```js
function resolveOutcome(sliderPos, breakpoints) {
  for (let i = 0; i < breakpoints.length; i++) {
    if (sliderPos < breakpoints[i]) return i;
  }
  return breakpoints.length - 1;
}
```

**Examples:**

| Slider | Comparison | Result |
|:-:|---|:-:|
| 0.32 | 0.32 < 0.40 → index 0 | **Wicket** |
| 0.55 | 0.55 < 0.60 → index 2 | **1 Run** |
| 0.72 | 0.72 < 0.75 → index 4 | **3 Runs** |
| 0.90 | 0.90 < 1.00 → index 6 | **6 Runs** |

### 3.4 Slider Mechanics

Triangle wave via `requestAnimationFrame` (no CSS animation — avoids jank):

```js
const SLIDER_PERIOD_MS = 1800;
const cycle = (elapsed % (SLIDER_PERIOD_MS * 2)) / (SLIDER_PERIOD_MS * 2);
const pos   = cycle < 0.5 ? cycle * 2 : 2 - cycle * 2;
sliderPosRef.current = pos; // ref avoids stale closure
setSliderPos(pos);          // triggers visual re-render
```

On click: `pausedRef.current = true` halts the loop immediately. Position read from ref (synchronous).

---

## 4. Animation Implementation

### 4.1 Bowling Animation

Ball travels from bowler end (top) toward batsman (bottom) using CSS `@keyframes`:

```css
@keyframes bowl {
  0%   { transform: translateY(-110px) scale(0.45); opacity: 0.5; }
  20%  { opacity: 1; }
  70%  { transform: translateY(10px) scale(1.15); }
  100% { transform: translateY(0px) scale(1); }
}
/* Duration: 600ms, ease-in — accelerates like a real delivery */
```

Ball scales from 0.45× (distant) to 1× (at crease) to simulate perspective. The slider is locked until 600 ms completes:

```js
setTimeout(() => {
  setGamePhase('sliderActive');
  startSlider();
}, 600); // BALL_ANIM_DURATION_MS
```

### 4.2 Batting Animation

The bat arm (`<g class="bat-arm">`) pivots at the shoulder (`transform-origin: 60px 40px`) using its own keyframe, triggered **only** on HIT click:

```css
@keyframes batSwing {
  0%   { transform: rotate(0deg);   }
  15%  { transform: rotate(-70deg); } /* backswing */
  45%  { transform: rotate(35deg);  } /* follow-through */
  70%  { transform: rotate(-15deg); }
  100% { transform: rotate(0deg);   } /* settle */
}
/* Duration: 0.55s */
```

The `swinging` React state is set in `handleClick()` and cleared after 500 ms. Outcome resolution happens after the same 500 ms delay, so result and swing are synchronized.

Between deliveries, an idle bob keeps the batsman animated:

```css
@keyframes idleBob {
  0%, 100% { transform: translateY(0px); }
  50%       { transform: translateY(-4px); }
}
```

### 4.3 Result Overlay

Spring pop-in animation for the card:

```css
@keyframes cardPop {
  from { transform: scale(0.65) translateY(20px); opacity: 0; }
  to   { transform: scale(1)    translateY(0);    opacity: 1; }
}
/* cubic-bezier(0.34, 1.56, 0.64, 1) — spring with overshoot */
```

The overlay always renders after every ball including the final one, before transitioning to `gameOver`.

### 4.4 Power Bar Slider Glow

Slider pulses to signal the player to click:

```css
@keyframes sliderGlow {
  from { box-shadow: 0 0 6px #fffc; width: 6px; }
  to   { box-shadow: 0 0 22px #fffd, 0 0 10px #f1c40f; width: 8px; }
}
```

---

## 5. React Component Architecture

```
App.jsx                   ← orchestration, reads from useGameState
├── Scoreboard.jsx        ← runs / wickets / overs / ball-dot indicators
├── Ground.jsx            ← oval field, pitch strip, stumps (pure CSS)
│   ├── Ball.jsx          ← cricket ball + bowling animation
│   └── Batsman.jsx       ← SVG batsman + bat-swing keyframe
├── BattingStyleSelector  ← Aggressive / Defensive + probability previews
├── PowerBar.jsx          ← 7-segment bar + rAF slider + Bowl / HIT buttons
├── ResultOverlay.jsx     ← outcome modal (emoji + label + runs + commentary)
└── GameOver.jsx          ← final stats + Play Again button
```

| File | Responsibility |
|---|---|
| [constants/probabilities.js](file:///d:/vs%20code/web%20prog/Web_Prog/Assignemnt%202/src/constants/probabilities.js) | Probability data + math only |
| [constants/commentary.js](file:///d:/vs%20code/web%20prog/Web_Prog/Assignemnt%202/src/constants/commentary.js) | Commentary strings only (5+ per outcome) |
| [hooks/useGameState.js](file:///d:/vs%20code/web%20prog/Web_Prog/Assignemnt%202/src/hooks/useGameState.js) | All state, timers, FSM logic |
| Each `components/*.jsx` | Stateless rendering only |
| [App.jsx](file:///d:/vs%20code/web%20prog/Web_Prog/Assignemnt%202/src/App.jsx) | Wiring / prop passing only |

**React hooks:**

| Hook | Purpose |
|---|---|
| `useState` | runs, wickets, balls, phase, slider position, result, swing flags |
| `useRef` | sliderPosRef, animFrameRef, pausedRef (rAF loop — avoids stale closures) |
| `useCallback` | Memoize selectStyle, startBall, handleClick, nextBall, restartGame |
| `useEffect` | Cancel rAF loop on component unmount |

---

## 6. Screenshots

> Each screenshot includes a sticky note:
> **Name:** Muhammad Mujtaba | **Roll No:** 22i-2123 | **Section:** A

### Screenshot 1 — Aggressive Batting in Action
![Aggressive Batting in Action](./screenshots/a.png)

---

### Screenshot 2 — Defensive Batting in Action
![Defensive Batting in Action](./screenshots/b.png)

---

### Screenshot 3 — Power Bar Visible During Gameplay
![Power Bar Visible During Gameplay](./screenshots/c.png)

---

### Screenshot 4 — Scoreboard Updates Mid-Game
![Scoreboard Updates Mid-Game](./screenshots/d.png)

---

### Screenshot 5 — Game Over Screen
![Game Over Screen](./screenshots/e.png)
