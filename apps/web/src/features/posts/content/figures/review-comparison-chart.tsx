'use client';

import { type PointerEvent, type ReactNode, useId, useState } from 'react';
import {
  seriousBugs,
  type WayOfReviewing,
  waysOfReviewing,
} from './review-benchmark-data';
import {
  type Counted,
  type Geometry,
  geometries,
  lineHeight,
  type Measure,
  measures,
  type PlacedWay,
  placeWays,
  ring,
  shareMarks,
  xOf,
  yOf,
} from './review-comparison-layout';

const changes = 18;
// Distances and sizes, as multiples of the font size.
const markLine = 1.5;
const axisTitleLine = 3;
// Around the letters, so that a line behind them doesn't cross them out.
const halo = 5;
// Around a square, so that two that touch don't look like one.
const squareHalo = 5;
// How close the pointer has to come to a square to choose it.
const reach = 2;
const anchors = { start: 0, middle: 0.5, end: 1 } as const;

const shownAt = {
  narrow: '@min-[30rem]:hidden',
  medium: 'hidden @min-[30rem]:block',
} as const;

const countedNames = {
  serious: 'Serious bugs',
  all: 'Serious and minor bugs',
} as const satisfies Record<Counted, string>;

const squareClasses = {
  'review-fix': 'fill-foreground stroke-foreground',
  prompt: 'fill-muted-foreground stroke-muted-foreground',
  fable: 'fill-muted-foreground stroke-muted-foreground',
  greptile: 'fill-background stroke-foreground',
} as const satisfies Record<WayOfReviewing['family'], string>;

const familyNames = [
  ['review-fix', 'review-fix'],
  ['prompt', 'Short prompt'],
  ['greptile', 'Greptile'],
] as const satisfies ReadonlyArray<readonly [WayOfReviewing['family'], string]>;

const Legend = (): ReactNode => (
  <ul className="mb-4 flex flex-wrap gap-x-6 gap-y-1 text-sm">
    {familyNames.map(([family, name]) => (
      <li key={family} className="flex items-center gap-2">
        <svg aria-hidden="true" viewBox="0 0 12 12" className="size-3">
          <rect
            x={1}
            y={1}
            width={10}
            height={10}
            strokeWidth={2}
            className={squareClasses[family]}
          />
        </svg>
        {name}
      </li>
    ))}
  </ul>
);

const dollars = (amount: number): string => `$${amount.toFixed(2)}`;

const measuredAs = (way: WayOfReviewing, measure: Measure): string =>
  ({
    price: `${dollars(way.dollars)} per change`,
    time: `${Math.round(way.minutes ?? 0)} minutes per change`,
    tokens: `${(way.outputTokens ?? 0).toLocaleString('en-US')} output tokens per change`,
  })[measure];

const shareOf = (share: { count: number; of: number }): string =>
  `${share.count} of ${share.of}`;

const Axes = ({
  geometry,
  measure,
}: Readonly<{ geometry: Geometry; measure: Measure }>): ReactNode => {
  const { axisTitle, mark, step, steps } = measures[measure];
  const marks = Array.from({ length: steps + 1 }, (_, index) => index * step);
  return (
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
      {marks.map((value) => (
        <text
          key={value}
          x={xOf(geometry, measure, value)}
          y={yOf(geometry, 0) + geometry.font * markLine}
          textAnchor="middle"
        >
          {mark(value)}
        </text>
      ))}
      <text
        x={geometry.width - geometry.right}
        y={yOf(geometry, 0) + geometry.font * axisTitleLine}
        textAnchor="end"
      >
        {axisTitle}
      </text>
    </g>
  );
};

const lineClass = (way: WayOfReviewing, line: number): string => {
  if (line > 0) {
    return 'fill-muted-foreground';
  }
  return way.key === 'new-review-fix'
    ? 'fill-foreground font-bold'
    : 'fill-foreground';
};

