"use client";

import { Play } from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";

import { readColors, unlock, useGameLoop, type GameColors } from "@/components/portfolio/games/use-game-loop";

const T = 16;
const WIDTH = 40 * T;
const HEIGHT = 24 * T;
const VIEW = 190;
/** Two streets with houses along their north side, joined by a lane. */
const STREETS = [8 * T + 8, 18 * T + 8];
const LANE = 20 * T + 8;
const LOTS = [[14, 0], [25, 0], [14, 1], [25, 1], [4, 0], [34, 0], [4, 1], [34, 1]] as const;

export type House = { id: string; title: string; description: string };
type Point = { x: number; y: number };

const doorOf = (index: number): Point => ({ x: LOTS[index][0] * T, y: STREETS[LOTS[index][1]] - 4 });
const streetOf = (y: number) => (y < 13 * T ? STREETS[0] : STREETS[1]);

/** Way along the streets, so walking never cuts through a house. */
function route(from: Point, to: Point): Point[] {
  const [a, b] = [streetOf(from.y), streetOf(to.y)];
  const across = a === b ? [] : [{ x: LANE, y: a }, { x: LANE, y: b }];
  return [{ x: from.x, y: a }, ...across, { x: to.x, y: b }, to];
}

const newWorld = () => ({
  tick: 0,
  x: LANE,
  y: 13 * T,
  left: false,
  moving: false,
  path: [] as Point[],
  wait: 0,
  next: 0,
  keys: new Set<string>(),
  map: null as HTMLCanvasElement | null,
  colors: null as GameColors | null,
  camera: { x: 0, y: 0 }
});

function walkable(x: number, y: number) {
  if (x < 10 || x > WIDTH - 10 || y < 5 * T || y > HEIGHT - 24) return false;
  if (LOTS.some(([lx, row]) => Math.abs(x - lx * T) < 36 && y > STREETS[row] - 64 && y < STREETS[row] - 10)) return false;
  // Pond and fountain
  return !(Math.hypot((x - 5 * T) / 1.7, y - 12.4 * T) < 25) && !(Math.hypot(x - 14 * T, y - 12.5 * T) < 20);
}

