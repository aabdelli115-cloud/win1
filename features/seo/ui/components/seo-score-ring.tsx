"use client";

type SeoScoreRingProps = {
  score: number;
  label: string;
  size?: "sm" | "lg";
};

export function SeoScoreRing({ score, label, size = "sm" }: SeoScoreRingProps) {
  const radius = size === "lg" ? 54 : 36;
  const stroke = size === "lg" ? 8 : 6;
  const normalizedRadius = radius - stroke;
  const circumference = normalizedRadius * 2 * Math.PI;
  const strokeDashoffset = circumference - (score / 100) * circumference;

  const color =
    score >= 80 ? "text-success" : score >= 50 ? "text-amber-500" : "text-destructive";

  const dimension = radius * 2;

  return (
    <div className="flex flex-col items-center gap-2">
      <div className="relative" style={{ width: dimension, height: dimension }}>
        <svg
          width={dimension}
          height={dimension}
          className="-rotate-90"
          aria-hidden
        >
          <circle
            stroke="currentColor"
            className="text-muted/30"
            fill="transparent"
            strokeWidth={stroke}
            r={normalizedRadius}
            cx={radius}
            cy={radius}
          />
          <circle
            stroke="currentColor"
            className={color}
            fill="transparent"
            strokeWidth={stroke}
            strokeLinecap="round"
            strokeDasharray={`${circumference} ${circumference}`}
            style={{ strokeDashoffset }}
            r={normalizedRadius}
            cx={radius}
            cy={radius}
          />
        </svg>
        <span
          className={`absolute inset-0 flex items-center justify-center font-bold ${size === "lg" ? "text-2xl" : "text-lg"} ${color}`}
        >
          {score}
        </span>
      </div>
      <span className="text-center text-xs font-medium text-muted-foreground">
        {label}
      </span>
    </div>
  );
}