const Drawing = ({
  geometry,
  measure,
  placed,
  selected,
}: Readonly<{
  geometry: Geometry;
  measure: Measure;
  placed: ReadonlyArray<PlacedWay>;
  selected: string;
}>): ReactNode => (
  <svg
    aria-hidden="true"
    viewBox={`0 0 ${geometry.width} ${geometry.height}`}
    className="block h-auto w-full"
  >
    <Axes geometry={geometry} measure={measure} />
    <polyline
      points={placed
        .filter(({ way }) => way.family === 'prompt')
        .map(({ x, y }) => `${x},${y}`)
        .join(' ')}
      fill="none"
      strokeWidth={2}
      className="stroke-muted-foreground/50"
    />
    {placed.map(({ way, label }) => (
      <text
        key={way.key}
        fontSize={geometry.font}
        textAnchor={label.anchor}
        paintOrder="stroke"
        strokeWidth={halo}
        dominantBaseline="central"
        className="stroke-background"
      >
        {label.lines.map((line, index) => (
          <tspan
            key={line}
            x={label.x + label.width * anchors[label.anchor]}
            y={label.y + (index + anchors.middle) * lineHeight * geometry.font}
            className={lineClass(way, index)}
          >
            {line}
          </tspan>
        ))}
      </text>
    ))}
    {placed.map(({ way, square }) => (
      <g key={way.key}>
        <rect
          {...square}
          strokeWidth={squareHalo}
          className="fill-background stroke-background"
        />
        <rect
          {...square}
          strokeWidth={2}
          className={squareClasses[way.family]}
        />
        {way.key === selected ? (
          <rect
            x={square.x - geometry.font * ring}
            y={square.y - geometry.font * ring}
            width={square.width + 2 * geometry.font * ring}
            height={square.height + 2 * geometry.font * ring}
            fill="none"
            strokeWidth={2}
            className="stroke-foreground"
          />
        ) : null}
      </g>
    ))}
  </svg>
);

const Choice = <Value extends string>({
  legend,
  options,
  value,
  onChange,
}: Readonly<{
  legend: string;
  options: ReadonlyArray<Readonly<{ value: Value; name: string }>>;
  value: Value;
  onChange: (value: Value) => void;
}>): ReactNode => {
  const groupId = useId();
  return (
    <fieldset>
      <legend className="mb-2 text-muted-foreground text-sm">{legend}</legend>
      <div className="flex flex-wrap">
        {options.map((option) => (
          <label
            key={option.value}
            className="-ml-px flex min-h-11 cursor-pointer items-center border border-foreground px-3 font-semibold text-sm first:ml-0 hover:bg-muted has-checked:bg-foreground has-checked:text-background has-focus-visible:outline-3 has-focus-visible:outline-ring has-focus-visible:outline-offset-3 sm:px-4 sm:text-base"
          >
            <input
              type="radio"
              name={groupId}
              checked={option.value === value}
              onChange={() => onChange(option.value)}
              className="sr-only"
            />
            {option.name}
          </label>
        ))}
      </div>
    </fieldset>
  );
};

const Fact = ({
  name,
  value,
}: Readonly<{ name: string; value: string }>): ReactNode => (
  <div>
    <dt className="text-muted-foreground text-sm">{name}</dt>
    <dd className="font-bold tabular-nums">{value}</dd>
  </div>
);

const Details = ({ way }: { readonly way: WayOfReviewing }): ReactNode => (
  <div
    aria-live="polite"
    className="mt-6 min-h-72 border-border border-t pt-4 sm:min-h-52"
  >
    <p className="font-bold text-lg leading-snug">{way.name}</p>
    <p className="mt-1 leading-relaxed">{way.about}</p>
    <dl className="mt-4 grid grid-cols-2 gap-x-6 gap-y-3 sm:grid-cols-3">
      <Fact name="Serious bugs" value={shareOf(way.serious)} />
      <Fact
        name="Serious and minor bugs"
        value={way.all === null ? 'Not counted' : shareOf(way.all)}
      />
      <Fact name="Price per change" value={dollars(way.dollars)} />
      {way.serious.of === seriousBugs ? (
        <Fact
          name="Price per serious bug"
          value={dollars((way.dollars * changes) / way.serious.count)}
        />
      ) : null}
      <Fact
        name="Time per change"
        value={
          way.minutes === null
            ? 'Not measured'
            : `${Math.round(way.minutes)} minutes`
        }
      />
      <Fact
        name="Output tokens"
        value={
          way.outputTokens === null
            ? 'Not known'
            : way.outputTokens.toLocaleString('en-US')
        }
      />
    </dl>
  </div>
);

const starNote = (placed: ReadonlyArray<PlacedWay>): string | undefined => {
  const notes = placed.flatMap(({ way }) => way.starNote ?? []);
  return notes.length === 0 ? undefined : `* ${notes.join(' ')}`;
};