function paintMap(c: GameColors, houses: House[]) {
  const canvas = document.createElement("canvas");
  canvas.width = WIDTH;
  canvas.height = HEIGHT;
  const ctx = canvas.getContext("2d")!;
  const box = (color: string, x: number, y: number, w: number, h: number) => {
    ctx.fillStyle = color;
    ctx.fillRect(Math.round(x), Math.round(y), w, h);
  };
  const random = (n: number) => Math.abs(Math.sin(n * 91.7) * 1000) % 1;

  box("#6abe5b", 0, 0, WIDTH, HEIGHT);
  for (let i = 0; i < 900; i += 1) {
    box(i % 3 ? "#5cab50" : "#83d06f", random(i) * WIDTH, random(i + 500) * HEIGHT, 2, i % 2 ? 1 : 3);
  }
  const road = (x: number, y: number, w: number, h: number) => {
    box("#b98d58", x - 2, y - 2, w + 4, h + 4);
    box("#e2bf85", x, y, w, h);
  };
  STREETS.forEach((y) => road(24, y - 10, WIDTH - 48, 24));
  road(LANE - 12, STREETS[0], 24, STREETS[1] - STREETS[0]);
  road(12 * T, 11 * T, 9 * T, 48);
  STREETS.forEach((y) => box("#e2bf85", LANE - 12, y - 8, 24, 20));
  box("#e2bf85", LANE - 16, 11 * T, 12, 48);
  for (let i = 0; i < 160; i += 1) {
    box("#cfa76b", 30 + random(i + 9) * (WIDTH - 70), STREETS[i % 2] - 7 + random(i + 70) * 17, 3, 2);
  }

  // Pond
  [["#e8d7a0", 28], ["#2f8fd0", 24], ["#53b4ea", 20]].forEach(([color, r]) => {
    ctx.fillStyle = color as string;
    ctx.beginPath();
    ctx.ellipse(5 * T, 12.4 * T, (r as number) * 1.7, r as number, 0, 0, 7);
    ctx.fill();
  });
  [[70, 190], [98, 205], [62, 208]].forEach(([x, y]) => {
    box("#3fa35a", x, y, 9, 4);
    box("#ff8fb3", x + 3, y - 2, 3, 3);
  });

  // Fountain
  ctx.fillStyle = "#8c93a8";
  ctx.beginPath();
  ctx.ellipse(14 * T, 12.6 * T, 20, 13, 0, 0, 7);
  ctx.fill();
  ctx.fillStyle = "#5fc3f0";
  ctx.beginPath();
  ctx.ellipse(14 * T, 12.4 * T, 16, 9, 0, 0, 7);
  ctx.fill();
  box("#b9bfce", 14 * T - 3, 12 * T - 14, 6, 20);
  box("#d6dae4", 14 * T - 8, 12 * T - 16, 16, 4);

  const tree = (x: number, y: number) => {
    box("rgba(0,0,0,.18)", x - 9, y - 2, 20, 4);
    box("#7a4d2b", x - 2, y - 8, 5, 9);
    [["#2c7a43", 11], ["#3b9854", 8], ["#5cbf6d", 4]].forEach(([color, r], i) => {
      ctx.fillStyle = color as string;
      ctx.beginPath();
      ctx.arc(x - i * 2, y - 15 - i * 2, r as number, 0, 7);
      ctx.fill();
    });
  };
  for (let x = 8; x < WIDTH; x += 22) {
    tree(x, 24 + random(x) * 10);
    tree(x + 8, HEIGHT - 2 - random(x) * 6);
  }
  [[300, 190], [372, 200], [420, 235], [470, 195], [540, 230], [590, 200], [150, 235], [385, 240]].forEach(([x, y]) => tree(x, y));
  for (let i = 0; i < 70; i += 1) {
    const x = 24 + random(i + 30) * (WIDTH - 50);
    const y = 150 + random(i + 200) * 100;
    if (Math.abs(x - LANE) > 24 && !(x > 185 && x < 340 && y > 168 && y < 228) && y > STREETS[0] + 20) box(["#ffd84d", "#ff7d9c", "#ffffff"][i % 3], x, y, 3, 3);
  }

  LOTS.forEach(([lx, row], index) => {
    const house = houses[index];
    const x = lx * T;
    const base = STREETS[row] - 12;
    if (!house) {
      tree(x - 18, base);
      tree(x + 16, base - 6);
      return;
    }
    const roof = [c.c1, c.c2, c.c3][index % 3];
    box("rgba(0,0,0,.2)", x - 30, base - 1, 66, 5);
    box("#f7e7cb", x - 28, base - 28, 56, 28);
    box("#d9bd94", x - 28, base - 4, 56, 4);
    for (let i = 0; i < 24; i += 2) {
      ctx.fillStyle = roof;
      ctx.fillRect(x - 34 + Math.floor(i / 2), base - 28 - i, 68 - i, 2);
      if (i % 6 === 0) box("rgba(0,0,0,.22)", x - 34 + Math.floor(i / 2), base - 28 - i, 68 - i, 1);
    }
    box("rgba(255,255,255,.3)", x - 23, base - 52, 46, 2);
    box("#8d6b56", x + 12, base - 60, 8, 14);
    box("#5a3825", x - 6, base - 18, 12, 18);
    box("#ffd84d", x + 2, base - 9, 2, 2);
    [-21, 11].forEach((dx) => {
      box("#5a3825", x + dx - 1, base - 21, 12, 11);
      box("#a5e3ff", x + dx, base - 20, 10, 9);
      box("#5a3825", x + dx + 4, base - 20, 1, 9);
    });
  });
  return canvas;
}

