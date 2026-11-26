"use client";

import { useEffect, useState } from "react";

function endOfDay(): number {
  const now = new Date();
  const target = new Date(now);
  target.setHours(23, 59, 59, 999);
  return target.getTime();
}

function split(ms: number) {
  const total = Math.max(0, Math.floor(ms / 1000));
  return {
    hours: Math.floor(total / 3600),
    minutes: Math.floor((total % 3600) / 60),
    seconds: total % 60,
  };
}

export function FlashCountdown() {
  const [remaining, setRemaining] = useState<number | null>(null);

  useEffect(() => {
    const tick = () => {
      const left = endOfDay() - Date.now();
      setRemaining(left > 0 ? left : 0);
    };
    tick();
    const timer = setInterval(tick, 1000);
    return () => clearInterval(timer);
  }, []);

  const parts = remaining == null ? null : split(remaining);
  const cells = [
    { label: "Hours", value: parts?.hours },
    { label: "Mins", value: parts?.minutes },
    { label: "Secs", value: parts?.seconds },
  ];

  return (
    <div className="flex items-center gap-2">
      <span className="hidden text-xs text-gray-500 sm:inline">Ends in</span>
      <div className="flex items-center gap-1">
        {cells.map((cell) => (
          <span
            key={cell.label}
            className="flex h-7 min-w-8 items-center justify-center rounded bg-ink px-1 text-xs font-bold tabular-nums text-white"
          >
            {cell.value == null ? "--" : String(cell.value).padStart(2, "0")}
          </span>
        ))}
      </div>
    </div>
  );
}
