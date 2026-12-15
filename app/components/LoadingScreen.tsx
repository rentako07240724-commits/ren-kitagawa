"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";

const DURATION = 2000; // 読み込み演出の長さ（ms）

// REN KITAGAWA ロゴ（RENKITAGAWAロゴのみ白.pdf から）
function Logo({ className, style }: { className?: string; style?: CSSProperties }) {
  return (
    <svg
      viewBox="59.6 67.6 30.3 11.3"
      xmlns="http://www.w3.org/2000/svg"
      fill="currentColor"
      className={className}
      style={style}
      aria-hidden="true"
    >
    <path d="M 84.76 74.62 C 82.93 74.57 82.80 72.99 82.80 72.99 L 82.80 71.35 L 86.45 71.35 L 86.45 72.82 C 86.45 72.82 86.59 74.66 84.76 74.62 M 74.74 75.24 L 71.04 75.24 L 69.17 74.14 L 74.72 71.35 L 79.69 71.35 L 79.69 73.03 Z M 89.55 73.03 L 89.55 67.96 L 73.81 67.96 L 65.93 72.05 L 59.91 68.23 L 59.91 71.93 L 65.43 75.24 L 59.91 75.24 L 59.91 78.62 L 74.74 78.63 L 80.47 75.87 C 81.99 78.27 85 77.92 85 77.92 C 89.94 77.82 89.55 73.03 89.55 73.03 " />
    <path fill="none" stroke="currentColor" strokeWidth={0.25} strokeMiterlimit={10} transform="matrix(0.99494, 0, 0, -0.99494, 84.763848, 74.624211)" d="M 0.00 -0.00 C -1.83 0.04 -1.97 1.64 -1.97 1.64 L -1.97 3.28 L 1.69 3.28 L 1.69 1.80 C 1.69 1.80 1.83 -0.04 0.00 -0.00 Z M -10.07 -0.62 L -13.78 -0.62 L -15.66 0.48 L -10.08 3.28 L -5.09 3.28 L -5.09 1.60 Z M 4.81 1.60 L 4.81 6.68 L -11.00 6.68 L -18.92 2.58 L -24.97 6.42 L -24.97 2.70 L -19.42 -0.62 L -24.97 -0.62 L -24.97 -4.02 L -10.07 -4.02 L -4.31 -1.25 C -2.78 -3.66 0.23 -3.32 0.23 -3.32 C 5.20 -3.21 4.81 1.60 4.81 1.60 Z M 4.81 1.60 " />
    </svg>
  );
}

export default function LoadingScreen() {
  const [visible, setVisible] = useState(true);
  const [fadeOut, setFadeOut] = useState(false);
  const [progress, setProgress] = useState(0);
  const startRef = useRef<number | null>(null);

  useEffect(() => {
    // 同じセッションで一度見たら表示しない
    if (sessionStorage.getItem("loaded")) {
      setVisible(false);
      return;
    }

    let animId = 0;
    const timers: ReturnType<typeof setTimeout>[] = [];

    const tick = (ts: number) => {
      if (startRef.current === null) startRef.current = ts;
      const t = Math.min(1, (ts - startRef.current) / DURATION);
      const eased = 1 - Math.pow(1 - t, 3);
      setProgress(Math.round(eased * 100));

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

      <div className="relative flex flex-col items-center gap-8">
        {/* ロゴ：薄いロゴの上に、白いロゴが左から現れる（控えめなサイズ） */}
        <div className="relative w-[clamp(84px,18vw,140px)]">
          <Logo className="block w-full h-auto text-white/10" />
          <Logo
            className="absolute inset-0 block w-full h-auto text-white/80"
            style={{ clipPath: `inset(0 ${100 - progress}% 0 0)` }}
          />
        </div>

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
