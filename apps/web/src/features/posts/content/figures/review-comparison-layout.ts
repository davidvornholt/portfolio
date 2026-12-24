import { type WayOfReviewing, waysOfReviewing } from './review-benchmark-data';

const thousand = 1000;
const tokenStep = 30_000;
const percent = 100;

/** What the chart can show from left to right, always for one change. */
export const measures = {
  price: {
    name: 'Price',
    axisTitle: 'Price per change',
    step: 5,
    steps: 4,
    of: (way: WayOfReviewing) => way.dollars,
    mark: (dollars: number) => `$${dollars}`,
  },
  time: {
    name: 'Time',
    axisTitle: 'Minutes per change',
    step: 10,
    steps: 4,
    of: (way: WayOfReviewing) => way.minutes,
    mark: (minutes: number) => `${minutes}`,
  },
  tokens: {
    name: 'Output tokens',
    axisTitle: 'Output tokens per change',
    step: tokenStep,
    steps: 5,
    of: (way: WayOfReviewing) => way.outputTokens,
    mark: (tokens: number) => (tokens === 0 ? '0' : `${tokens / thousand}k`),
  },
} as const;

export type Measure = keyof typeof measures;
export type Counted = 'serious' | 'all';

export type Geometry = Readonly<{
  width: number;
  height: number;
  left: number;
  right: number;
  top: number;
  bottom: number;
  font: number;
  /** Leaves "GPT-6.3" out of the labels, where there is no room for it. */
  shortNames: boolean;
}>;

// The chart is drawn twice, because text in a drawing shrinks with it.
export const geometries = {
  medium: {
    width: 640,
    height: 500,
    left: 48,
    right: 24,
    top: 16,
    bottom: 52,
    font: 12.5,
    shortNames: false,
  },
  narrow: {
    width: 345,
    height: 440,
    left: 38,
    right: 20,
    top: 14,
    bottom: 46,
    font: 11,
    shortNames: true,
  },
} as const satisfies Record<string, Geometry>;

const shareStep = 25;
export const shareMarks = Array.from(
  { length: percent / shareStep + 1 },
  (_, index) => index * shareStep,
);

export const xOf = (
  geometry: Geometry,
  measure: Measure,
  value: number,
): number => {
  const { step, steps } = measures[measure];
  return (
    geometry.left +
    (value / (step * steps)) * (geometry.width - geometry.left - geometry.right)
  );
};

export const yOf = (geometry: Geometry, share: number): number =>
  geometry.height -
  geometry.bottom -
  (share / percent) * (geometry.height - geometry.top - geometry.bottom);

type Box = Readonly<{ x: number; y: number; width: number; height: number }>;
/** The end of the text that keeps its place when the box is a bit too wide. */
type Label = Box &
  Readonly<{
    anchor: 'start' | 'middle' | 'end';
    lines: ReadonlyArray<string>;
    cost: number;
  }>;

export const overlap = (one: Box, other: Box): boolean =>
  one.x < other.x + other.width &&
  other.x < one.x + one.width &&
  one.y < other.y + other.height &&
  other.y < one.y + one.height;

export type PlacedWay = Readonly<{
  way: WayOfReviewing;
  x: number;
  y: number;
  square: Box;
  label: Label;
}>;

// As multiples of the font size. The width of a line is an estimate that is a
// bit too large for most labels: so much for each letter, and a little more.
const letterWidth = 0.46;
const spareWidth = 0.5;
export const lineHeight = 1.15;
// Between a square and the frame around the selected one.
export const ring = 0.3;
// Between a square and its label: beside it, and above or below it.
const besideGap = 0.7;
const aboveGap = 0.55;
const squareSizes = {
  'review-fix': 0.9,
  prompt: 0.7,
  fable: 0.7,
  greptile: 0.8,
} as const;
// What speaks against a place for a label, from the best place to the worst.
const costs = {
  centered: 1,
  aligned: 2,
  corner: 3,
  nearSquare: 2,
  onLine: 4,
  atFrame: 3,
  cutOff: 8,
};

const widened = (box: Box, by: number): Box => ({
  x: box.x - by,
  y: box.y - by,
  width: box.width + 2 * by,
  height: box.height + 2 * by,
});

/** The smallest box that holds both. */
const around = (one: Box, other: Box): Box => {
  const x = Math.min(one.x, other.x);
  const y = Math.min(one.y, other.y);
  return {
    x,
    y,
    width: Math.max(one.x + one.width, other.x + other.width) - x,
    height: Math.max(one.y + one.height, other.y + other.height) - y,
  };
};

const boxAround = (x: number, y: number, size: number): Box => ({
  x: x - size / 2,
  y: y - size / 2,
  width: size,
  height: size,
});

