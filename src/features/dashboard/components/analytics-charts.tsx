"use client";

import { useId, type ReactNode } from "react";

import { cn } from "@/lib/utils";
import {
  formatCompactNumber,
  formatCurrency,
  type BarDatum,
  type DonutSegment,
  type TrendPoint,
} from "@/features/dashboard/utils/analytics";

interface ChartPanelProps {
  title: string;
  description?: string;
  action?: ReactNode;
  className?: string;
  children: ReactNode;
}

export function ChartPanel({
  title,
  description,
  action,
  className,
  children,
}: ChartPanelProps) {
  return (
    <section
      className={cn(
        "rounded-2xl border border-border bg-background p-5",
        className,
      )}
    >
      <div className="flex items-start justify-between gap-3">
        <div>
          <h3 className="text-base font-semibold text-foreground">{title}</h3>

          {description && (
            <p className="mt-1 text-xs text-muted-foreground">{description}</p>
          )}
        </div>

        {action}
      </div>

      <div className="mt-5">{children}</div>
    </section>
  );
}

function EmptyChart({ message }: { message: string }) {
  return (
    <div className="flex h-48 items-center justify-center rounded-xl border border-dashed border-border bg-secondary/20 px-4 text-center text-sm text-muted-foreground">
      {message}
    </div>
  );
}

interface TrendChartProps {
  data: TrendPoint[];
  valueFormatter?: (value: number) => string;
  emptyMessage?: string;
  color?: string;
  heightClass?: string;
}

function getNiceMax(value: number) {
  if (value <= 0) return 10;

  const magnitude = Math.pow(10, Math.floor(Math.log10(value)));
  const normalized = value / magnitude;
  const nice =
    normalized <= 1 ? 1 : normalized <= 2 ? 2 : normalized <= 5 ? 5 : 10;

  return nice * magnitude;
}

export function TrendChart({
  data,
  valueFormatter = formatCurrency,
  emptyMessage = "No data for the last 7 days yet.",
  color = "#12935C",
  heightClass = "h-auto",
}: TrendChartProps) {
  const gradientId = useId().replace(/:/g, "");
  const maxValue = Math.max(...data.map((point) => point.value), 0);

  if (data.length === 0 || maxValue <= 0) {
    return <EmptyChart message={emptyMessage} />;
  }

  const width = 640;
  const height = 240;
  const padding = { top: 16, right: 16, bottom: 34, left: 54 };
  const chartWidth = width - padding.left - padding.right;
  const chartHeight = height - padding.top - padding.bottom;
  const niceMax = getNiceMax(maxValue);
  const baseline = padding.top + chartHeight;

  const ticks = [0, 0.25, 0.5, 0.75, 1].map((ratio) => ({
    value: niceMax * ratio,
    y: padding.top + chartHeight - ratio * chartHeight,
  }));

  const points = data.map((point, index) => {
    const x =
      data.length === 1
        ? padding.left + chartWidth / 2
        : padding.left + (index / (data.length - 1)) * chartWidth;
    const y = baseline - (point.value / niceMax) * chartHeight;

    return { ...point, x, y };
  });

  const linePath = points
    .map(
      (point, index) =>
        `${index === 0 ? "M" : "L"} ${point.x.toFixed(1)} ${point.y.toFixed(1)}`,
    )
    .join(" ");

  const areaPath = `${linePath} L ${points[points.length - 1].x.toFixed(1)} ${baseline} L ${points[0].x.toFixed(1)} ${baseline} Z`;

  return (
    <svg
      viewBox={`0 0 ${width} ${height}`}
      className={cn("w-full overflow-visible text-muted-foreground", heightClass)}
      role="img"
      aria-label="Seven day trend chart"
    >
      <defs>
        <linearGradient id={gradientId} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={color} stopOpacity="0.3" />
          <stop offset="100%" stopColor={color} stopOpacity="0" />
        </linearGradient>
      </defs>

      {ticks.map((tick) => (
        <g key={tick.y}>
          <line
            x1={padding.left}
            x2={width - padding.right}
            y1={tick.y}
            y2={tick.y}
            stroke="currentColor"
            strokeOpacity="0.16"
            strokeDasharray="4 4"
          />

          <text
            x={padding.left - 10}
            y={tick.y + 4}
            textAnchor="end"
            fontSize="10"
            fill="currentColor"
          >
            {formatCompactNumber(tick.value)}
          </text>
        </g>
      ))}

      <path d={areaPath} fill={`url(#${gradientId})`} />
      <path
        d={linePath}
        fill="none"
        stroke={color}
        strokeWidth="2.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />

      {points.map((point) => (
        <g key={`${point.label}-${point.date || ""}`}>
          <circle
            cx={point.x}
            cy={point.y}
            r="4"
            fill={color}
            stroke="var(--background)"
            strokeWidth="2"
          >
            <title>{`${point.label}: ${valueFormatter(point.value)}`}</title>
          </circle>
        </g>
      ))}

      {points.map((point) => (
        <text
          key={`label-${point.label}-${point.date || ""}`}
          x={point.x}
          y={height - 10}
          textAnchor="middle"
          fontSize="10"
          fill="currentColor"
        >
          {point.label}
        </text>
      ))}
    </svg>
  );
}