const missingNote = (placed: ReadonlyArray<PlacedWay>): string | undefined => {
  const missing = waysOfReviewing.filter(
    (way) => !placed.some((other) => other.way.key === way.key),
  );
  if (missing.length === 0) {
    return;
  }
  return `Not shown, because the number isn’t known: ${missing
    .map((way) => way.name)
    .join(', ')}.`;
};

/**
 * What each way of reviewing found, against what it took. The reader chooses
 * the axes, and points at a square or steps through them for the details.
 */
export const ReviewComparisonChart = (): ReactNode => {
  const [measure, setMeasure] = useState<Measure>('price');
  const [counted, setCounted] = useState<Counted>('serious');
  const [wanted, setWanted] = useState<string>('new-review-fix');

  const plot = (size: keyof typeof geometries): ReactNode => {
    const geometry = geometries[size];
    const placed = placeWays(geometry, measure, counted);
    // Arrow keys go through the squares from left to right.
    const inOrder = [...placed].sort((one, other) => one.x - other.x);
    const index = Math.max(
      0,
      inOrder.findIndex(({ way }) => way.key === wanted),
    );
    const selected = inOrder[index];
    if (selected === undefined) {
      return null;
    }

    // A press chooses the nearest square, however far. Moving the pointer only
    // chooses one it comes close to, so it can leave for the details below.
    const pointAt = (
      event: PointerEvent<HTMLDivElement>,
      within = Number.POSITIVE_INFINITY,
    ): void => {
      const frame = event.currentTarget.getBoundingClientRect();
      const x = ((event.clientX - frame.left) / frame.width) * geometry.width;
      const y = ((event.clientY - frame.top) / frame.height) * geometry.height;
      const [nearest] = placed
        .map((place) => ({
          way: place.way,
          distance: Math.hypot(place.x - x, place.y - y),
        }))
        .sort((one, other) => one.distance - other.distance);
      if (nearest !== undefined && nearest.distance <= within) {
        setWanted(nearest.way.key);
      }
    };

    return (
      <div className={shownAt[size]}>
        <div
          onPointerUp={(event) => pointAt(event)}
          onPointerMove={(event) => {
            // A finger that moves scrolls the page.
            if (event.pointerType !== 'touch') {
              pointAt(event, geometry.font * reach);
            }
          }}
          className="relative cursor-pointer noscript:cursor-auto touch-pan-y has-focus-visible:outline-3 has-focus-visible:outline-ring has-focus-visible:outline-offset-4"
        >
          <Drawing
            geometry={geometry}
            measure={measure}
            placed={placed}
            selected={selected.way.key}
          />
          <input
            type="range"
            min={1}
            max={inOrder.length}
            value={index + 1}
            aria-label="Way of reviewing"
            aria-valuetext={`${selected.way.name}: ${shareOf(selected.way[counted] ?? selected.way.serious)} ${countedNames[counted].toLowerCase()}, ${measuredAs(selected.way, measure)}`}
            onChange={(event) => {
              const next = inOrder[event.currentTarget.valueAsNumber - 1];
              if (next !== undefined) {
                setWanted(next.way.key);
              }
            }}
            // It would choose by the distance from the left alone.
            className="pointer-events-none absolute inset-0 m-0 noscript:hidden size-full opacity-0"
          />
        </div>
        <div className="mt-3 min-h-15 text-muted-foreground text-sm leading-snug sm:min-h-10">
          <p>{starNote(placed)}</p>
          <p>{missingNote(placed)}</p>
        </div>
        <Details way={selected.way} />
      </div>
    );
  };

  return (
    <div className="@container">
      <div className="mb-6 flex noscript:hidden flex-wrap gap-x-8 gap-y-4">
        <Choice
          legend="From left to right"
          options={(Object.keys(measures) as ReadonlyArray<Measure>).map(
            (key) => ({ value: key, name: measures[key].name }),
          )}
          value={measure}
          onChange={setMeasure}
        />
        <Choice
          legend="From bottom to top"
          options={(Object.keys(countedNames) as ReadonlyArray<Counted>).map(
            (key) => ({ value: key, name: countedNames[key] }),
          )}
          value={counted}
          onChange={setCounted}
        />
      </div>
      <Legend />
      {plot('medium')}
      {plot('narrow')}
    </div>
  );
};
