"use client";

type Verdict = "BUY" | "WAIT" | "SKIP";

const VERDICT_CONFIG: Record<
  Verdict,
  { label: string; color: string; rotate: string }
> = {
  BUY: { label: "BUY", color: "var(--buy)", rotate: "-3deg" },
  WAIT: { label: "WAIT", color: "var(--wait)", rotate: "2deg" },
  SKIP: { label: "SKIP", color: "var(--skip)", rotate: "-2deg" },
};

export default function VerdictStamp({ verdict }: { verdict: Verdict }) {
  const config = VERDICT_CONFIG[verdict];

  return (
    <div
      className="inline-flex items-center justify-center select-none"
      style={{
        transform: `rotate(${config.rotate})`,
      }}
      aria-hidden="false"
      role="img"
      aria-label={`Verdict: ${config.label}`}
    >
      <span
        className="font-mono font-extrabold tracking-[0.15em] text-2xl sm:text-3xl px-5 py-2 border-[3px] rounded-sm"
        style={{
          color: config.color,
          borderColor: config.color,
          textShadow: `0 0 0.5px ${config.color}`,
          boxShadow: `inset 0 0 0 1px ${config.color}33`,
        }}
      >
        {config.label}
      </span>
    </div>
  );
}