const labelPlaces = (
  { x, y, width: size }: Box,
  lines: ReadonlyArray<string>,
  font: number,
): ReadonlyArray<Label> => {
  const width =
    (Math.max(...lines.map((line) => line.length)) * letterWidth + spareWidth) *
    font;
  const height = lines.length * lineHeight * font;
  const beside = besideGap * font;
  const over = aboveGap * font;
  const middle = y + size / 2 - height / 2;
  const [right, left] = [x + size + beside, x - beside - width];
  const [above, below] = [y - over - height, y + size + over];
  const centered = x + size / 2 - width / 2;
  const places = [
    [right, middle, 'start', 0],
    [left, middle, 'end', 0],
    [centered, above, 'middle', costs.centered],
    [centered, below, 'middle', costs.centered],
    [x, above, 'start', costs.aligned],
    [x, below, 'start', costs.aligned],
    [x + size - width, above, 'end', costs.aligned],
    [x + size - width, below, 'end', costs.aligned],
    [right, y + size - height, 'start', costs.corner],
    [right, y, 'start', costs.corner],
    [left, y + size - height, 'end', costs.corner],
    [left, y, 'end', costs.corner],
  ] as const;
  return places.map(([boxX, boxY, anchor, cost]) => ({
    x: boxX,
    y: boxY,
    width,
    height,
    anchor,
    lines,
    cost,
  }));
};

type Point = Readonly<{ x: number; y: number }>;

/** Whether the straight line between two points goes through the box. */
const crosses = (box: Box, from: Point, to: Point): boolean => {
  const checks = 60;
  return Array.from({ length: checks + 1 }, (_, index) => index / checks).some(
    (part) =>
      overlap(box, {
        x: from.x + (to.x - from.x) * part,
        y: from.y + (to.y - from.y) * part,
        width: 0,
        height: 0,
      }),
  );
};

/**
 * The ways of reviewing that have a value for both axes, each with its square
 * and with its label where it covers no other square or label.
 */
export const placeWays = (
  geometry: Geometry,
  measure: Measure,
  counted: Counted,
): ReadonlyArray<PlacedWay> => {
  const known = waysOfReviewing.flatMap((way: WayOfReviewing) => {
    const value = measures[measure].of(way);
    const share = way[counted];
    if (value === null || share === null) {
      return [];
    }
    const x = xOf(geometry, measure, value);
    const y = yOf(geometry, (share.count / share.of) * percent);
    const square = boxAround(x, y, squareSizes[way.family] * geometry.font);
    return [{ way, x, y, square }];
  });
  const joined = known.filter(({ way }) => way.family === 'prompt');
  const isOnLine = (box: Box): boolean =>
    joined.some((point, index) => {
      const next = joined[index + 1];
      return next !== undefined && crosses(box, point, next);
    });
  const isInside = (box: Box): boolean =>
    box.x >= geometry.left &&
    box.x + box.width <= geometry.width &&
    box.y >= 0 &&
    box.y + box.height <= geometry.height - geometry.bottom;
  // For each square, the places where its label covers no other square.
  const choices = known.map((point) => {
    const others = known.filter((other) => other !== point);
    const lines = geometry.shortNames
      ? point.way.label.map((line) => line.replace('GPT-6.3 ', ''))
      : point.way.label;
    return labelPlaces(point.square, lines, geometry.font)
      .filter(
        (box) =>
          isInside(box) && others.every((other) => !overlap(box, other.square)),
      )
      .map((box) => {
        const near = (by: number): boolean =>
          others.some((other) =>
            overlap(box, widened(other.square, by * geometry.font)),
          );
        // Another square stands between the label and its own.
        const isCutOff = others.some((other) =>
          overlap(around(box, point.square), other.square),
        );
        return {
          ...box,
          cost:
            box.cost +
            (isOnLine(box) ? costs.onLine : 0) +
            (near(besideGap) ? costs.nearSquare : 0) +
            (near(ring) ? costs.atFrame : 0) +
            (isCutOff ? costs.cutOff : 0),
        };
      })
      .sort((one, other) => one.cost - other.cost);
  });
  let best: ReadonlyArray<Label> = [];
  let lowest = Number.POSITIVE_INFINITY;
  // Tries every combination that can still be better than the best one so far.
  const place = (placed: ReadonlyArray<Label>, cost: number): void => {
    const places = choices[placed.length];
    if (places === undefined) {
      best = placed;
      lowest = cost;
      return;
    }
    for (const label of places) {
      if (cost + label.cost >= lowest) {
        return;
      }
      if (placed.every((other) => !overlap(label, other))) {
        place([...placed, label], cost + label.cost);
      }
    }
  };
  place([], 0);
  return known.flatMap((point, index) => {
    const label = best[index];
    return label === undefined ? [] : [{ ...point, label }];
  });
};
