"use client";

import { useRef, useState } from "react";

import { readColors, unlock, useGameLoop, type GameColors } from "@/components/portfolio/games/use-game-loop";

const H = 300;
const HORIZON = 168;

/** x runs from 0 to 1 so flowers stay put when the window changes size. */
type Flower = { x: number; y: number; age: number; kind: number; tone: number; tall: number; label: string };

const spots = [[0.08, 268], [0.2, 226], [0.33, 280], [0.45, 240], [0.58, 272], [0.7, 222], [0.82, 262], [0.93, 236]];

/** A moonlit meadow. Every click plants a flower, the first ones are the owner's skills. */
export function GardenGame({ skills }: { skills: string[] }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const world = useRef({
    tick: 0,
    colors: null as GameColors | null,
    flowers: spots.map(([x, y], index): Flower => ({
      x,
      y,
      age: 170 - index * 14,
      kind: index % 5,
      tone: index % 3,
      tall: 54 + ((index * 17) % 30),
      label: skills[index] ?? ""
    }))
  });
  const [planted, setPlanted] = useState(0);

  function plant(x: number, y: number) {
    const w = world.current;
    const n = w.flowers.length;
    w.flowers = [...w.flowers.slice(-70), { x, y, age: 0, kind: (n * 3 + 1) % 5, tone: n % 3, tall: 44 + ((n * 23) % 40), label: "" }].sort((a, b) => a.y - b.y);
    setPlanted(planted + 1);
    if (planted + 1 === 10) unlock("Planted ten flowers");
  }

  function step() {
    const w = world.current;
    w.tick += 1;
    w.flowers = w.flowers.map((flower) => (flower.age < 180 ? { ...flower, age: flower.age + 1.6 } : flower));
  }

  function draw() {
    const element = canvas.current;
    const ctx = element?.getContext("2d");
    if (!element || !ctx) return;
    const W = Math.max(160, Math.round((element.clientWidth / element.clientHeight) * H));
    if (element.width !== W * 2) element.width = W * 2;
    if (element.height !== H * 2) element.height = H * 2;
    ctx.setTransform(2, 0, 0, 2, 0, 0);
    const w = world.current;
    if (!w.colors || w.tick % 30 === 0) w.colors = readColors(element);
    const tones = [w.colors.c1, w.colors.c2, w.colors.c3];
    const disc = (x: number, y: number, r: number, color: string) => {
      ctx.fillStyle = color;
      ctx.beginPath();
      ctx.arc(x, y, r, 0, 7);
      ctx.fill();
    };

    const sky = ctx.createLinearGradient(0, 0, 0, HORIZON);
    sky.addColorStop(0, "#10133f");
    sky.addColorStop(0.7, "#4a3a8c");
    sky.addColorStop(1, "#c86f9c");
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, W, HORIZON + 30);
    for (let i = 0; i < 80; i += 1) {
      ctx.globalAlpha = 0.25 + 0.6 * Math.abs(Math.sin(i * 1.7 + w.tick / 70));
      disc((i * 71 + i * i * 13) % W, (i * 37) % 130, i % 7 === 0 ? 1.1 : 0.6, "#ffffff");
    }
    // On phones the moon sits low and small, clear of the name
    const narrow = W < H;
    const mx = W * (narrow ? 0.88 : 0.8);
    const my = narrow ? 128 : 62;
    const size = narrow ? 0.5 : 1;
    [62, 46].forEach((r) => {
      ctx.globalAlpha = 0.1;
      disc(mx, my, r * size, "#fff3cf");
    });
    ctx.globalAlpha = 1;
    disc(mx, my, 30 * size, "#fff3cf");
    [[-9, -7, 6], [8, 6, 8], [11, -12, 3.5]].forEach(([dx, dy, r]) => disc(mx + dx * size, my + dy * size, r * size, "#ecdcae"));

    // Hills, a cottage, then the meadow
    const hill = (color: string, base: number, height: number, stretch: number, shift: number) => {
      ctx.fillStyle = color;
      ctx.beginPath();
      ctx.moveTo(0, H);
      for (let x = 0; x <= W; x += 6) ctx.lineTo(x, base - Math.sin(x / stretch + shift) * height - Math.sin(x / (stretch * 0.43) + shift * 2) * height * 0.35);
      ctx.lineTo(W, H);
      ctx.fill();
    };
    hill("#5b4793", 146, 22, 84, 0.6);
    hill("#37366f", 162, 16, 60, 2.4);
    const hx = W * 0.62;
    ctx.fillStyle = "#1b1d45";
    ctx.fillRect(hx, 134, 34, 24);
    ctx.fillRect(hx + 23, 114, 6, 14);
    ctx.beginPath();
    ctx.moveTo(hx - 6, 136);
    ctx.lineTo(hx + 17, 116);
    ctx.lineTo(hx + 40, 136);
    ctx.fill();
    ctx.fillStyle = "#ffd36b";
    ctx.fillRect(hx + 6, 141, 7, 8);
    ctx.fillRect(hx + 20, 141, 7, 8);
    for (let i = 0; i < 3; i += 1) {
      const t = ((w.tick / 130 + i / 3) % 1) * 1;
      ctx.globalAlpha = 0.35 * (1 - t);
      disc(hx + 26 + Math.sin(t * 5) * 4, 110 - t * 30, 3 + t * 5, "#ffffff");
    }
    ctx.globalAlpha = 1;
    hill("#1f4a56", 176, 6, 70, 1.2);
    const grass = ctx.createLinearGradient(0, 176, 0, H);
    grass.addColorStop(0, "rgba(38,110,98,.75)");
    grass.addColorStop(1, "#0d2b33");
    ctx.fillStyle = grass;
    ctx.fillRect(0, 186, W, H);
    ctx.lineWidth = 1;
    for (let i = 0; i < W / 3; i += 1) {
      const x = (i * 29.3) % W;
      const y = 190 + ((i * 47) % 112);
      ctx.strokeStyle = i % 2 ? "#3d9279" : "#17505a";
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.quadraticCurveTo(x + 1, y - 5, x + 2 + Math.sin(w.tick / 40 + x) * 1.6, y - 9);
      ctx.stroke();
    }

    for (const flower of w.flowers) {
      const scale = 0.62 + ((flower.y - 200) / 100) * 0.55;
      const grow = 1 - (1 - Math.min(1, flower.age / 100)) ** 3;
      const bloom = Math.min(1, Math.max(0, (flower.age - 70) / 80));
      const sway = Math.sin(w.tick / 45 + flower.x * 20) * 4;
      const color = tones[flower.tone];
      ctx.save();
      ctx.translate(flower.x * W, flower.y);
      ctx.scale(scale, scale);
      const hx2 = sway;
      const hy = -flower.tall * grow;
      ctx.lineCap = "round";
      ctx.strokeStyle = "#54c08a";
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.quadraticCurveTo(-sway * 0.4, hy / 2, hx2, hy);
      ctx.stroke();
      ctx.fillStyle = "#3da676";
      [-1, 1].forEach((side) => {
        ctx.beginPath();
        ctx.ellipse(side * 8 * grow, hy * 0.35, 9 * grow, 3.6 * grow, side * -0.6, 0, 7);
        ctx.fill();
      });
      ctx.translate(hx2, hy);
      ctx.scale(bloom, bloom);
      const petals = (count: number, length: number, width: number, fill: string, turn = 0) => {
        ctx.fillStyle = fill;
        for (let i = 0; i < count; i += 1) {
          ctx.save();
          ctx.rotate((i / count) * Math.PI * 2 + turn);
          ctx.beginPath();
          ctx.ellipse(0, -length * 0.62, width, length * 0.55, 0, 0, 7);
          ctx.fill();
          ctx.restore();
        }
      };
      if (flower.kind === 0) {
        petals(10, 19, 4.6, color);
        disc(0, 0, 6.5, "#ffd84d");
      } else if (flower.kind === 1) {
        // Tulip
        ctx.fillStyle = color;
        ctx.beginPath();
        ctx.moveTo(-11, -20);
        ctx.lineTo(-5, -12);
        ctx.lineTo(0, -23);
        ctx.lineTo(5, -12);
        ctx.lineTo(11, -20);
        ctx.bezierCurveTo(15, 2, 6, 6, 0, 6);
        ctx.bezierCurveTo(-6, 6, -15, 2, -11, -20);
        ctx.fill();
        ctx.fillStyle = "rgba(255,255,255,.28)";
        ctx.fillRect(-7, -9, 3, 10);
      } else if (flower.kind === 2) {
        petals(7, 22, 7, color);
        petals(7, 14, 5, "rgba(255,255,255,.45)", 0.4);
        disc(0, 0, 4.5, "#3a2452");
      } else if (flower.kind === 3) {
        // Lupin
        for (let i = 0; i < 9; i += 1) {
          disc(-5 + (i % 3) * 5, -i * 3.6 + 4, 5 - i * 0.3, i % 2 ? color : "#ffffff55");
          disc(4 - (i % 3) * 4, -i * 3.6 + 2, 4.4 - i * 0.28, color);
        }
      } else {
        petals(5, 20, 9, color);
        petals(5, 9, 2, "rgba(0,0,0,.25)");
        disc(0, 0, 4, "#fff2b0");
      }
      ctx.restore();
      if (flower.label && bloom > 0.5) {
        ctx.font = "700 8.5px system-ui, sans-serif";
        const tw = Math.min(70, ctx.measureText(flower.label).width) + 10;
        const lx = Math.min(W - tw - 2, Math.max(2, flower.x * W - tw / 2));
        ctx.fillStyle = "#7a4c2c";
        ctx.fillRect(lx + tw / 2 - 1.5, flower.y - 2, 3, 12);
        ctx.fillStyle = "#e8c48f";
        ctx.fillRect(lx, flower.y - 6, tw, 13);
        ctx.fillStyle = "#3a2413";
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText(flower.label, lx + tw / 2, flower.y + 0.8, 70);
      }
    }

    // Fireflies
    for (let i = 0; i < 16; i += 1) {
      const x = (Math.sin(w.tick / (190 + i * 9) + i * 2.2) * 0.5 + 0.5) * W;
      const y = 200 + Math.sin(w.tick / (90 + i * 5) + i) * 48 + (i % 4) * 10;
      const on = 0.35 + 0.65 * Math.abs(Math.sin(w.tick / 38 + i));
      ctx.globalAlpha = on * 0.25;
      disc(x, y, 6, "#fff59a");
      ctx.globalAlpha = on;
      disc(x, y, 1.6, "#fffbd0");
    }
    ctx.globalAlpha = 1;
  }

  useGameLoop(canvas, planted > 0, step, draw);

  return (
    <div className="absolute inset-0">
      <canvas
        ref={canvas}
        aria-hidden
        className="h-full w-full cursor-pointer"
        onClick={(event) => {
          const box = event.currentTarget.getBoundingClientRect();
          const y = ((event.clientY - box.top) / box.height) * H;
          plant((event.clientX - box.left) / box.width, Math.min(292, Math.max(204, y)));
        }}
      />
      <div className="pointer-events-none absolute inset-x-4 bottom-16 flex items-center justify-end md:bottom-5 gap-3 md:inset-x-10">
        <p role="status" className="rounded-full bg-[#10133f]/85 px-4 py-2 text-sm font-medium text-white">
          {planted === 0 ? "Click the meadow to plant a flower" : `Flowers planted: ${planted}`}
        </p>
        <button
          type="button"
          onClick={() => plant(((planted * 0.381 + 0.27) % 0.9) + 0.05, 206 + ((planted * 37) % 84))}
          className="pointer-events-auto whitespace-nowrap rounded-full bg-primary px-6 py-3 font-semibold text-primary-foreground transition-transform hover:scale-105"
        >
          Plant one
        </button>
      </div>
    </div>
  );
}
