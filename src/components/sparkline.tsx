const HEIGHT = 100;

/** The shape of a trend, without axes. It starts at zero, so a small change does not look like a big one. */
export function Sparkline({ values }: { values: number[] }) {
  if (values.length < 2) return null;
  const highest = Math.max(...values, 1);
  const line = values.map((value, index) => `${index},${HEIGHT - (value / highest) * HEIGHT}`).join(" ");
  const lastIndex = values.length - 1;

  return (
    <svg
      aria-hidden
      viewBox={`0 0 ${lastIndex} ${HEIGHT}`}
      preserveAspectRatio="none"
      className="block h-10 w-full overflow-visible"
    >
      <polygon points={`0,${HEIGHT} ${line} ${lastIndex},${HEIGHT}`} className="fill-chart-1/10" />
      <polyline
        points={line}
        vectorEffect="non-scaling-stroke"
        strokeLinejoin="round"
        strokeLinecap="round"
        className="fill-none stroke-chart-1 stroke-[1.5]"
      />
    </svg>
  );
}
