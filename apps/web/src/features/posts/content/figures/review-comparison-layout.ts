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
}>;

// The chart is drawn twice, because text in a drawing shrinks with it.
export const geometries = {
  medium: {
    width: 640,
    height: 400,
    left: 52,
    right: 24,
    top: 16,
    bottom: 56,
    font: 15,
  },
  narrow: {
    width: 330,
    height: 350,
    left: 42,
    right: 22,
    top: 14,
    bottom: 50,
    font: 13,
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
type Label = Box & Readonly<{ anchor: 'start' | 'middle' | 'end' }>;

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

// As multiples of the font size. The width of a letter is an estimate that is
// a bit too large for most labels.
const letterWidth = 0.55;
const lineHeight = 1.15;
const gap = 0.5;
const squareSizes = {
  'review-fix': 0.95,
  prompt: 0.7,
  fable: 0.7,
  greptile: 0.8,
} as const;

const boxAround = (x: number, y: number, size: number): Box => ({
  x: x - size / 2,
  y: y - size / 2,
  width: size,
  height: size,
});

const labelPlaces = (
  { x, y, width: size }: Box,
  text: string,
  font: number,
): ReadonlyArray<Label> => {
  const width = text.length * letterWidth * font;
  const height = lineHeight * font;
  const space = gap * font;
  const middle = y + size / 2 - height / 2;
  const [right, left] = [x + size + space, x - space - width];
  const [above, below] = [y - height, y + size];
  const centered = x + size / 2 - width / 2;
  const places = [
    [right, middle, 'start'],
    [left, middle, 'end'],
    [centered, above, 'middle'],
    [centered, below, 'middle'],
    [x, above, 'start'],
    [x, below, 'start'],
    [x + size - width, above, 'end'],
    [x + size - width, below, 'end'],
    [right, above, 'start'],
    [right, below, 'start'],
    [left, above, 'end'],
    [left, below, 'end'],
  ] as const;
  return places.map(([boxX, boxY, anchor]) => ({
    x: boxX,
    y: boxY,
    width,
    height,
    anchor,
  }));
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
  const isFree = (
    point: (typeof known)[number],
    box: Box,
    placed: ReadonlyArray<PlacedWay>,
  ): boolean =>
    box.x >= geometry.left &&
    box.x + box.width <= geometry.width &&
    box.y >= 0 &&
    box.y + box.height <= geometry.height - geometry.bottom &&
    known.every((other) => other === point || !overlap(box, other.square)) &&
    placed.every((other) => !overlap(box, other.label));
  // Goes back and moves an earlier label when a later one finds no free place.
  const place = (
    placed: ReadonlyArray<PlacedWay>,
  ): ReadonlyArray<PlacedWay> | undefined => {
    const point = known[placed.length];
    if (point === undefined) {
      return placed;
    }
    for (const label of labelPlaces(
      point.square,
      point.way.label,
      geometry.font,
    )) {
      const all = isFree(point, label, placed)
        ? place([...placed, { ...point, label }])
        : undefined;
      if (all !== undefined) {
        return all;
      }
    }
  };
  return place([]) ?? [];
};
