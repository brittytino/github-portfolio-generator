"use client";

import { ChevronLeft, ChevronRight, Play } from "lucide-react";
import { useEffect, useRef, useState } from "react";

import { readColors, unlock, useGameLoop, type GameColors } from "@/components/portfolio/games/use-game-loop";

const H = 270;
const HORIZON = 118;
const FAR = 26;

type Thing = { kind: "skill" | "cone" | "sign" | "palm"; d: number; lane: number; text: string };
type Mode = "demo" | "playing" | "over" | "won";

const newWorld = () => ({
  tick: 0,
  pos: 0,
  x: 0,
  aim: 0,
  steer: 0,
  speed: 0.1,
  curve: 0,
  spawn: 0,
  count: 0,
  safe: 0,
  things: [] as Thing[],
  colors: null as GameColors | null
});

/** Night drive: pick up the owner's skills, dodge the cones. Drives itself until someone starts. */
export function RacerGame({ skills, signs }: { skills: string[]; signs: string[] }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const world = useRef(newWorld());
  const [mode, setMode] = useState<Mode>("demo");
  const [shields, setShields] = useState(3);
  const [found, setFound] = useState<string[]>([]);
  const goal = skills.slice(0, 10);

  function start() {
    world.current = newWorld();
    setShields(3);
    setFound([]);
    setMode("playing");
  }
  const steer = (direction: number) => {
    world.current.steer = direction;
  };

  useEffect(() => {
    if (mode !== "playing") return;
    const onKey = (event: KeyboardEvent) => {
      if (event.target instanceof HTMLElement && event.target.closest("input, textarea, select")) return;
      if (event.code === "Escape") return setMode("demo");
      const direction = ["ArrowLeft", "KeyA"].includes(event.code) ? -1 : ["ArrowRight", "KeyD"].includes(event.code) ? 1 : 0;
      if (!direction) return;
      event.preventDefault();
      const w = world.current;
      if (event.type === "keydown") w.steer = direction;
      else if (w.steer === direction) w.steer = 0;
    };
    window.addEventListener("keydown", onKey);
    window.addEventListener("keyup", onKey);
    return () => {
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("keyup", onKey);
    };
  }, [mode]);

  function step() {
    const w = world.current;
    const playing = mode === "playing";
    w.tick += 1;
    if (mode === "over" || mode === "won") return;
    w.speed = Math.min(playing ? 0.2 : 0.13, w.speed + 0.0002);
    w.pos += w.speed;
    w.curve = Math.sin(w.pos / 14) * 0.9 + Math.sin(w.pos / 37) * 0.5;
    if (w.safe > 0) w.safe -= 1;

    if (playing) w.x += w.steer * 0.026;
    else {
      const next = w.things.find((thing) => thing.d < 9 && thing.d > 1.4 && (thing.kind === "skill" || thing.kind === "cone"));
      if (next) w.aim = next.kind === "skill" ? next.lane : next.lane > 0 ? -0.5 : 0.5;
      w.x += (w.aim - w.x) * 0.05;
    }
    w.x = Math.min(0.85, Math.max(-0.85, w.x));

    w.spawn -= w.speed;
    if (w.spawn <= 0) {
      const n = w.count;
      const pool = playing ? goal.filter((skill) => !found.includes(skill)) : goal;
      const lane = [-0.6, 0.1, 0.65, -0.2][(n * 7) % 4];
      const sign = signs.length > 0 && n % 4 === 1;
      const things: Thing[] = [
        n % 2 === 0 && pool.length > 0
          ? { kind: "skill", d: FAR, lane, text: pool[(n / 2) % pool.length] }
          : { kind: "cone", d: FAR, lane, text: "" },
        { kind: sign ? "sign" : "palm", d: FAR, lane: n % 2 ? 1.75 : -1.75, text: sign ? signs[((n - 1) / 4) % signs.length] : "" },
        { kind: "palm", d: FAR, lane: n % 2 ? -1.6 : 1.6, text: "" }
      ];
      w.things = [...things, ...w.things];
      w.count += 1;
      w.spawn = 4.2;
    }

    const taken = new Set<Thing>();
    const things = w.things.map((thing) => ({ ...thing, d: thing.d - w.speed }));
    for (const thing of things) {
      if (thing.d > 1.55 || thing.d < 1.05 || Math.abs(thing.lane - w.x) > (thing.kind === "cone" ? 0.28 : 0.42)) continue;
      if (thing.kind === "skill") {
        taken.add(thing);
        if (playing && !found.includes(thing.text)) {
          const next = [...found, thing.text];
          setFound(next);
          if (next.length === goal.length) {
            setMode("won");
            unlock("Finished the drive");
          }
        }
      } else if (thing.kind === "cone" && playing && w.safe === 0) {
        w.safe = 80;
        w.speed = 0.08;
        setShields(shields - 1);
        if (shields <= 1) setMode("over");
      }
    }
    w.things = things.filter((thing) => thing.d > 0.72 && !taken.has(thing));
  }

  function draw() {
    const element = canvas.current;
    const ctx = element?.getContext("2d");
    if (!element || !ctx) return;
    const W = Math.max(190, Math.round((element.clientWidth / element.clientHeight) * H));
    if (element.width !== W * 2) element.width = W * 2;
    if (element.height !== H * 2) element.height = H * 2;
    ctx.setTransform(2, 0, 0, 2, 0, 0);
    const w = world.current;
    if (!w.colors || w.tick % 30 === 0) w.colors = readColors(element);
    const c = w.colors;
    const road = Math.min(W * 0.62, 260);
    const centre = (p: number) => W / 2 + w.curve * (1 - p) ** 2 * 90 - w.x * p * road * 0.72;

    // Dusk sky
    const sky = ctx.createLinearGradient(0, 0, 0, HORIZON);
    sky.addColorStop(0, "#0d0a24");
    sky.addColorStop(0.6, c.c3);
    sky.addColorStop(1, c.c2);
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, W, HORIZON + 1);
    ctx.fillStyle = "#ffffff";
    for (let i = 0; i < 50; i += 1) {
      ctx.globalAlpha = 0.3 + 0.5 * Math.abs(Math.sin(i + w.tick / 60));
      ctx.fillRect((i * 137 + i * i * 7) % W, (i * 23) % 62, 1, 1);
    }
    ctx.globalAlpha = 1;
    const sunX = W * 0.5 - w.curve * 16;
    ctx.fillStyle = c.c1;
    ctx.beginPath();
    ctx.arc(sunX, HORIZON - 14, 42, 0, 7);
    ctx.fill();

    // Skyline, drifting with the curve
    for (let i = -2; i < W / 17 + 3; i += 1) {
      const id = i + 40;
      const height = 12 + ((id * 37) % 34);
      const x = i * 17 - w.curve * 22;
      ctx.fillStyle = "#130d2c";
      ctx.fillRect(x, HORIZON - height, 15, height);
      ctx.fillStyle = "#ffe08a";
      for (let k = 0; k < 6; k += 1) if ((id * (k + 3)) % 5 < 2) ctx.fillRect(x + 3 + (k % 2) * 6, HORIZON - height + 4 + Math.floor(k / 2) * 7, 2, 3);
    }

    // Road, one strip per scanline
    for (let y = HORIZON; y < H; y += 1) {
      const p = (y - HORIZON + 1) / (H - HORIZON);
      const stripe = Math.floor(w.pos * 1.4 + 1.4 / p) % 2 === 0;
      const half = (road * p) / 1.1;
      const x = centre(p);
      ctx.fillStyle = stripe ? "#1d1440" : "#170f35";
      ctx.fillRect(0, y, W, 1);
      ctx.fillStyle = stripe ? c.c1 : "#f4f1ff";
      ctx.fillRect(x - half * 1.09, y, half * 2.18, 1);
      ctx.fillStyle = stripe ? "#36324a" : "#322e45";
      ctx.fillRect(x - half, y, half * 2, 1);
      if (stripe) {
        ctx.fillStyle = "#f4f1ff";
        [-0.34, 0.34].forEach((lane) => ctx.fillRect(x + lane * half - p * 2, y, Math.max(1, p * 4), 1));
      }
    }

    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    for (const thing of w.things) {
      const p = 1 / thing.d;
      if (p > 1.35) continue;
      const x = centre(p) + thing.lane * road * p * 0.9;
      const y = HORIZON + p * (H - HORIZON);
      const s = p * 100;
      ctx.globalAlpha = Math.min(1, (FAR - thing.d) / 5);
      if (thing.kind === "skill") {
        const lift = y - s * 0.34 + Math.sin(w.tick / 10) * p * 5;
        ctx.fillStyle = c.c2;
        ctx.beginPath();
        ctx.arc(x, lift, s * 0.21, 0, 7);
        ctx.fill();
        ctx.fillStyle = "#ffffff";
        ctx.beginPath();
        ctx.arc(x, lift, s * 0.15, 0, 7);
        ctx.fill();
        if (s > 9) {
          ctx.font = `700 ${Math.max(7, s * 0.17)}px system-ui, sans-serif`;
          const tw = ctx.measureText(thing.text).width + s * 0.14;
          ctx.fillStyle = "#130d2c";
          ctx.fillRect(x - tw / 2, lift - s * 0.52, tw, s * 0.25);
          ctx.fillStyle = "#ffffff";
          ctx.fillText(thing.text, x, lift - s * 0.39);
        }
      } else if (thing.kind === "cone") {
        ctx.fillStyle = "#ff6a2b";
        ctx.beginPath();
        ctx.moveTo(x, y - s * 0.42);
        ctx.lineTo(x + s * 0.15, y);
        ctx.lineTo(x - s * 0.15, y);
        ctx.fill();
        ctx.fillRect(x - s * 0.21, y - s * 0.04, s * 0.42, s * 0.05);
        ctx.fillStyle = "#ffffff";
        ctx.fillRect(x - s * 0.09, y - s * 0.2, s * 0.18, s * 0.07);
      } else if (thing.kind === "sign") {
        const [bw, bh] = [s * 1.15, s * 0.5];
        ctx.fillStyle = "#6d668c";
        ctx.fillRect(x - bw * 0.35, y - s * 0.6, s * 0.05, s * 0.6);
        ctx.fillRect(x + bw * 0.3, y - s * 0.6, s * 0.05, s * 0.6);
        ctx.fillStyle = c.c1;
        ctx.fillRect(x - bw / 2 - s * 0.03, y - s * 1.13, bw + s * 0.06, bh + s * 0.06);
        ctx.fillStyle = "#130d2c";
        ctx.fillRect(x - bw / 2, y - s * 1.1, bw, bh);
        ctx.fillStyle = "#ffffff";
        ctx.font = `800 ${Math.max(3, s * 0.2)}px system-ui, sans-serif`;
        ctx.fillText(thing.text, x, y - s * 0.84, bw * 0.88);
      } else {
        ctx.strokeStyle = "#0e0922";
        ctx.lineWidth = Math.max(1, s * 0.07);
        ctx.beginPath();
        ctx.moveTo(x, y);
        ctx.quadraticCurveTo(x + s * 0.08, y - s * 0.6, x + s * 0.02, y - s * 1.1);
        ctx.stroke();
        ctx.lineWidth = Math.max(1, s * 0.055);
        ctx.strokeStyle = c.c3;
        for (let leaf = 0; leaf < 6; leaf += 1) {
          const side = leaf % 2 ? 1 : -1;
          const reach = s * (0.24 + (leaf >> 1) * 0.1);
          ctx.beginPath();
          ctx.moveTo(x + s * 0.02, y - s * 1.1);
          ctx.quadraticCurveTo(x + side * reach * 0.6, y - s * (1.34 - (leaf >> 1) * 0.1), x + side * reach, y - s * (1.02 - (leaf >> 1) * 0.12));
          ctx.stroke();
        }
      }
    }
    ctx.globalAlpha = 1;

    // Car, seen from behind
    if (w.safe % 10 < 6) {
      const x = W / 2 + w.x * 20;
      const y = H - 20 + Math.sin(w.tick / 3) * 0.5;
      const lean = mode === "playing" ? w.steer * 2 : (w.aim - w.x) * 5;
      const poly = (color: string, points: number[][]) => {
        ctx.fillStyle = color;
        ctx.beginPath();
        points.forEach(([px, py], i) => (i ? ctx.lineTo(x + px, y + py) : ctx.moveTo(x + px, y + py)));
        ctx.fill();
      };
      ctx.fillStyle = "rgba(0,0,0,.45)";
      ctx.beginPath();
      ctx.ellipse(x, y + 5, 44, 6, 0, 0, 7);
      ctx.fill();
      ctx.fillStyle = "#0b0914";
      ctx.fillRect(x - 36, y - 9, 14, 15);
      ctx.fillRect(x + 22, y - 9, 14, 15);
      poly(c.c1, [[-38, 0], [-39, -14], [-30, -22], [30, -22], [39, -14], [38, 0]]);
      poly("#12101f", [[-24 + lean, -22], [-16 + lean, -36], [16 + lean, -36], [24 + lean, -22]]);
      poly(c.c1, [[-17 + lean, -36], [-13 + lean, -39], [13 + lean, -39], [17 + lean, -36]]);
      poly("rgba(255,255,255,.35)", [[-38, -15], [-30, -22], [30, -22], [38, -15]]);
      poly("#12101f", [[-34, -13], [34, -13], [32, -5], [-32, -5]]);
      ctx.fillStyle = "#ff3355";
      ctx.shadowColor = "#ff3355";
      ctx.shadowBlur = 16;
      ctx.fillRect(x - 32, y - 12, 15, 4);
      ctx.fillRect(x + 17, y - 12, 15, 4);
      ctx.shadowBlur = 0;
      ctx.fillStyle = "#f4f1ff";
      ctx.fillRect(x - 9, y - 11, 18, 5);
    }
  }

  useGameLoop(canvas, mode === "playing", step, draw);

  const pad = (direction: number, label: string) => (
    <button
      type="button"
      aria-label={label}
      onPointerDown={() => steer(direction)}
      onPointerUp={() => steer(0)}
      onPointerLeave={() => steer(0)}
      onContextMenu={(event) => event.preventDefault()}
      className="pointer-events-auto grid h-16 w-16 select-none place-items-center rounded-full bg-black/60 text-white [touch-action:none] active:bg-primary active:text-primary-foreground"
    >
      {direction < 0 ? <ChevronLeft className="h-9 w-9" /> : <ChevronRight className="h-9 w-9" />}
    </button>
  );

  return (
    <div className="absolute inset-0">
      <canvas ref={canvas} aria-hidden className="h-full w-full" />
      {mode === "playing" ? (
        <>
          <p role="status" className="absolute left-4 top-4 rounded bg-black/70 px-4 py-2 text-sm font-semibold text-white md:left-10">
            Skills {found.length}/{goal.length} &nbsp; Shields {shields}
          </p>
          <div className="pointer-events-none absolute inset-x-4 bottom-20 flex justify-between md:inset-x-10 md:bottom-8">
            {pad(-1, "Steer left")}
            {pad(1, "Steer right")}
          </div>
        </>
      ) : (
        <div className="absolute inset-x-4 bottom-[27%] flex flex-wrap items-center justify-center gap-4 md:bottom-6 md:left-auto md:right-10 md:justify-end">
          {mode !== "demo" ? (
            <p role="status" className="rounded bg-black/80 px-4 py-3 text-white">
              {mode === "won" ? "Every skill collected!" : `Out of shields. ${found.length} of ${goal.length} skills collected.`}
            </p>
          ) : null}
          <button
            type="button"
            onClick={start}
            className="flex -skew-x-12 items-center gap-2 bg-primary px-7 py-3 font-heading text-xl text-primary-foreground transition-transform hover:scale-105"
          >
            <Play className="h-5 w-5 fill-current" />
            {mode === "demo" ? "Drive" : "Drive again"}
          </button>
        </div>
      )}
    </div>
  );
}