interface DonutChartProps {
  segments: DonutSegment[];
  centerLabel?: string;
  formatValue?: (value: number) => string;
  emptyMessage?: string;
}

export function DonutChart({
  segments,
  centerLabel = "Total",
  formatValue = (value) => String(value),
  emptyMessage = "No data yet.",
}: DonutChartProps) {
  const visibleSegments = segments.filter((segment) => segment.value > 0);
  const total = visibleSegments.reduce(
    (sum, segment) => sum + segment.value,
    0,
  );

  if (total <= 0) {
    return <EmptyChart message={emptyMessage} />;
  }

  const radius = 56;
  const circumference = 2 * Math.PI * radius;
  const segmentsWithOffsets = visibleSegments.map((segment, index) => {
    const segmentLength = (segment.value / total) * circumference;
    const offset = visibleSegments
      .slice(0, index)
      .reduce(
        (sum, previous) =>
          sum + (previous.value / total) * circumference,
        0,
      );

    return {
      ...segment,
      segmentLength,
      dashOffset: -offset,
    };
  });

  return (
    <div className="flex flex-col items-center gap-6 sm:flex-row">
      <div className="relative size-40 shrink-0">
        <svg viewBox="0 0 160 160" className="size-full -rotate-90">
          <circle
            cx="80"
            cy="80"
            r={radius}
            fill="none"
            stroke="var(--muted)"
            strokeWidth="18"
          />

          {segmentsWithOffsets.map((segment) => {
            return (
              <circle
                key={segment.label}
                cx="80"
                cy="80"
                r={radius}
                fill="none"
                stroke={segment.color}
                strokeWidth="18"
                strokeDasharray={`${segment.segmentLength} ${circumference - segment.segmentLength}`}
                strokeDashoffset={segment.dashOffset}
              >
                <title>{`${segment.label}: ${formatValue(segment.value)}`}</title>
              </circle>
            );
          })}
        </svg>

        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span className="text-2xl font-bold text-foreground">
            {formatValue(total)}
          </span>
          <span className="text-[10px] font-medium uppercase tracking-wide text-muted-foreground">
            {centerLabel}
          </span>
        </div>
      </div>

      <ul className="w-full space-y-2.5">
        {visibleSegments.map((segment) => {
          const percentage = Math.round((segment.value / total) * 100);

          return (
            <li
              key={segment.label}
              className="flex items-center justify-between gap-3 text-sm"
            >
              <span className="flex min-w-0 items-center gap-2">
                <span
                  className="size-2.5 shrink-0 rounded-full"
                  style={{ backgroundColor: segment.color }}
                />
                <span className="truncate text-muted-foreground">
                  {segment.label}
                </span>
              </span>

              <span className="shrink-0 text-xs font-semibold text-foreground">
                {formatValue(segment.value)}
                <span className="ml-1 font-normal text-muted-foreground">
                  ({percentage}%)
                </span>
              </span>
            </li>
          );
        })}
      </ul>
    </div>
  );
}

interface HorizontalBarChartProps {
  data: BarDatum[];
  formatValue?: (value: number) => string;
  color?: string;
  emptyMessage?: string;
}

export function HorizontalBarChart({
  data,
  formatValue = (value) => String(value),
  color = "#12935C",
  emptyMessage = "No data yet.",
}: HorizontalBarChartProps) {
  const maxValue = Math.max(...data.map((item) => item.value), 0);

  if (data.length === 0 || maxValue <= 0) {
    return <EmptyChart message={emptyMessage} />;
  }

  return (
    <div className="space-y-4">
      {data.map((item) => {
        const widthPercentage = Math.max(4, (item.value / maxValue) * 100);

        return (
          <div key={item.label} className="space-y-1.5">
            <div className="flex items-center justify-between gap-3 text-sm">
              <span className="truncate font-medium text-foreground">
                {item.label}
              </span>

              <span className="shrink-0 text-xs font-semibold text-muted-foreground">
                {formatValue(item.value)}
                {item.secondary ? ` · ${item.secondary}` : ""}
              </span>
            </div>

            <div className="h-2.5 overflow-hidden rounded-full bg-secondary">
              <div
                className="h-full rounded-full transition-all duration-500"
                style={{
                  width: `${widthPercentage}%`,
                  backgroundColor: color,
                }}
              />
            </div>
          </div>
        );
      })}
    </div>
  );
}
