// FracKick: kick the soccer ball into the goal net with the right fraction.
// Stickies (T02 Practice card): the player kicks a ball at the answer choices;
// the choice glows green for right, red for wrong; the player can re-kick
// before moving on. Rules we added are listed in game.config.ts.
import Phaser from "phaser";
import { createTarget, defineGame, directionKeys, makeEffects, sound, type GameQuestion, type Target } from "../core";

const PITCH = 0x2e8b57;
const PITCH_STRIPE = 0x339966;
const LINE = 0xffffff;
const ORANGE = 0xf5a623;
const GREEN = 0x1a7a3c;

/** "3/4" → [3, 4]; anything else → null. */
function asFraction(label: string): [number, number] | null {
  const m = label.trim().match(/^(\d{1,2})\s*\/\s*(\d{1,2})$/);
  if (!m) return null;
  const top = Number(m[1]);
  const bottom = Number(m[2]);
  return bottom >= 1 && bottom <= 12 && top <= bottom ? [top, bottom] : null;
}

/** A pizza cut into `bottom` equal slices with `top` of them topped. */
function drawPizza(g: Phaser.GameObjects.Graphics, x: number, y: number, r: number, top: number, bottom: number, u: number) {
  g.fillStyle(0xfff3e0, 1).fillCircle(x, y, r);
  for (let i = 0; i < top; i++) {
    const a0 = -Math.PI / 2 + (i / bottom) * Math.PI * 2;
    const a1 = -Math.PI / 2 + ((i + 1) / bottom) * Math.PI * 2;
    g.fillStyle(ORANGE, 1).slice(x, y, r, a0, a1, false).fillPath();
    const mid = (a0 + a1) / 2;
    g.fillStyle(0xd32f2f, 1).fillCircle(x + Math.cos(mid) * r * 0.55, y + Math.sin(mid) * r * 0.55, r * 0.12);
  }
  g.lineStyle(u * 0.35, 0xc77700, 1).strokeCircle(x, y, r);
  if (bottom > 1) {
    for (let i = 0; i < bottom; i++) {
      const a = -Math.PI / 2 + (i / bottom) * Math.PI * 2;
      g.lineBetween(x, y, x + Math.cos(a) * r, y + Math.sin(a) * r);
    }
  }
}

/** A goal frame with its net, centered on (x, y). */
function drawGoal(g: Phaser.GameObjects.Graphics, x: number, y: number, w: number, h: number, u: number) {
  g.lineStyle(u * 0.2, 0xb0bec5, 0.9);
  for (let i = 1; i < 8; i++) g.lineBetween(x - w / 2 + (w * i) / 8, y - h / 2, x - w / 2 + (w * i) / 8, y + h / 2);
  for (let i = 1; i < 5; i++) g.lineBetween(x - w / 2, y - h / 2 + (h * i) / 5, x + w / 2, y - h / 2 + (h * i) / 5);
  g.lineStyle(u * 0.8, 0x607d8b, 1);
  g.beginPath();
  g.moveTo(x - w / 2, y + h / 2);
  g.lineTo(x - w / 2, y - h / 2);
  g.lineTo(x + w / 2, y - h / 2);
  g.lineTo(x + w / 2, y + h / 2);
  g.strokePath();
}

/** A soccer ball drawn in code (so it looks the same everywhere). */
function makeBall(scene: Phaser.Scene, r: number) {
  const ball = scene.add.container(0, 0);
  const g = scene.add.graphics();
  g.fillStyle(0xffffff, 1).fillCircle(0, 0, r);
  g.fillStyle(0x1a1a2e, 1);
  const pent = (cx: number, cy: number, s: number) => {
    const pts: Phaser.Math.Vector2[] = [];
    for (let i = 0; i < 5; i++) {
      const a = -Math.PI / 2 + (i * Math.PI * 2) / 5;
      pts.push(new Phaser.Math.Vector2(cx + Math.cos(a) * s, cy + Math.sin(a) * s));
    }
    g.fillPoints(pts, true);
  };
  pent(0, 0, r * 0.36);
  for (let i = 0; i < 5; i++) {
    const a = -Math.PI / 2 + (i * Math.PI * 2) / 5;
    pent(Math.cos(a) * r * 0.82, Math.sin(a) * r * 0.82, r * 0.2);
  }
  g.lineStyle(Math.max(1, r * 0.08), 0x1a1a2e, 1).strokeCircle(0, 0, r);
  ball.add(g);
  return ball;
}

interface Net {
  target: Target;
  homeX: number;
  phase: number;
  tried: boolean;
}

