import React from 'react';

export interface RoiSparklineProps {
  currentMonthly: number;
  projectedMonthly: number;
}

const MONTHS = ['M1', 'M2', 'M3', 'M4', 'M5', 'M6'] as const;
const RAMP = [0.08, 0.24, 0.46, 0.68, 0.88, 1] as const;

function formatCompactK(val: number): string {
  return `$${Math.round(val / 1000)}k`;
}

export function RoiSparkline({ currentMonthly, projectedMonthly }: RoiSparklineProps) {
  const safeBase = Math.max(1, currentMonthly);
  const safeTarget = Math.max(safeBase, projectedMonthly);
  const delta = safeTarget - safeBase;

  const points = RAMP.map((factor, idx) => {
    const val = safeBase + delta * factor;
    const x = 18 + idx * 64.8;
    const norm = delta > 0 ? (val - safeBase) / delta : 0;
    const y = 64 - norm * 48;
    return { x, y, month: MONTHS[idx] };
  });

  const polylinePoints = points.map((pt) => `${pt.x.toFixed(1)},${pt.y.toFixed(1)}`).join(' ');
  const areaPath = `M ${points[0].x.toFixed(1)} 72 L ${points
    .map((pt) => `${pt.x.toFixed(1)} ${pt.y.toFixed(1)}`)
    .join(' L ')} L ${points[points.length - 1].x.toFixed(1)} 72 Z`;

  return (
    <div className="roi__spark" aria-hidden="true">
      <div className="roi__spark-head">
        <span>6-month ramp trajectory</span>
        <span>
          {formatCompactK(safeBase)} → {formatCompactK(safeTarget)}/mo
        </span>
      </div>
      <div className="roi__spark-stage">
        <div className="roi__spark-scale">
          <span>{formatCompactK(safeTarget)}</span>
          <span>{formatCompactK(safeBase)}</span>
        </div>
        <div className="roi__spark-plot">
          <svg className="roi__spark-svg" viewBox="0 0 360 74">
            <defs>
              <linearGradient id="roi-area-grad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#95d489" stopOpacity="0.48" />
                <stop offset="100%" stopColor="#95d489" stopOpacity="0.03" />
              </linearGradient>
            </defs>
            <line x1="14" y1="64" x2="346" y2="64" className="roi__spark-base" />
            <line x1="14" y1="40" x2="346" y2="40" className="roi__spark-grid" />
            <line x1="14" y1="16" x2="346" y2="16" className="roi__spark-grid" />
            <path d={areaPath} fill="url(#roi-area-grad)" />
            <polyline points={polylinePoints} className="roi__spark-line" />
            {points.map((pt, idx) => (
              <circle
                key={pt.month}
                cx={pt.x}
                cy={pt.y}
                r={idx === points.length - 1 ? 4.8 : 3.5}
                className={idx === points.length - 1 ? 'roi__spark-node is-peak' : 'roi__spark-node'}
              />
            ))}
          </svg>
          <div className="roi__spark-months">
            {points.map((pt) => (
              <span
                key={pt.month}
                style={{ left: `${((pt.x / 360) * 100).toFixed(2)}%` }}
              >
                {pt.month}
              </span>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
