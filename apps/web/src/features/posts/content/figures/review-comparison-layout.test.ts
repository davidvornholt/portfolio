import { describe, expect, it } from 'bun:test';
import {
  type Counted,
  geometries,
  type Measure,
  measures,
  overlap,
  placeWays,
} from './review-comparison-layout';

const views = Object.values(geometries).flatMap((geometry) =>
  (Object.keys(measures) as ReadonlyArray<Measure>).flatMap((measure) =>
    (['serious', 'all'] as ReadonlyArray<Counted>).map((counted) => ({
      geometry,
      measure,
      counted,
    })),
  ),
);

describe('the review comparison chart', () => {
  it('keeps every label inside the drawing and off the other labels and squares', () => {
    for (const { geometry, measure, counted } of views) {
      const placed = placeWays(geometry, measure, counted);
      expect(placed.length).toBeGreaterThan(0);
      const covered = placed.flatMap(({ way, label }) => [
        ...(label.x < geometry.left || label.x + label.width > geometry.width
          ? [`${way.label} leaves the drawing`]
          : []),
        ...placed
          .filter(
            (other) =>
              other.way !== way &&
              (overlap(label, other.label) || overlap(label, other.square)),
          )
          .map((other) => `${way.label} covers ${other.way.label}`),
      ]);
      expect({ width: geometry.width, measure, counted, covered }).toEqual({
        width: geometry.width,
        measure,
        counted,
        covered: [],
      });
    }
  });

  it('leaves out what has no value for the axis', () => {
    const shown = (measure: Measure, counted: Counted): ReadonlyArray<string> =>
      placeWays(geometries.medium, measure, counted).map(({ way }) => way.key);
    expect(shown('price', 'serious')).toContain('greptile-apex');
    expect(shown('price', 'all')).not.toContain('greptile-apex');
    expect(shown('time', 'serious')).not.toContain('greptile-apex');
    expect(shown('tokens', 'serious')).not.toContain('greptile-base');
  });
});
