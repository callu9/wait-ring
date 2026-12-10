import type { ReactNode } from "react";

/** 대기열 진행을 보여 주는 링. progress 는 0~1. */
export function Ring({ children, label, progress, size = 168 }: { children: ReactNode; label: string; progress: number; size?: number }) {
  const stroke = 12;
  const radius = (size - stroke) / 2;
  const circumference = 2 * Math.PI * radius;
  const clamped = Math.min(1, Math.max(0, progress));

  return (
    <div aria-label={label} className="relative grid place-items-center" role="img" style={{ height: size, width: size }}>
      <svg aria-hidden="true" className="absolute inset-0 -rotate-90" height={size} width={size}>
        <circle cx={size / 2} cy={size / 2} fill="none" r={radius} stroke="rgba(255,255,255,0.14)" strokeWidth={stroke} />
        <circle
          className="transition-[stroke-dashoffset] duration-500"
          cx={size / 2}
          cy={size / 2}
          fill="none"
          r={radius}
          stroke="var(--color-brand)"
          strokeDasharray={circumference}
          strokeDashoffset={circumference * (1 - clamped)}
          strokeLinecap="round"
          strokeWidth={stroke}
        />
      </svg>
      <div className="relative text-center">{children}</div>
    </div>
  );
}