/** A small village where every house is a project. Wanders by itself until someone takes over. */
export function VillageGame({ houses }: { houses: House[] }) {
  const homes = houses.slice(0, LOTS.length);
  const canvas = useRef<HTMLCanvasElement>(null);
  const world = useRef(newWorld());
  const [playing, setPlaying] = useState(false);
  const [near, setNear] = useState(-1);
  const [visited, setVisited] = useState<number[]>([]);

  useEffect(() => {
    if (!playing) return;
    const { keys } = world.current;
    const names: Record<string, string> = { KeyW: "ArrowUp", KeyA: "ArrowLeft", KeyS: "ArrowDown", KeyD: "ArrowRight" };
    const onKey = (event: KeyboardEvent) => {
      if (event.target instanceof HTMLElement && event.target.closest("input, textarea, select")) return;
      if (event.code === "Escape") return setPlaying(false);
      const key = names[event.code] ?? event.code;
      if (!key.startsWith("Arrow")) return;
      event.preventDefault();
      if (event.type === "keydown") keys.add(key);
      else keys.delete(key);
    };
    window.addEventListener("keydown", onKey);
    window.addEventListener("keyup", onKey);
    return () => {
      keys.clear();
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("keyup", onKey);
    };
  }, [playing]);

  const start = useCallback(() => {
    world.current.path = [];
    setVisited([]);
    setNear(-1);
    setPlaying(true);
  }, []);

  function step() {
    const w = world.current;
    w.tick += 1;
    let dx = 0;
    let dy = 0;
    if (w.keys.size > 0) {
      w.path = [];
      dx = Number(w.keys.has("ArrowRight")) - Number(w.keys.has("ArrowLeft"));
      dy = Number(w.keys.has("ArrowDown")) - Number(w.keys.has("ArrowUp"));
    } else if (w.path.length > 0) {
      const goal = w.path[0];
      if (Math.hypot(goal.x - w.x, goal.y - w.y) < 1.6) {
        w.path = w.path.slice(1);
      } else {
        dx = goal.x - w.x;
        dy = goal.y - w.y;
      }
    } else if (!playing && homes.length > 0) {
      w.wait -= 1;
      if (w.wait <= 0) {
        w.path = route(w, doorOf(w.next % homes.length));
        w.next += 1;
        w.wait = 170;
      }
    }

    const length = Math.hypot(dx, dy);
    w.moving = length > 0;
    if (w.moving) {
      const speed = playing ? 1.5 : 0.9;
      const [nx, ny] = [w.x + (dx / length) * speed, w.y + (dy / length) * speed];
      if (w.path.length > 0 || walkable(nx, w.y)) w.x = nx;
      if (w.path.length > 0 || walkable(w.x, ny)) w.y = ny;
      if (Math.abs(dx) > 0.5) w.left = dx < 0;
    }

    const at = homes.findIndex((_, index) => Math.hypot(doorOf(index).x - w.x, doorOf(index).y - w.y) < 15);
    if (at !== near) {
      setNear(at);
      if (playing && at >= 0 && !visited.includes(at)) {
        const next = [...visited, at];
        setVisited(next);
        if (next.length === homes.length) unlock("Visited every house");
      }
    }
  }

  function draw() {
    const element = canvas.current;
    const ctx = element?.getContext("2d");
    if (!element || !ctx) return;
    const width = Math.min(WIDTH, Math.max(150, Math.round((element.clientWidth / element.clientHeight) * VIEW)));
    if (element.width !== width) element.width = width;
    if (element.height !== VIEW) element.height = VIEW;
    const w = world.current;
    if (!w.map) {
      w.colors = readColors(element);
      w.map = paintMap(w.colors, homes);
    }
    const c = w.colors!;
    const camera = {
      x: Math.round(Math.min(WIDTH - width, Math.max(0, w.x - width / 2))),
      y: Math.round(Math.min(HEIGHT - VIEW, Math.max(0, w.y - VIEW * 0.62)))
    };
    w.camera = camera;
    ctx.setTransform(1, 0, 0, 1, -camera.x, -camera.y);
    ctx.drawImage(w.map, 0, 0);

    // Fountain spray and pond glints
    ctx.fillStyle = "#e6f8ff";
    for (let i = 0; i < 10; i += 1) {
      const t = ((w.tick + i * 9) % 45) / 45;
      ctx.fillRect(Math.round(14 * T + (i % 2 ? 1 : -1) * t * (6 + i)), Math.round(12 * T - 16 - Math.sin(t * 3.1) * 14 + t * 24), 2, 2);
    }
    for (let i = 0; i < 5; i += 1) if ((w.tick + i * 30) % 120 < 60) ctx.fillRect(52 + i * 12, 190 + ((i * 13) % 20), 6, 1);

    // Hero
    const bob = w.moving && w.tick % 16 < 8 ? 1 : 0;
    const x = Math.round(w.x);
    const y = Math.round(w.y);
    const part = (color: string, dx: number, dy: number, pw: number, ph: number) => {
      ctx.fillStyle = color;
      ctx.fillRect(x + (w.left ? -dx - pw : dx), y + dy, pw, ph);
    };
    part("rgba(0,0,0,.25)", -6, -1, 12, 3);
    part("#2f3a63", -4, -6, 3, bob ? 4 : 6);
    part("#2f3a63", 1, -6, 3, bob ? 6 : 4);
    part("#1b1b1b", -6, -14 - bob, 12, 9);
    part(c.c1, -5, -13 - bob, 10, 8);
    part("#1b1b1b", -6, -25 - bob, 12, 12);
    part("#f2b48c", -5, -21 - bob, 10, 8);
    part("#4a2c2a", -5, -24 - bob, 10, 4);
    part("#4a2c2a", -5, -21 - bob, 3, 4);
    part("#1b1b1b", 2, -18 - bob, 2, 3);

    // Door markers
    homes.forEach((_, index) => {
      const door = doorOf(index);
      const lift = Math.round(Math.sin(w.tick / 14 + index) * 2);
      const done = playing && visited.includes(index);
      ctx.fillStyle = "#1b1b1b";
      ctx.fillRect(door.x - 6, door.y - 84 + lift, 12, 13);
      ctx.fillStyle = done ? "#58d36c" : "#ffd84d";
      ctx.fillRect(door.x - 5, door.y - 83 + lift, 10, 11);
      ctx.fillStyle = "#1b1b1b";
      if (done) {
        ctx.fillRect(door.x - 3, door.y - 77 + lift, 2, 3);
        ctx.fillRect(door.x - 1, door.y - 79 + lift, 4, 2);
      } else {
        ctx.fillRect(door.x - 1, door.y - 81 + lift, 2, 5);
        ctx.fillRect(door.x - 1, door.y - 75 + lift, 2, 2);
      }
    });
  }

  useGameLoop(canvas, playing, step, draw);

  const house = homes[near];
  return (
    <div className="absolute inset-0">
      <canvas
        ref={canvas}
        aria-hidden
        className="h-full w-full [image-rendering:pixelated]"
        style={{ touchAction: playing ? "none" : undefined }}
        onPointerDown={(event) => {
          if (!playing) return;
          const box = event.currentTarget.getBoundingClientRect();
          const w = world.current;
          const scale = VIEW / box.height;
          const point = { x: (event.clientX - box.left) * scale + w.camera.x, y: (event.clientY - box.top) * scale + w.camera.y };
          const hit = homes.findIndex((_, index) => Math.abs(doorOf(index).x - point.x) < 36 && Math.abs(doorOf(index).y - 34 - point.y) < 44);
          if (hit >= 0) w.path = route(w, doorOf(hit));
          else if (walkable(point.x, point.y)) w.path = Math.abs(streetOf(point.y) - point.y) < 16 ? route(w, point) : route(w, { x: point.x, y: streetOf(point.y) });
        }}
      />
      <div className="absolute inset-x-3 bottom-4 flex flex-wrap items-end justify-between gap-3 md:inset-x-10">
        <div role="status" className="min-h-[5.5rem] w-full max-w-xl md:w-auto">
          {house ? (
            <div className="border-4 border-foreground bg-background px-5 py-3">
              <p className="font-heading text-2xl leading-none">{house.title}</p>
              <p className="mt-1.5 line-clamp-2 text-sm">{house.description || "A project worth a look."}</p>
              {playing ? (
                <a href={`#project-${house.id}`} className="mt-1 inline-block text-sm font-semibold underline underline-offset-4">
                  Go inside
                </a>
              ) : null}
            </div>
          ) : playing ? (
            <p className="w-fit bg-background px-3 py-1.5 text-sm">
              Arrow keys or tap to walk. Houses visited: {visited.length}/{homes.length}
            </p>
          ) : null}
        </div>
        {playing || homes.length === 0 ? null : (
          <button
            type="button"
            onClick={start}
            className="ml-auto flex items-center gap-2 border-4 border-foreground bg-primary px-5 py-2 font-heading text-3xl text-primary-foreground shadow-[4px_4px_0_0_hsl(var(--foreground))] transition-transform hover:-translate-y-0.5"
          >
            <Play className="h-5 w-5 fill-current" />
            Walk around
          </button>
        )}
      </div>
    </div>
  );
}
