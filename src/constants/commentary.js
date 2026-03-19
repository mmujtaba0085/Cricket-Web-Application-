/**
 * Commentary system — maps outcome keys to arrays of commentary strings.
 * A random index is picked from the array to display after each ball.
 * (Randomness here is UI-only; the actual outcome is determined by slider position.)
 */

export const COMMENTARY = {
  wicket: [
    "Oh no! The stumps are shattered! 💥",
    "He's gone! The batsman walks back in disbelief!",
    "What a delivery! Clean bowled! The crowd goes wild!",
    "The ball rips through and the wicket tumbles!",
    "Bowled him! That was an absolute jaffa! 🎉",
  ],
  six: [
    "That's a MAXIMUM! 🔥 It's gone into the stands!",
    "HIT INTO ORBIT! The crowd is on their feet!",
    "Massive six! The bat did all the talking today!",
    "BOOM! Right out of the ground!",
    "Six! Six! Six! What a shot!",
  ],
  four: [
    "FOUR! Creamed through the covers! 🏏",
    "Found the boundary! Textbook timing!",
    "Racing to the fence! Perfect placement!",
    "Crack! That went like a bullet to the boundary!",
    "Beautiful drive — four more runs on the board!",
  ],
  three: [
    "Good running! They scamper through for three.",
    "Three runs — excellent strike rotation!",
    "Three! They turned it around and pushed for the third.",
  ],
  two: [
    "Good cricket — two runs and they look for more.",
    "Pushed into the gap, easy two for the batsman.",
    "Two runs — steady accumulation of the score.",
    "Nicely played, two more added to the total.",
  ],
  one: [
    "Just the one, but it keeps the scoreboard ticking.",
    "Single taken, strike rotated.",
    "Nudged off the pads — one run.",
    "A quiet single, the batsman stays focused.",
  ],
  dot: [
    "Dot ball! The bowler wins this one.",
    "Blocked solidly, no run.",
    "Tight delivery — nothing doing there.",
    "Defended back down the pitch. Good ball.",
    "Played with a dead bat — no run conceded.",
  ],
};

/**
 * Get a random commentary line for a given outcome key.
 * @param {string} key — one of: wicket, six, four, three, two, one, dot
 * @returns {string}
 */
export function getCommentary(key) {
  const lines = COMMENTARY[key] ?? ["Good delivery!"];
  return lines[Math.floor(Math.random() * lines.length)];
}
