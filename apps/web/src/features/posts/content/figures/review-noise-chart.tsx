import type { ReactNode } from 'react';
import { ChartBarFill } from '@/shared/content/presentation/components/chart-bar-fill';
import { reviewBenchmark } from './review-benchmark-data';

const percent = 100;
const most = Math.max(...reviewBenchmark.map((way) => way.useful));

/** For each way of reviewing: the bugs it fixed, and the noise it made. */
export const ReviewNoiseChart = (): ReactNode => (
  <ul className="grid gap-6">
    {reviewBenchmark.map((way) => (
      <li key={way.key}>
        <p>{way.name}</p>
        <div className="mt-2 grid grid-cols-[1fr_auto] items-center gap-x-4 gap-y-1">
          <div className="h-4">
            <ChartBarFill
              percentage={(way.useful / most) * percent}
              className="text-foreground"
            />
          </div>
          <p className="w-24 font-bold text-sm tabular-nums">
            {way.useful} fixed
          </p>
          <div className="h-4">
            <ChartBarFill
              percentage={(way.noise / most) * percent}
              className="text-foreground/50"
            />
          </div>
          <p className="w-24 text-muted-foreground text-sm tabular-nums">
            {way.noise} noise
          </p>
        </div>
      </li>
    ))}
  </ul>
);
