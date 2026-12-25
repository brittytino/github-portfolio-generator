"use client";

import { Play } from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";

import { readColors, unlock, useGameLoop, type GameColors } from "@/components/portfolio/games/use-game-loop";

const H = 320;
const FLOOR = 28;
const BASE = 124;
const GROUND = 276;
const GOAL = 12;

type Mode = "demo" | "playing" | "over";
type Floor = { x: number; w: number };
type Piece = Floor & { y: number; vx: number; vy: number; index: number };

const newWorld = () => ({
  tick: 0,
  phase: 0,
  floors: [{ x: 0, w: BASE }] as Floor[],
  pieces: [] as Piece[],
  drop: 0,
  camera: 0,
  glow: 0,
  colors: null as GameColors | null
});

const lerp = (a: number[], b: number[], t: number) => `rgb(${a.map((v, i) => Math.round(v + (b[i] - v) * t)).join(",")})`;
const skies = [[[14, 92, 116], [255, 205, 150]], [[44, 34, 104], [240, 110, 120]], [[7, 9, 34], [40, 30, 96]]];

/** Stack building floors with a crane. Each floor carries a skill. Builds by itself until someone starts. */
export function TowerGame({ skills }: { skills: string[] }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const world = useRef(newWorld());
  const [mode, setMode] = useState<Mode>("demo");
  const [height, setHeight] = useState(0);
  const names = skills.length > 0 ? skills : ["Home"];

  const release = useCallback(() => {
    const w = world.current;
    if (w.drop === 0) w.drop = 1;
  }, []);

  useEffect(() => {
    if (mode !== "playing") return;
    const onKey = (event: KeyboardEvent) => {
      if (event.target instanceof HTMLElement && event.target.closest("input, textarea, select")) return;
      if (event.code === "Escape") return setMode("demo");
      if (event.code !== "Space" && event.code !== "ArrowDown") return;
      event.preventDefault();
      if (!event.repeat) release();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [mode, release]);

  const craneX = (phase: number) => Math.sin(phase) * 105;

  function step() {
    const w = world.current;
    w.tick += 1;
    const top = w.floors[w.floors.length - 1];
    const level = w.floors.length - 1;
    w.camera += (Math.max(0, level * FLOOR - 92) - w.camera) * 0.06;
    if (w.glow > 0) w.glow -= 1;
    w.pieces = w.pieces
      .map((piece) => ({ ...piece, x: piece.x + piece.vx, y: piece.y + piece.vy, vy: piece.vy + 0.35 }))
      .filter((piece) => piece.y < H + 400);
    if (mode === "over") return;

    if (w.drop > 0) {
      w.drop += 1;
      if (w.drop < 12) return;
      const x = craneX(w.phase);
      const off = x - top.x;
      const width = top.w - Math.abs(off);
      w.drop = 0;
      if (width < 8) {
        w.pieces = [...w.pieces, { x, w: top.w, y: 0, vx: Math.sign(off), vy: 1, index: level }];
        if (mode === "playing") setMode("over");
        return;
      }
      if (Math.abs(off) < 4) {
        w.floors = [...w.floors, { x: top.x, w: top.w }];
        w.glow = 30;
      } else {
        w.floors = [...w.floors, { x: top.x + off / 2, w: width }];
        w.pieces = [...w.pieces, { x: off > 0 ? top.x + top.w / 2 + off / 2 : top.x - top.w / 2 + off / 2, w: Math.abs(off), y: 0, vx: Math.sign(off) * 1.2, vy: 0, index: level }];
      }
      w.phase += 1.2;
      if (mode === "playing") {
        setHeight(level + 1);
        if (level + 1 === GOAL) unlock(`Built a ${GOAL}-floor tower`);
      } else if (level + 1 >= GOAL + 2) {
        world.current = { ...newWorld(), colors: w.colors };
      }
      return;
    }

    w.phase += mode === "playing" ? Math.min(0.055, 0.026 + level * 0.0016) : 0.04;
    // The demo lets go when it is roughly lined up.
    if (mode === "demo" && Math.abs(craneX(w.phase) - top.x) < 3 + (level % 3) * 2.5 && w.tick % 3 === 0) w.drop = 1;
  }

  function draw() {
    const element = canvas.current;
    const ctx = element?.getContext("2d");
    if (!element || !ctx) return;
    const W = Math.max(180, Math.round((element.clientWidth / element.clientHeight) * H));
    if (element.width !== W * 2) element.width = W * 2;
    if (element.height !== H * 2) element.height = H * 2;
    ctx.setTransform(2, 0, 0, 2, 0, 0);
    const w = world.current;
    if (!w.colors || w.tick % 30 === 0) w.colors = readColors(element);
    const c = w.colors;
    const colors = [c.c1, c.c2, c.c3];
    const cx = W > H * 1.25 ? W * 0.68 : W / 2;

    // The sky darkens as the tower climbs
    const altitude = Math.min(1.99, w.camera / 170);
    const at = Math.floor(altitude);
    const sky = ctx.createLinearGradient(0, 0, 0, H);
    sky.addColorStop(0, lerp(skies[at][0], skies[at + 1][0], altitude - at));
    sky.addColorStop(1, lerp(skies[at][1], skies[at + 1][1], altitude - at));
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = "#ffffff";
    for (let i = 0; i < 70; i += 1) {
      ctx.globalAlpha = Math.max(0, altitude - 0.5) * (0.3 + 0.4 * Math.abs(Math.sin(i + w.tick / 50)));
      ctx.fillRect((i * 97 + i * i * 5) % W, (i * 53) % H, 1.3, 1.3);
    }
    ctx.globalAlpha = 1;

    const sun = (W < H ? 150 : 90) + w.camera * 0.25;
    ctx.fillStyle = altitude > 1.2 ? "#f6f1d8" : "#fff1c2";
    ctx.beginPath();
    ctx.arc(W * 0.9, sun < H + 40 ? sun : 60, W < H ? 15 : 24, 0, 7);
    ctx.fill();

    // Clouds and birds
    for (let i = 0; i < 9; i += 1) {
      const y = 150 - i * 85 + w.camera * 0.6;
      const x = ((i * 173 + w.tick * (0.1 + (i % 3) * 0.05)) % (W + 160)) - 80;
      if (y < -40 || y > H) continue;
      // Fainter on phones, where the name sits on top. One path, so the puffs don't show through.
      ctx.globalAlpha = cx === W / 2 ? 0.22 : 0.7;
      ctx.fillStyle = "#ffffff";
      ctx.beginPath();
      ctx.rect(x, y, 36, 14);
      [[0, 0, 14], [17, -7, 19], [36, 0, 14]].forEach(([dx, dy, r]) => {
        ctx.moveTo(x + dx + r, y + dy);
        ctx.arc(x + dx, y + dy, r, 0, Math.PI * 2);
      });
      ctx.fill();
    }
    ctx.globalAlpha = 1;

    ctx.save();
    ctx.translate(0, w.camera);
    // Old town around the site
    for (let i = -1; i < W / 34 + 1; i += 1) {
      const h = 34 + ((i * 47 + 90) % 52);
      ctx.fillStyle = i % 2 ? "#1d5566" : "#17485a";
      ctx.fillRect(i * 34, GROUND - h, 31, h);
      ctx.beginPath();
      if (i % 3 === 0) {
        ctx.moveTo(i * 34 - 2, GROUND - h);
        ctx.lineTo(i * 34 + 15, GROUND - h - 16);
        ctx.lineTo(i * 34 + 33, GROUND - h);
        ctx.fill();
      }
      ctx.fillStyle = "#ffdf91";
      for (let k = 0; k < 9; k += 1) if ((k * 7 + i * 3 + 30) % 4 < 2) ctx.fillRect(i * 34 + 5 + (k % 3) * 8, GROUND - h + 7 + Math.floor(k / 3) * 12, 4, 6);
    }
    ctx.fillStyle = "#123743";
    ctx.fillRect(0, GROUND, W, 500);
    ctx.fillStyle = "#2f8f6b";
    ctx.fillRect(0, GROUND, W, 7);
    for (let x = 12; x < W; x += 46) {
      if (Math.abs(x - cx) < 78) continue;
      ctx.fillStyle = "#5b3b29";
      ctx.fillRect(x - 1.5, GROUND - 12, 3, 12);
      ctx.fillStyle = "#36a67b";
      ctx.beginPath();
      ctx.arc(x, GROUND - 18, 10, 0, 7);
      ctx.fill();
    }

    const floor = (x: number, y: number, width: number, index: number) => {
      const left = cx + x - width / 2;
      const color = colors[index % 3];
      ctx.fillStyle = color;
      ctx.fillRect(left, y, width, FLOOR);
      ctx.fillStyle = "rgba(255,255,255,.35)";
      ctx.fillRect(left, y, width, 2.5);
      ctx.fillStyle = "rgba(0,0,0,.3)";
      ctx.fillRect(left, y + FLOOR - 3, width, 3);
      ctx.fillRect(left + width - Math.min(7, width / 4), y, Math.min(7, width / 4), FLOOR);
      const label = names[index % names.length];
      ctx.font = "800 11px system-ui, sans-serif";
      const text = Math.min(ctx.measureText(label).width + 12, width - 10);
      const room = width > 46;
      if (room) {
        ctx.fillStyle = "#101426";
        ctx.fillRect(cx + x - text / 2, y + 6, text, 16);
        ctx.fillStyle = "#ffffff";
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText(label, cx + x, y + 14.5, text - 8);
      }
      for (let k = 0; k < 9; k += 1) {
        const wx = left + 6 + k * 13;
        if (wx + 8 > left + width - 4 || (room && wx + 8 > cx + x - text / 2 - 2 && wx < cx + x + text / 2 + 2)) continue;
        ctx.fillStyle = (k + index * 2) % 4 ? "#fff0b3" : "#26354f";
        ctx.fillRect(wx, y + 8, 8, 11);
      }
    };

    // Lobby, then the floors
    ctx.fillStyle = "#20263f";
    ctx.fillRect(cx - BASE / 2 - 8, GROUND - 24, BASE + 16, 24);
    ctx.fillStyle = "#a9e7ff";
    ctx.fillRect(cx - 13, GROUND - 19, 26, 19);
    ctx.fillStyle = "#20263f";
    ctx.fillRect(cx - 1, GROUND - 19, 2, 19);
    ctx.fillStyle = c.c1;
    ctx.fillRect(cx - 24, GROUND - 26, 48, 5);
    const topOf = (index: number) => GROUND - 24 - index * FLOOR;
    w.floors.slice(1).forEach((item, index) => floor(item.x, topOf(index + 1), item.w, index));
    const level = w.floors.length - 1;
    const top = w.floors[level];
    if (w.glow > 0) {
      ctx.globalAlpha = w.glow / 30;
      ctx.strokeStyle = "#ffffff";
      ctx.lineWidth = 3;
      ctx.strokeRect(cx + top.x - top.w / 2 - 4 - (30 - w.glow) / 3, topOf(level) - 4, top.w + 8 + ((30 - w.glow) * 2) / 3, FLOOR + 8);
      ctx.globalAlpha = 1;
    }
    w.pieces.forEach((piece) => floor(piece.x, topOf(piece.index + 1) + piece.y, piece.w, piece.index));

    // Crane
    if (mode !== "over") {
      const x = cx + craneX(w.phase);
      const rest = topOf(level + 1) - 46;
      const y = w.drop > 0 ? rest + 46 * (w.drop / 12) ** 2 : rest;
      ctx.strokeStyle = "#101426";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(x, -w.camera - 10);
      ctx.lineTo(x, rest - 20);
      if (w.drop === 0) {
        ctx.moveTo(x, rest - 14);
        ctx.lineTo(x - top.w / 2 + 6, y);
        ctx.moveTo(x, rest - 14);
        ctx.lineTo(x + top.w / 2 - 6, y);
      }
      ctx.stroke();
      ctx.fillStyle = "#ffcf33";
      ctx.fillRect(x - 7, rest - 24, 14, 11);
      floor(craneX(w.phase), y, top.w, level);
    }
    ctx.restore();
  }

  useGameLoop(canvas, mode === "playing", step, draw);

  return (
    <div className="absolute inset-0">
      <canvas
        ref={canvas}
        aria-hidden
        className="h-full w-full"
        style={{ touchAction: mode === "playing" ? "manipulation" : undefined }}
        onPointerDown={() => mode === "playing" && release()}
      />
      <div className="pointer-events-none absolute inset-x-4 bottom-16 flex md:bottom-5 flex-wrap items-center justify-end gap-3 md:inset-x-10">
        {mode === "demo" ? null : (
          <p role="status" className="rounded-xl bg-[#101426]/90 px-4 py-2.5 font-medium text-white">
            {mode === "over" ? `Missed! Your tower has ${height} ${height === 1 ? "floor" : "floors"}.` : `Floors: ${height}. Tap or press space to drop.`}
          </p>
        )}
        {mode === "playing" ? null : (
          <button
            type="button"
            onClick={() => {
              world.current = newWorld();
              setHeight(0);
              setMode("playing");
            }}
            className="pointer-events-auto flex items-center gap-2 rounded-xl border-b-4 border-black/30 bg-primary px-6 py-3 font-heading text-xl text-primary-foreground transition-transform hover:-translate-y-0.5"
          >
            <Play className="h-5 w-5 fill-current" />
            {mode === "demo" ? "Start building" : "Build again"}
          </button>
        )}
      </div>
    </div>
  );
}
