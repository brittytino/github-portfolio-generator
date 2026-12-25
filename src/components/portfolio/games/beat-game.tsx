"use client";

import { Pause, Play } from "lucide-react";
import { useEffect, useRef, useState } from "react";

import { Vinyl } from "@/components/portfolio/art/props";
import { unlock } from "@/components/portfolio/games/use-game-loop";
import { cn } from "@/lib/utils";

const STEPS = 8;
const START = ["10001010", "00100010", "10101011", "10010010", "00010101"];
const TONES = ["bg-primary", "bg-[hsl(var(--accent-2))]", "bg-[hsl(var(--accent-3))]"];

/** Synthesized, so there are no sound files to download. */
function hit(audio: AudioContext, track: number, step: number) {
  const at = audio.currentTime + 0.02;
  const gain = audio.createGain();
  gain.connect(audio.destination);
  const fade = (level: number, seconds: number) => {
    gain.gain.setValueAtTime(level, at);
    gain.gain.exponentialRampToValueAtTime(0.001, at + seconds);
  };
  if (track === 1 || track === 2) {
    // Clap and hat are filtered noise
    const seconds = track === 1 ? 0.16 : 0.05;
    const buffer = audio.createBuffer(1, Math.ceil(audio.sampleRate * seconds), audio.sampleRate);
    buffer.getChannelData(0).forEach((_, i, data) => {
      data[i] = Math.random() * 2 - 1;
    });
    const noise = audio.createBufferSource();
    const filter = audio.createBiquadFilter();
    filter.type = "highpass";
    filter.frequency.value = track === 1 ? 1400 : 7000;
    noise.buffer = buffer;
    noise.connect(filter).connect(gain);
    fade(track === 1 ? 0.35 : 0.16, seconds);
    noise.start(at);
    return;
  }
  const tone = audio.createOscillator();
  tone.connect(gain);
  if (track === 0) {
    tone.frequency.setValueAtTime(150, at);
    tone.frequency.exponentialRampToValueAtTime(42, at + 0.16);
    fade(0.8, 0.3);
  } else if (track === 3) {
    tone.type = "triangle";
    tone.frequency.value = [55, 55, 65.4, 65.4, 73.4, 73.4, 49, 49][step];
    fade(0.5, 0.28);
  } else {
    tone.type = "square";
    tone.frequency.value = [440, 523, 659, 784, 659, 523, 880, 784][step];
    fade(0.09, 0.22);
  }
  tone.start(at);
  tone.stop(at + 0.35);
}

/** Drum machine whose tracks are named after skills. Silent until someone presses play. */
export function BeatGame({ tracks }: { tracks: string[] }) {
  const [grid, setGrid] = useState(() => START.map((row) => [...row].map((cell) => cell === "1")));
  const [playing, setPlaying] = useState(false);
  const [step, setStep] = useState(-1);
  const audio = useRef<AudioContext | null>(null);
  const live = useRef(grid);
  useEffect(() => {
    live.current = grid;
  }, [grid]);

  useEffect(() => {
    if (!playing) return;
    let now = -1;
    const timer = setInterval(() => {
      now = (now + 1) % STEPS;
      setStep(now);
      live.current.forEach((row, track) => row[now] && audio.current && hit(audio.current, track, now));
    }, 210);
    // Not while the tab is in the background
    const onHide = () => document.hidden && setPlaying(false);
    document.addEventListener("visibilitychange", onHide);
    return () => {
      clearInterval(timer);
      document.removeEventListener("visibilitychange", onHide);
    };
  }, [playing]);
  useEffect(() => () => void audio.current?.close(), []);

  function toggle() {
    if (!playing) {
      audio.current ??= new AudioContext();
      void audio.current.resume();
      unlock("Dropped a beat");
    } else {
      setStep(-1);
    }
    setPlaying(!playing);
  }

  return (
    <div className="rounded-[2rem] border-b-[14px] border-black/60 bg-[#24213a] p-4 text-white shadow-2xl ring-2 ring-white/10 sm:p-7">
      <div className="mb-6 flex items-center gap-5">
        <div className="relative h-28 w-28 shrink-0 rounded-2xl bg-[#17152a] p-2 sm:h-40 sm:w-40">
          <Vinyl spinning={playing} className="h-full w-full" />
          <span aria-hidden className={cn("absolute right-1 top-1 h-[70%] w-2 origin-top rounded-full bg-[#d9d6ea] transition-transform duration-500", playing ? "rotate-[24deg]" : "rotate-0")} />
        </div>
        <div className="min-w-0 flex-1">
          {/* Level meter */}
          <div aria-hidden className="flex h-14 items-end gap-1 rounded-xl bg-[#0d0c18] p-2 sm:h-20">
            {Array.from({ length: 14 }, (_, bar) => {
              const loud = step < 0 ? 1 : grid.filter((row) => row[step]).length;
              return (
                <span
                  key={bar}
                  className={cn("flex-1 rounded-sm transition-[height] duration-150", TONES[bar % 3])}
                  style={{ height: `${Math.min(100, 12 + loud * 13 + ((bar * 37 + step * 23) % 30))}%` }}
                />
              );
            })}
          </div>
          <button
            type="button"
            onClick={toggle}
            className="mt-3 flex items-center gap-2 rounded-xl border-b-4 border-black/40 bg-primary px-5 py-2.5 font-heading text-lg text-primary-foreground active:translate-y-0.5"
          >
            {playing ? <Pause className="h-5 w-5 fill-current" /> : <Play className="h-5 w-5 fill-current" />}
            {playing ? "Stop" : "Play the beat"}
          </button>
        </div>
      </div>
      <div className="space-y-2">
        {grid.map((row, track) => (
          <div key={track} className="grid grid-cols-[4.5rem_1fr] items-center gap-2 sm:grid-cols-[6.5rem_1fr] sm:gap-3">
            <span className="truncate text-xs font-semibold sm:text-sm">{tracks[track]}</span>
            <div className="grid grid-cols-8 gap-1.5 sm:gap-2">
              {row.map((on, index) => (
                <button
                  key={index}
                  type="button"
                  aria-pressed={on}
                  aria-label={`${tracks[track]}, step ${index + 1}`}
                  onClick={() => setGrid(grid.map((cells, t) => (t === track ? cells.map((cell, i) => (i === index ? !cell : cell)) : cells)))}
                  className={cn(
                    "aspect-square rounded-md border-b-4 border-black/40 transition-[filter,transform] sm:rounded-lg",
                    on ? TONES[track % 3] : index % 4 === 0 ? "bg-[#454166]" : "bg-[#36324f]",
                    index === step && (on ? "scale-110 brightness-150" : "brightness-150")
                  )}
                />
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
