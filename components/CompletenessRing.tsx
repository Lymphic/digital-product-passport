import type { CSSProperties } from "react";

import { clampPercent } from "@/lib/format";

interface CompletenessRingProps {
  value: number;
  size?: number;
  strokeWidth?: number;
  className?: string;
}

export function CompletenessRing({
  value,
  size = 168,
  strokeWidth = 10,
  className,
}: CompletenessRingProps) {
  const percent = clampPercent(value);
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const dashOffset = circumference - (percent / 100) * circumference;
  const numberSize = Math.round(size * 0.27);
  const unitSize = Math.round(size * 0.125);
  const ringStyle = {
    "--ring-circumference": `${circumference}px`,
    "--ring-offset": `${dashOffset}px`,
  } as CSSProperties;

  return (
    <svg
      aria-label={`Заполненность паспорта ${percent} процентов`}
      className={`ring ${className ?? ""}`.trim()}
      height={size}
      role="img"
      viewBox={`0 0 ${size} ${size}`}
      width={size}
    >
      <circle
        className="ring__track"
        cx={size / 2}
        cy={size / 2}
        fill="none"
        r={radius}
        strokeWidth={strokeWidth}
      />
      <circle
        className="ring__value"
        cx={size / 2}
        cy={size / 2}
        fill="none"
        r={radius}
        strokeDasharray={circumference}
        strokeDashoffset={dashOffset}
        strokeLinecap="round"
        strokeWidth={strokeWidth}
        style={ringStyle}
        transform={`rotate(-90 ${size / 2} ${size / 2})`}
      />
      <text
        className="ring__number"
        dominantBaseline="central"
        style={{ fontSize: numberSize }}
        textAnchor="middle"
        x="50%"
        y="52%"
      >
        {percent}
        <tspan className="ring__unit" dx="1" style={{ fontSize: unitSize }}>
          %
        </tspan>
      </text>
    </svg>
  );
}
