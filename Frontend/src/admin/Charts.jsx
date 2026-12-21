import { useState } from "react";

// Round the charts upper bound to a readable tick interval
const niceMax = (value) => {
  if (value <= 40) return Math.max(4, Math.ceil(value / 4) * 4); // whole-number ticks
  const pow = 10 ** Math.floor(Math.log10(value));
  const step = [1, 2, 2.5, 5, 10].find((s) => s * pow >= value / 4) * pow;
  return Math.ceil(value / step) * step;
};

// Format date-only values consistently in UTC
const shortDate = (iso) => new Date(`${iso}T00:00:00Z`).toLocaleDateString("en-US", { month: "short", day: "numeric", timeZone: "UTC" });

/* Multi-line chart. data: [{ date, ...values }]   series: [{ key, label, color }] */
export function LineChart({ data, series, height = 230 }) {
  const [hover, setHover] = useState(null);
  // Define the SVG dimensions and plotting area
  const W = 640;
  const H = height;
  const pad = { l: 34, r: 12, t: 14, b: 26 };
  const innerW = W - pad.l - pad.r;
  const innerH = H - pad.t - pad.b;

  // Scale values and dates into the charts plotting area
  const max = niceMax(Math.max(1, ...data.flatMap((row) => series.map((s) => row[s.key] || 0))));
  const x = (i) => pad.l + (data.length <= 1 ? innerW / 2 : (i / (data.length - 1)) * innerW);
  const y = (v) => pad.t + innerH - (v / max) * innerH;
  const ticks = [0, 0.25, 0.5, 0.75, 1].map((t) => Math.round(max * t * 100) / 100);

  // Map the pointer's horizontal position to the nearest data point
  const onMove = (event) => {
    const box = event.currentTarget.getBoundingClientRect();
    const px = ((event.clientX - box.left) / box.width) * W;
    const i = Math.round(((px - pad.l) / innerW) * (data.length - 1));
    setHover(Math.min(data.length - 1, Math.max(0, i)));
  };

  const labelIdx = [0, Math.floor((data.length - 1) / 2), data.length - 1];
  const active = hover !== null ? data[hover] : null;

  return (
    <div className="chart">
      <div className="chart__legend">
        {series.map((s) => (
          <span key={s.key}>
            <i style={{ background: s.color }} /> {s.label}
          </span>
        ))}
      </div>
      <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={series.map((s) => s.label).join(", ")} onMouseMove={onMove} onMouseLeave={() => setHover(null)}>
        {/* Draw horizontal grid lines and value labels */}
        {ticks.map((t) => (
          <g key={t}>
            <line x1={pad.l} x2={W - pad.r} y1={y(t)} y2={y(t)} className="chart__grid" />
            <text x={pad.l - 6} y={y(t) + 4} textAnchor="end" className="chart__axis">
              {Number.isInteger(t) ? t : t.toFixed(1)}
            </text>
          </g>
        ))}
        {labelIdx.map((i) => (
          <text key={i} x={x(i)} y={H - 6} textAnchor={i === 0 ? "start" : i === data.length - 1 ? "end" : "middle"} className="chart__axis">
            {shortDate(data[i].date)}
          </text>
        ))}
        {/* Plot each series and shade the area beneath the first one */}
        {series.map((s, si) => {
          const line = data.map((row, i) => `${i ? "L" : "M"}${x(i).toFixed(1)},${y(row[s.key] || 0).toFixed(1)}`).join(" ");
          return (
            <g key={s.key}>
              {si === 0 && <path d={`${line} L${x(data.length - 1)},${y(0)} L${x(0)},${y(0)} Z`} fill={s.color} opacity="0.1" />}
              <path d={line} fill="none" stroke={s.color} strokeWidth="2.2" strokeLinejoin="round" strokeLinecap="round" />
            </g>
          );
        })}
        {/* Highlight the hovered date and its values across all series */}
        {hover !== null && (
          <g>
            <line x1={x(hover)} x2={x(hover)} y1={pad.t} y2={pad.t + innerH} className="chart__cursor" />
            {series.map((s) => (
              <circle key={s.key} cx={x(hover)} cy={y(active[s.key] || 0)} r="4" fill="#fff" stroke={s.color} strokeWidth="2" />
            ))}
          </g>
        )}
      </svg>
      {/* Show the selected dates values or a hint when nothing is selected */}
      <p className="chart__readout" aria-live="polite">
        {active ? (
          <>
            <strong>{shortDate(active.date)}</strong>
            {series.map((s) => (
              <span key={s.key}>
                <i style={{ background: s.color }} /> {s.label}: <b>{active[s.key] || 0}</b>
              </span>
            ))}
          </>
        ) : (
          "Hover the chart for daily numbers."
        )}
      </p>
    </div>
  );
}

/* Horizontal bars. items: [{ label, value, note }] */
export function BarList({ items, color = "var(--blue)" }) {
  // Normalize every bar against the largest value in the list
  const max = Math.max(1, ...items.map((item) => item.value));
  if (!items.length) return <p className="muted">Nothing to show yet.</p>;
  return (
    <ul className="bars">
      {items.map((item) => (
        <li key={item.label}>
          <div className="bars__label">
            <span>{item.label}</span>
            <b>{item.note ?? item.value}</b>
          </div>
          <div className="bars__track">
            <div className="bars__fill" style={{ width: `${(item.value / max) * 100}%`, background: color }} />
          </div>
        </li>
      ))}
    </ul>
  );
}

export function Pagination({ page, pages, onChange }) {
  // Hide paging controls when all results fit on one page
  if (pages <= 1) return null;
  return (
    <div className="pager">
      <button type="button" className="btn btn--ghost btn--sm" disabled={page <= 1} onClick={() => onChange(page - 1)}>
        Previous
      </button>
      <span>
        Page {page} of {pages}
      </span>
      <button type="button" className="btn btn--ghost btn--sm" disabled={page >= pages} onClick={() => onChange(page + 1)}>
        Next
      </button>
    </div>
  );
}
