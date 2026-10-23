import type { CSSProperties } from "react";
import type { Remaining } from "../lib/time";

type Ring = {
  key: string;
  label: string;
  value: number;
  progress: number;
  color: string;
  radius: number;
};

type OrbitProps = {
  remaining: Remaining;
  title: string;
};

const CENTER = 280;
const TAU = Math.PI * 2;

export default function Orbit({ remaining, title }: OrbitProps) {
  const rings: Ring[] = [
    {
      key: "days",
      label: "days",
      value: remaining.days,
      progress: remaining.dayProgress,
      color: "var(--amber)",
      radius: 246,
    },
    {
      key: "hours",
      label: "hours",
      value: remaining.hours,
      progress: remaining.hourProgress,
      color: "var(--coral)",
      radius: 204,
    },
    {
      key: "minutes",
      label: "minutes",
      value: remaining.minutes,
      progress: remaining.minuteProgress,
      color: "var(--mint)",
      radius: 162,
    },
    {
      key: "seconds",
      label: "seconds",
      value: remaining.seconds,
      progress: remaining.secondProgress,
      color: "var(--blue)",
      radius: 120,
    },
  ];

  const ringSummary = remaining.past
    ? `${title} has already passed.`
    : `${remaining.days} days, ${remaining.hours} hours, ${remaining.minutes} minutes and ${remaining.seconds} seconds remaining until ${title}.`;

  return (
    <svg
      className="orbit-svg"
      viewBox="0 0 560 560"
      role="img"
      aria-label={ringSummary}
    >
      <defs>
        <filter id="ring-glow" x="-30%" y="-30%" width="160%" height="160%">
          <feGaussianBlur stdDeviation="3.5" result="blur" />
          <feMerge>
            <feMergeNode in="blur" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
      </defs>

      <circle
        cx={CENTER}
        cy={CENTER}
        r="290"
        fill="none"
        stroke="var(--orbit-line)"
        strokeDasharray="1 11"
        strokeLinecap="round"
      />

      {Array.from({ length: 12 }, (_, index) => {
        const angle = -Math.PI / 2 + (index * TAU) / 12;
        const inner = 272;
        const outer = 280;
        return (
          <line
            key={`tick-${index}`}
            x1={CENTER + Math.cos(angle) * inner}
            y1={CENTER + Math.sin(angle) * inner}
            x2={CENTER + Math.cos(angle) * outer}
            y2={CENTER + Math.sin(angle) * outer}
            stroke="var(--orbit-line)"
            strokeWidth="1"
          />
        );
      })}

      {rings.map((ring) => {
        const circumference = TAU * ring.radius;
        const offset = circumference * (1 - ring.progress);
        const dotAngle = -Math.PI / 2 + TAU * ring.progress;
        const dotX = CENTER + Math.cos(dotAngle) * ring.radius;
        const dotY = CENTER + Math.sin(dotAngle) * ring.radius;
        const style = { "--ring-color": ring.color } as CSSProperties;

        return (
          <g key={ring.key} style={style}>
            <circle
              cx={CENTER}
              cy={CENTER}
              r={ring.radius}
              className="ring-track"
            />
            <circle
              cx={CENTER}
              cy={CENTER}
              r={ring.radius}
              className="ring-progress"
              strokeDasharray={circumference}
              strokeDashoffset={offset}
              transform={`rotate(-90 ${CENTER} ${CENTER})`}
            />
            {!remaining.past && (
              <circle
                cx={dotX}
                cy={dotY}
                r="4.5"
                className="ring-dot"
                filter="url(#ring-glow)"
              />
            )}
          </g>
        );
      })}

      <text
        x={CENTER}
        y={CENTER - 30}
        className="orbit-days"
        textAnchor="middle"
      >
        {remaining.past ? "0" : remaining.totalDays.toLocaleString("en-US")}
      </text>
      <text
        x={CENTER}
        y={CENTER + 6}
        className="orbit-days-label"
        textAnchor="middle"
      >
        {remaining.past ? "DATE PASSED" : "DAYS REMAINING"}
      </text>
      <text
        x={CENTER}
        y={CENTER + 42}
        className="orbit-breakdown"
        textAnchor="middle"
      >
        {remaining.past
          ? "Set a new date below"
          : `${remaining.years}y · ${remaining.days}d · ${remaining.hours}h · ${remaining.minutes}m`}
      </text>
      <text
        x={CENTER}
        y={CENTER + 76}
        className="orbit-seconds"
        textAnchor="middle"
      >
        {remaining.past ? "—" : `:${String(remaining.seconds).padStart(2, "0")}`}
      </text>
    </svg>
  );
}
