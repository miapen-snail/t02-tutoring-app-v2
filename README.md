# FracKick ⚽ — team T02

A fractions tutor for **Leo, 9**, a 4th grader who loves soccer and gets
frustrated when math feels like homework. Practice is a soccer game: kick the
ball into the goal net with the right fraction to score.

Built from the team's own copy of the tutoring starter kit, following our Miro
prototype (FracKick screens) and building blocks (Define card).

## The four screens

1. **Get to know me** (`/onboard`) — "Hey there, superstar! ⚽": name, what
   you're learning, why, and level.
2. **What I'm studying** (`/sessions/new`) — "Load Your Playbook! 📋": snap a
   photo of the fractions worksheet, paste notes, or use the sample worksheet.
3. **Practice** (`/sessions/[id]/practice`) — the FracKick game.
4. **How did I do** (`/sessions/[id]/results`) — "Full Time! ⚽": final score,
   stars, goal streak, your kicks, and what to practice next.

## The game

- Three goal nets, each with a fraction and a pizza picture, drift side to side.
- Aim with the arrow keys, number keys `1`–`3` or a tap; kick with Space,
  Enter or a tap.
- Right answer: GOAL! The net glows green, confetti, +10 points (+5 per goal
  in a streak).
- Wrong answer: the keeper saves it, the net glows red, a hint appears and
  you re-kick.
- 3 lives; each wrong kick costs one, and 0 lives ends the round.

Game code: `src/features/game/team/`. Learner, topic and game mode:
`mission.config.ts`.

## Run it

```bash
npm install
npm run dev          # http://localhost:3000 — no API keys needed (mock AI)
npm run check        # submission checklist
npm run demo:record  # records submission/demo.webm
```

The walkthrough video is in `submission/`.
