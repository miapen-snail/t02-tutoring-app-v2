// FracKick: the T02 soccer game, from the game stickies on our Practice card.
import { defineGameConfig } from "../core";

export default defineGameConfig({
  title: "FracKick ⚽",
  howToPlay: [
    "⚽ Kick the ball at the right goal net",
    "✅ Right answer = goal scored! +10 points",
    "❌ Wrong answer = re-kick before the next question",
    "🟢 Correct goal glows green",
    "🔴 Wrong goal glows red",
  ],
  rightMessages: ["⚽ GOAL! AMAZING! 🎉", "GOAL! Great kick! 🌟", "Top corner! ⚽", "What a strike! 🎉"],
  wrongMessages: ["Saved by the keeper! Re-kick! 💪", "Off the post! Try again ⚽", "So close! Kick again 💪"],
  gameOverMessage: "Out of lives — the ref blew the whistle! ⚽",
  finishedMessage: "Full Time! ⚽",
  lives: 3,
  points: { right: 10, comboBonus: 5 },
  difficulty: "easy",
  colors: {
    background: "#2E8B57",
    primary: "#1A7A3C",
    secondary: "#FFFFFF",
    right: "#2E7D32",
    wrong: "#D32F2F",
    text: "#1A1A2E",
  },
  addedRules: [
    "You have 3 lives (❤️❤️❤️): each wrong kick costs one, and 0 lives ends the round.",
    "The goal nets drift slowly side to side.",
    "Aim with the arrow keys, number keys or a tap, then kick with Space or Enter (a tap aims and kicks).",
    "The ball always reaches the net you aimed at, so you never miss by accident.",
    "Right answers in a row build a streak: +5 bonus points for each goal in the streak.",
    "After a wrong kick, a 💡 hint appears and you can re-kick.",
  ],
});
