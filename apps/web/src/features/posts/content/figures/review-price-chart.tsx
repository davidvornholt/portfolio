import type { ReactNode } from 'react';
import {
  lowEffort,
  partialRuns,
  type ReviewKey,
  reviewBenchmark,
  seriousBugs,
} from './review-benchmark-data';

const mostDollars = 20;
const dollarStep = 5;
const dollarMarks = Array.from(
  { length: mostDollars / dollarStep + 1 },
  (_, step) => step * dollarStep,
);
const percent = 100;
const shareStep = 25;
const shareMarks = Array.from(
  { length: percent / shareStep + 1 },
  (_, step) => step * shareStep,
);
// Sizes and distances, as multiples of the font size.
const pointSize = 0.75;
const markLine = 1.5;
const axisTitleLine = 2.9;

type Geometry = Readonly<{
  size: 'medium' | 'narrow';
  width: number;
  height: number;
  left: number;
  right: number;
  top: number;
  bottom: number;
  font: number;
}>;

// The chart is drawn twice, because text in a drawing shrinks with it.
const medium: Geometry = {
  size: 'medium',
  width: 640,
  height: 400,
  left: 52,
  right: 16,
  top: 28,
  bottom: 52,
  font: 15,
};

const narrow: Geometry = {
  size: 'narrow',
  width: 330,
  height: 340,
  left: 44,
  right: 12,
  top: 24,
  bottom: 46,
  font: 13,
};

const shownAt = {
  narrow: 'block h-auto w-full @min-[30rem]:hidden',
  medium: 'hidden h-auto w-full @min-[30rem]:block',
} as const;

type Label = Readonly<{
  text: string;
  /** Distances from the point, as multiples of the font size. */
  x: number;
  y: number;
  anchor: 'start' | 'middle' | 'end';
}>;

type PartialKey = (typeof partialRuns)[number]['key'];
type PointKey = ReviewKey | typeof lowEffort.key | PartialKey;

type Point = Readonly<{
  key: PointKey;
  dollars: number;
  /** The serious bugs it fixed, in percent of those it could have fixed. */
  share: number;
  /** It ran on only some of the changes. */
  partial: boolean;
}>;

const points: ReadonlyArray<Point> = [
  ...[...reviewBenchmark, lowEffort].map((way) => ({
    key: way.key,
    dollars: way.dollars,
    share: (way.fixed / seriousBugs) * percent,
    partial: false,
  })),
  ...partialRuns.map((run) => ({
    key: run.key,
    dollars: run.dollars,
    share: (run.bugs / run.known) * percent,
    partial: true,
  })),
];

const labels: Readonly<Record<PointKey, Label>> = {
  low: { text: 'Low', x: -0.9, y: 0.35, anchor: 'end' },
  'review-fix': { text: 'review-fix', x: 0.9, y: 0.35, anchor: 'start' },
  medium: { text: 'Medium effort', x: -0.4, y: -0.9, anchor: 'start' },
  'medium-fixes-only': {
    text: 'Fixes only',
    x: -0.9,
    y: 0.35,
    anchor: 'end',
  },
  high: { text: 'High', x: 0, y: -0.9, anchor: 'middle' },
  xhigh: { text: 'Extra-high', x: 2.3, y: 2.1, anchor: 'end' },
  'greptile-plus': {
    text: 'Greptile Plus',
    x: 0.9,
    y: 0.35,
    anchor: 'start',
  },
  'greptile-apex': {
    text: 'Greptile Apex',
    x: 0.9,
    y: 0.35,
    anchor: 'start',
  },
  'greptile-base': {
    text: 'Greptile Base',
    x: 0.9,
    y: 0.35,
    anchor: 'start',
  },
};

const effortKeys: ReadonlyArray<PointKey> = ['low', 'medium', 'high', 'xhigh'];

const xOf = (geometry: Geometry, dollars: number): number =>
  geometry.left +
  (dollars / mostDollars) * (geometry.width - geometry.left - geometry.right);

const yOf = (geometry: Geometry, share: number): number =>
  geometry.height -
  geometry.bottom -
  (share / percent) * (geometry.height - geometry.top - geometry.bottom);

const Axes = ({ geometry }: { readonly geometry: Geometry }): ReactNode => (
  <g fontSize={geometry.font} className="fill-muted-foreground">
    {shareMarks.map((share) => (
      <g key={share}>
        <line
          x1={geometry.left}
          x2={geometry.width - geometry.right}
          y1={yOf(geometry, share)}
          y2={yOf(geometry, share)}
          className="stroke-border"
        />
        <text
          x={geometry.left - geometry.font / 2}
          y={yOf(geometry, share)}
          textAnchor="end"
          dominantBaseline="middle"
        >
          {`${share}%`}
        </text>
      </g>
    ))}
    {dollarMarks.map((dollars) => (
      <text
        key={dollars}
        x={xOf(geometry, dollars)}
        y={yOf(geometry, 0) + geometry.font * markLine}
        textAnchor="middle"
      >
        {`$${dollars}`}
      </text>
    ))}
    <text
      x={geometry.width - geometry.right}
      y={yOf(geometry, 0) + geometry.font * axisTitleLine}
      textAnchor="end"
    >
      Price per change
    </text>
  </g>
);

const Drawing = ({ geometry }: { readonly geometry: Geometry }): ReactNode => {
  const point = geometry.font * pointSize;
  const effort = points
    .filter((way) => effortKeys.includes(way.key))
    .sort((one, other) => one.dollars - other.dollars)
    .map((way) => `${xOf(geometry, way.dollars)},${yOf(geometry, way.share)}`)
    .join(' ');
  return (
    <svg
      viewBox={`0 0 ${geometry.width} ${geometry.height}`}
      className={shownAt[geometry.size]}
    >
      <title>
        The short prompt at low effort costs $4.09 per change and fixes 19 of 31
        serious bugs. Medium effort costs $5.50 for 26, and $4.28 for 22 when
        later reviews read only the fixes. High effort costs $11.80 for 25, and
        extra-high $18.41 for 29. review-fix costs $5.95 for 17, and Greptile
        Base $3.40 for 9. On five changes, Greptile Plus costs $9.19 and fixes 6
        of 20. On two, one review by Greptile Apex costs $10 and finds 6 of 13.
      </title>
      <Axes geometry={geometry} />
      <polyline
        points={effort}
        fill="none"
        strokeWidth={2}
        className="stroke-foreground"
      />
      <g fontSize={geometry.font} className="fill-foreground font-semibold">
        {points.map((way) => {
          const x = xOf(geometry, way.dollars);
          const y = yOf(geometry, way.share);
          const label = labels[way.key];
          return (
            <g key={way.key}>
              <rect
                x={x - point / 2}
                y={y - point / 2}
                width={point}
                height={point}
                strokeWidth={2}
                className={
                  way.partial ? 'fill-background stroke-foreground' : undefined
                }
              />
              <text
                x={x + label.x * geometry.font}
                y={y + label.y * geometry.font}
                textAnchor={label.anchor}
              >
                {label.text}
              </text>
            </g>
          );
        })}
      </g>
    </svg>
  );
};

/** Price against the share of serious bugs fixed. The line joins the four efforts. */
export const ReviewPriceChart = (): ReactNode => (
  <div className="@container">
    <Drawing geometry={medium} />
    <Drawing geometry={narrow} />
  </div>
);
