import { useId, type ReactElement } from 'react';
import { Surface } from '../Surface/Surface';
import './MetricSparkCard.css';

export type MetricTrend = 'up' | 'down' | 'neutral';

export interface MetricSparkCardProps {
  label: string;
  value: string | number;
  unit?: string;
  delta?: string;
  trend?: MetricTrend;
  series: readonly number[];
}

function buildSparkPath(
  series: readonly number[],
  width: number,
  height: number,
): { line: string; area: string } {
  if (series.length < 2) {
    const midY = height / 2;
    return {
      line: `M 0 ${midY} L ${width} ${midY}`,
      area: `M 0 ${midY} L ${width} ${midY} L ${width} ${height} L 0 ${height} Z`,
    };
  }

  const min = Math.min(...series);
  const max = Math.max(...series);
  const span = max - min || 1;
  const padY = 4;
  const innerH = height - padY * 2;

  const points = series.map((val, idx) => {
    const x = (idx / (series.length - 1)) * width;
    const y = padY + innerH - ((val - min) / span) * innerH;
    return { x, y };
  });

  const line = points
    .map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x.toFixed(2)} ${p.y.toFixed(2)}`)
    .join(' ');
  const area = `${line} L ${width} ${height} L 0 ${height} Z`;

  return { line, area };
}

export function MetricSparkCard({
  label,
  value,
  unit,
  delta,
  trend = 'neutral',
  series,
}: MetricSparkCardProps): ReactElement {
  const gradId = useId();
  const width = 200;
  const height = 44;
  const { line, area } = buildSparkPath(series, width, height);

  return (
    <Surface tone="L2" padding="md" className="nc-metric-card">
      <div className="nc-metric-header">
        <span className="nc-metric-label">{label}</span>
        {delta && (
          <span className="nc-metric-delta" data-trend={trend}>
            {delta}
          </span>
        )}
      </div>

      <div className="nc-metric-value-row">
        <span className="nc-metric-value">{value}</span>
        {unit && <span className="nc-metric-unit">{unit}</span>}
      </div>

      <svg
        className="nc-metric-spark"
        viewBox={`0 0 ${width} ${height}`}
        preserveAspectRatio="none"
        aria-hidden="true"
      >
        <defs>
          <linearGradient id={gradId} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="var(--color-brand-primary)" stopOpacity="0.24" />
            <stop offset="100%" stopColor="var(--color-brand-primary)" stopOpacity="0" />
          </linearGradient>
        </defs>
        <path d={area} fill={`url(#${gradId})`} />
        <path
          d={line}
          fill="none"
          stroke="var(--color-brand-primary)"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          vectorEffect="non-scaling-stroke"
        />
      </svg>
    </Surface>
  );
}
