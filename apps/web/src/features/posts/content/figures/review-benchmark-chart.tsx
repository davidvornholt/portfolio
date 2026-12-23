import type { ReactNode } from 'react';
import { ChartBarFill } from '@/shared/content/presentation/components/chart-bar-fill';
import { reviewBenchmark, seriousBugs } from './review-benchmark-data';

const percent = 100;

const perChange = (minutes: number, dollars: number): string =>
  `${minutes} minutes and $${dollars.toFixed(2)} per change`;

/** The serious bugs each way of reviewing fixed, as a share of all known. */
export const ReviewBenchmarkChart = (): ReactNode => (
  <ul className="grid gap-6">
    {reviewBenchmark.map((way) => (
      <li key={way.name}>
        <p className="flex items-baseline justify-between gap-4">
          <span>{way.name}</span>
          <span className="shrink-0 font-bold tabular-nums">
            {way.fixed} of {seriousBugs}
          </span>
        </p>
        <div className="mt-2 h-4 bg-muted">
          <ChartBarFill
            percentage={(way.fixed / seriousBugs) * percent}
            className="text-foreground"
          />
        </div>
        <p className="mt-1.5 text-muted-foreground text-sm tabular-nums">
          {perChange(way.minutes, way.dollars)}
        </p>
      </li>
    ))}
  </ul>
);