export default defineGame({
  id: "frackick",
  create(scene, ctx) {
    const { width: W, height: H, portrait, u } = ctx.layout;
    const fx = makeEffects(scene, ctx);
    const keys = directionKeys(scene);
    const font = ctx.theme.font;

    // ---- The pitch ----
    const pitch = scene.add.graphics();
    pitch.fillStyle(PITCH, 1).fillRect(0, 0, W, H);
    const stripes = 8;
    for (let i = 0; i < stripes; i += 2) pitch.fillStyle(PITCH_STRIPE, 1).fillRect(0, (H / stripes) * i, W, H / stripes);
    pitch.lineStyle(u * 0.5, LINE, 0.35);
    pitch.strokeRect(3 * u, 3 * u, W - 6 * u, H - 6 * u);
    pitch.lineBetween(3 * u, H * 0.62, W - 3 * u, H * 0.62);
    pitch.strokeCircle(W / 2, H * 0.62, Math.min(W, H) * 0.14);
    pitch.fillStyle(LINE, 0.5).fillCircle(W / 2, H * 0.62, u * 0.8);
    pitch.strokeRect(W * 0.3, H - 3 * u - H * 0.12, W * 0.4, H * 0.12);

    const cardW = portrait ? Math.min(28 * u, (W - 10 * u) / 3) : Math.min(30 * u, W / 4.2);
    const cardH = portrait ? cardW * 1.45 : Math.min(cardW * 1.15, H * 0.42);
    const netY = 4 * u + cardH / 2 + (portrait ? 4 * u : 2 * u);
    const spotX = W / 2;
    const spotY = H - (portrait ? 14 * u : 11 * u);
    const ballR = (portrait ? 5 : 4) * u;

    const instruction = scene.add
      .text(W / 2, spotY - ballR - 5 * u, "Kick the ball into the right goal!", {
        fontFamily: font,
        fontStyle: "bold",
        fontSize: `${3.6 * u}px`,
        color: "#ffffff",
        stroke: "#145a2c",
        strokeThickness: u * 0.6,
      })
      .setOrigin(0.5);
    const hint = scene.add
      .text(W / 2, spotY - ballR - 8 * u, "", {
        fontFamily: font,
        fontStyle: "bold",
        fontSize: `${3.2 * u}px`,
        color: "#1a1a2e",
        backgroundColor: "#fff3e0",
        padding: { x: 2 * u, y: 1 * u },
        align: "center",
        wordWrap: { width: W * 0.86 },
      })
      .setOrigin(0.5, 1)
      .setDepth(20)
      .setVisible(false);

    const aim = scene.add.graphics().setDepth(8);
    const shadow = scene.add.ellipse(spotX, spotY + ballR, ballR * 2, ballR * 0.6, 0x000000, 0.25).setDepth(9);
    const ball = makeBall(scene, ballR).setPosition(spotX, spotY).setDepth(10);

    let nets: Net[] = [];
    let question: GameQuestion | null = null;
    let aimed = 0;
    let kicking = false;
    let scored = false;
    let flight: { from: { x: number; y: number }; net: Net; t: number; ms: number } | null = null;
    let elapsed = 0;
    let arrowHeld = false;

    function netX(n: Net) {
      if (ctx.reducedMotion) return n.homeX;
      const drift = (portrait ? 2 : 6) * u;
      return n.homeX + Math.sin(elapsed * 0.0009 * ctx.speed + n.phase) * drift;
    }

    function setAim(i: number) {
      if (!nets.length) return;
      aimed = Phaser.Math.Clamp(i, 0, nets.length - 1);
      nets.forEach((n, k) => n.target.highlight(k === aimed));
    }

    function resetBall() {
      ball.setPosition(spotX, spotY).setScale(1).setAngle(0).setAlpha(1);
      shadow.setPosition(spotX, spotY + ballR).setScale(1);
    }

    function kick() {
      if (!question || kicking || scored || !nets[aimed] || ctx.state === "intro") return;
      kicking = true;
      sound.action();
      flight = { from: { x: ball.x, y: ball.y }, net: nets[aimed], t: 0, ms: 520 };
      aim.clear();
    }

    async function land(n: Net) {
      if (!question) return;
      const q = question;
      const res = await ctx.answer(q.id, n.target.choice.key);
      if (question !== q) return;
      const x = n.target.x;
      const y = n.target.y;
      if (res.correct) {
        scored = true;
        n.target.markRight();
        fx.burst(x, y, 0x4ade80, 30);
        fx.confetti();
        fx.popup(x, y - cardH / 2, "GOAL! ⚽");
        hint.setVisible(false);
        instruction.setText(res.firstTry ? "GOAL! Great kick, " + ctx.learnerName + "!" : "GOAL on the re-kick!");
        scene.tweens.add({ targets: ball, scale: 0.55, duration: 250, ease: "Back.easeOut" });
        scene.time.delayedCall(1700, () => ctx.next());
      } else {
        n.tried = true;
        n.target.markWrong();
        fx.shake();
        fx.burst(x, y, 0xd32f2f, 14);
        fx.popup(x, y - cardH / 2, "Saved!", ctx.theme.css.wrong);
        hint.setText("💡 Hint: Count ALL the slices first, then count the shaded ones!").setVisible(true);
        instruction.setText("Re-kick! Aim at another goal.");
        // Bounce off the keeper back to the spot.
        scene.tweens.add({
          targets: ball,
          x: spotX,
          y: spotY,
          scale: 1,
          angle: ctx.reducedMotion ? 0 : -540,
          duration: 600,
          ease: "Quad.easeOut",
          onComplete: () => {
            kicking = false;
            resetBall();
            if (ctx.lives > 0) {
              scene.time.delayedCall(500, () => {
                n.target.reset().setAlpha(0.6);
                const next = nets.findIndex((m) => !m.tried);
                setAim(next >= 0 ? next : aimed);
              });
            }
          },
        });
      }
    }

    return {
      showQuestion(q) {
        question = q;
        nets.forEach((n) => n.target.destroy());
        nets = [];
        kicking = false;
        scored = false;
        flight = null;
        hint.setVisible(false);
        instruction.setText("Kick the ball into the right goal!");
        resetBall();
        const gap = (W - cardW * q.choices.length) / (q.choices.length + 1);
        q.choices.forEach((choice, i) => {
          const homeX = gap + cardW / 2 + i * (cardW + gap);
          const target = createTarget(scene, ctx, choice, { x: homeX, y: netY, width: cardW, height: cardH, fill: 0xffffff });
          target.label.setColor("#1a1a2e").setStroke("#ffffff", 0);
          const art = scene.add.graphics();
          const goalH = cardH * 0.5;
          drawGoal(art, 0, -cardH / 2 + goalH / 2 + cardH * 0.06, cardW * 0.84, goalH, u);
          const frac = asFraction(choice.label);
          if (frac) drawPizza(art, 0, -cardH / 2 + goalH / 2 + cardH * 0.08, Math.min(goalH, cardW) * 0.36, frac[0], frac[1], u);
          target.addAt(art, 1);
          target.label.setY(cardH * 0.2);
          const tag = scene.add
            .text(0, cardH / 2 - 3.2 * u, `⚽ Goal ${i + 1}`, { fontFamily: font, fontSize: `${2.6 * u}px`, color: "#5b6b60" })
            .setOrigin(0.5);
          const bar = scene.add.rectangle(0, cardH / 2 - 6 * u, cardW * 0.7, u * 0.8, 0xa8d5b5);
          target.add([bar, tag]);
          target.onTap(() => {
            setAim(i);
            kick();
          });
          nets.push({ target, homeX, phase: i * 2.1, tried: false });
        });
        setAim(Math.floor(q.choices.length / 2));
      },

      select(i) {
        if (!kicking) setAim(i);
      },

      act() {
        kick();
      },

      update(_time, delta) {
        elapsed += delta;
        nets.forEach((n) => (n.target.x = netX(n)));

        // Arrow keys move the aim one net per press.
        const ax = keys.axis.x;
        if (ax !== 0 && !arrowHeld && !kicking) setAim(aimed + ax);
        arrowHeld = ax !== 0;

        if (flight) {
          flight.t = Math.min(1, flight.t + delta / flight.ms);
          const e = Phaser.Math.Easing.Quadratic.Out(flight.t);
          const tx = flight.net.target.x;
          const ty = flight.net.target.y - cardH * 0.12;
          const lift = Math.sin(flight.t * Math.PI) * 8 * u;
          ball.setPosition(flight.from.x + (tx - flight.from.x) * e, flight.from.y + (ty - flight.from.y) * e - lift);
          ball.setScale(1 - 0.35 * e);
          if (!ctx.reducedMotion) ball.angle += delta * 0.9;
          shadow.setPosition(ball.x, flight.from.y + ballR + (ty - flight.from.y) * e).setScale(1 - 0.4 * e);
          if (flight.t >= 1) {
            const n = flight.net;
            flight = null;
            void land(n);
          }
          return;
        }

        if (!kicking && !scored) {
          // The ball bobs on the spot while you aim.
          const bob = ctx.reducedMotion ? 0 : Math.abs(Math.sin(elapsed * 0.004)) * 1.6 * u;
          ball.y = spotY - bob;
          shadow.setScale(1 - bob / (8 * u));
          const n = nets[aimed];
          aim.clear();
          if (n) {
            const tx = n.target.x;
            const ty = n.target.y + cardH / 2;
            const dots = 9;
            for (let k = 1; k < dots; k++) {
              const t = k / dots;
              aim.fillStyle(ORANGE, 0.95).fillCircle(spotX + (tx - spotX) * t, spotY - ballR + (ty - spotY + ballR) * t, u * 0.7);
            }
            aim.lineStyle(u * 0.6, GREEN, 1).strokeCircle(tx, ty, u * 1.6);
          }
        } else if (scored) {
          aim.clear();
          const n = nets[aimed];
          if (n) ball.setPosition(n.target.x, n.target.y - cardH * 0.12);
        }
      },

      destroy() {
        nets.forEach((n) => n.target.destroy());
      },
    };
  },
});
