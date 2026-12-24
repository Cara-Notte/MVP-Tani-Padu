import { useEffect, useRef, useState } from "react";

const height = 260;
const pad = { top: 16, right: 16, bottom: 30, left: 74 };

function niceStep(range) {
  const rough = range / 3;
  const power = 10 ** Math.floor(Math.log10(rough));
  return [1, 2, 5, 10].map((factor) => factor * power).find((step) => step >= rough);
}

/** The latest price. Its ring pulses while the figures are updating. */
function LiveDot({ cx, cy, r, live }) {
  return (
    <>
      {live ? <circle className="live-ring" cx={cx} cy={cy} r={r} /> : null}
      <circle className={`live-dot ${live ? "is-live" : ""}`} cx={cx} cy={cy} r={r} />
    </>
  );
}

export function LineChart({ series, format, label, direction = "flat", live = false }) {
  const wrapRef = useRef(null);
  const [width, setWidth] = useState(600);
  const [active, setActive] = useState(null);

  useEffect(() => {
    const observer = new ResizeObserver(([entry]) => setWidth(Math.max(260, entry.contentRect.width)));
    observer.observe(wrapRef.current);
    return () => observer.disconnect();
  }, []);

  const last = series.length - 1;
  const low = Math.min(...series);
  const high = Math.max(...series);
  const step = niceStep(Math.max(high - low, high * 0.02, 1));
  const min = Math.floor(low / step) * step;
  const max = Math.max(min + step, Math.ceil(high / step) * step);
  const ticks = Array.from({ length: Math.round((max - min) / step) + 1 }, (_, index) => min + index * step);

  const x = (index) => pad.left + (index / Math.max(1, last)) * (width - pad.left - pad.right);
  const y = (value) => height - pad.bottom - ((value - min) / (max - min)) * (height - pad.top - pad.bottom);
  const line = series
    .map((value, index) => `${index ? "L" : "M"}${x(index).toFixed(1)} ${y(value).toFixed(1)}`)
    .join("");
  const describe = (index) => (index === last ? "Sekarang" : `${last - index} pembaruan lalu`);

  const handleMove = (event) => {
    const box = wrapRef.current.getBoundingClientRect();
    const ratio = (event.clientX - box.left - pad.left) / (width - pad.left - pad.right);
    setActive(Math.min(last, Math.max(0, Math.round(ratio * last))));
  };

  const handleKey = (event) => {
    const move = { ArrowLeft: -1, ArrowRight: 1 }[event.key];
    if (!move) return;
    event.preventDefault();
    setActive((current) => Math.min(last, Math.max(0, (current ?? last) + move)));
  };

  const point = active ?? last;

  return (
    <div
      className={`line-chart trend-${direction}`}
      ref={wrapRef}
      tabIndex={0}
      role="slider"
      aria-label={`${label}. Gunakan panah kiri dan kanan untuk membaca nilai.`}
      aria-valuemin={0}
      aria-valuemax={last}
      aria-valuenow={point}
      aria-valuetext={`${describe(point)}: ${format(series[point])}`}
      onPointerMove={handleMove}
      onPointerDown={handleMove}
      onPointerLeave={() => setActive(null)}
      onBlur={() => setActive(null)}
      onKeyDown={handleKey}
    >
      <svg width={width} height={height} aria-hidden="true">
        {ticks.map((tick) => (
          <g key={tick}>
            <line className="chart-grid" x1={pad.left} x2={width - pad.right} y1={y(tick)} y2={y(tick)} />
            <text x={pad.left - 10} y={y(tick) + 4} textAnchor="end">
              {format(tick)}
            </text>
          </g>
        ))}
        <text x={pad.left} y={height - 6}>
          {last} pembaruan lalu
        </text>
        <text x={width - pad.right} y={height - 6} textAnchor="end">
          Sekarang
        </text>
        {active === null ? null : (
          <line className="chart-cursor" x1={x(point)} x2={x(point)} y1={pad.top} y2={height - pad.bottom} />
        )}
        <path className="chart-line" d={line} />
        <LiveDot cx={x(last)} cy={y(series[last])} r={5} live={live} />
        {active === null || point === last ? null : (
          <circle className="live-dot" cx={x(point)} cy={y(series[point])} r="5" />
        )}
      </svg>
      {active === null ? null : (
        <div
          className="chart-tip"
          style={{
            left: Math.min(width - 84, Math.max(84, x(point))),
            top: Math.max(0, y(series[point]) - 68)
          }}
        >
          <strong>{format(series[point])}</strong>
          <span>{describe(point)}</span>
        </div>
      )}
    </div>
  );
}

export function Sparkline({ series, direction = "flat", live = false }) {
  const low = Math.min(...series);
  const high = Math.max(...series);
  // Small wobbles stay small: without a minimum range, a 0.5% change would look like a crash.
  const range = Math.max(high - low, high * 0.03, 1);
  const middle = (low + high) / 2;
  const points = series.map((value, index) => [
    4 + (index / Math.max(1, series.length - 1)) * 82,
    16 - ((value - middle) / range) * 20
  ]);
  const [lastX, lastY] = points.at(-1);

  return (
    <svg
      className={`sparkline trend-${direction}`}
      width="98"
      height="32"
      viewBox="0 0 98 32"
      aria-hidden="true"
    >
      <polyline points={points.map((point) => point.map((n) => n.toFixed(1)).join(",")).join(" ")} />
      <LiveDot cx={lastX} cy={lastY} r={3.5} live={live} />
    </svg>
  );
}
