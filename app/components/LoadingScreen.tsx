"use client";

import { useEffect, useRef, useState } from "react";

const CHARS = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
const BRAND = "REN KITAGAWA";
const DURATION = 2000; // 読み込み演出の長さ（ms）

function randomChar() {
  return CHARS[Math.floor(Math.random() * CHARS.length)];
}

export default function LoadingScreen() {
  const [visible, setVisible] = useState(true);
  const [fadeOut, setFadeOut] = useState(false);
  const [progress, setProgress] = useState(0);
  const [noise, setNoise] = useState<string[]>(() => BRAND.split(""));
  const startRef = useRef<number | null>(null);

  useEffect(() => {
    // 同じセッションで一度見たら表示しない
    if (sessionStorage.getItem("loaded")) {
      setVisible(false);
      return;
    }

    let animId = 0;
    let lastScramble = 0;
    const timers: ReturnType<typeof setTimeout>[] = [];

    const tick = (ts: number) => {
      if (startRef.current === null) startRef.current = ts;
      const t = Math.min(1, (ts - startRef.current) / DURATION);
      const eased = 1 - Math.pow(1 - t, 3);
      setProgress(Math.round(eased * 100));

      // 未確定の文字をゆっくり入れ替える
      if (ts - lastScramble > 70) {
        lastScramble = ts;
        setNoise(BRAND.split("").map((ch) => (ch === " " ? " " : randomChar())));
      }

      if (t < 1) {
        animId = requestAnimationFrame(tick);
      } else {
        timers.push(setTimeout(() => setFadeOut(true), 500));
        timers.push(
          setTimeout(() => {
            setVisible(false);
            sessionStorage.setItem("loaded", "1");
          }, 1200)
        );
      }
    };

    animId = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(animId);
      timers.forEach(clearTimeout);
    };
  }, []);

  if (!visible) return null;

  const revealed = Math.floor((progress / 100) * BRAND.length);

  return (
    <div
      aria-hidden="true"
      className="fixed inset-0 flex flex-col items-center justify-center"
      style={{
        zIndex: 9999,
        backgroundColor: "#0a0a0a",
        transition: "opacity 0.7s ease",
        opacity: fadeOut ? 0 : 1,
        pointerEvents: fadeOut ? "none" : "auto",
      }}
    >
      {/* Dot-noise background — 8% opacity（トップページのLoaderと同じ質感） */}
      <div
        className="absolute inset-0"
        style={{
          opacity: 0.08,
          backgroundImage: "radial-gradient(rgba(255,255,255,1) 1px, transparent 1px)",
          backgroundSize: "3px 3px",
        }}
      />

      <div className="relative flex flex-col items-center gap-6">
        <p className="font-heading text-[clamp(1.2rem,6vw,3rem)] tracking-[0.3em] uppercase">
          {BRAND.split("").map((ch, i) => (
            <span
              key={i}
              style={{
                color: i < revealed ? "#ffffff" : "rgba(255,255,255,0.22)",
                transition: "color 0.3s ease",
              }}
            >
              {i < revealed ? ch : noise[i]}
            </span>
          ))}
        </p>

        <div className="w-[min(240px,60vw)] h-px bg-white/10 overflow-hidden">
          <div className="h-full bg-white/70" style={{ width: `${progress}%` }} />
        </div>

        <p className="font-body font-light text-[9px] tracking-[0.55em] text-white/40 uppercase tabular-nums">
          Loading {progress}%
        </p>
      </div>
    </div>
  );
}
