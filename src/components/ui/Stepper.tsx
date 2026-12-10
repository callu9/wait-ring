import { Icon } from "./Icon";

export function Stepper({
  hint,
  label,
  max,
  min,
  onChange,
  value,
}: {
  label: string;
  hint?: string;
  min: number;
  max: number;
  onChange: (value: number) => void;
  value: number;
}) {
  const buttonClass =
    "grid size-11 place-items-center rounded-full bg-fill text-ink transition-colors hover:bg-line disabled:text-muted disabled:opacity-40";

  return (
    <div className="flex min-h-14 items-center justify-between gap-3">
      <div>
        <p className="font-bold text-ink">{label}</p>
        {hint && <p className="text-sm text-muted">{hint}</p>}
      </div>
      <div className="flex items-center gap-2">
        <button aria-label={`${label} 줄이기`} className={buttonClass} disabled={value <= min} onClick={() => onChange(value - 1)} type="button">
          <Icon className="size-4" name="minus" />
        </button>
        <output aria-label={`${label} 인원`} className="w-8 text-center text-lg font-bold tabular-nums text-ink">
          {value}
        </output>
        <button aria-label={`${label} 늘리기`} className={buttonClass} disabled={value >= max} onClick={() => onChange(value + 1)} type="button">
          <Icon className="size-4" name="plus" />
        </button>
      </div>
    </div>
  );
}
