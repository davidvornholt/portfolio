import type { ReactNode } from 'react';
import { ChartBarFill } from '@/shared/content/presentation/components/chart-bar-fill';

// Percent of one core while tracking a task with the window shown, from
// https://github.com/super-productivity/super-productivity/issues/11102.
const lists = [
  { tasks: '20 tasks', before: 1.32, after: 0.23 },
  { tasks: '200 tasks', before: 2.89, after: 0.27 },
  { tasks: '5,000 tasks', before: 33.2, after: 0.7 },
] as const;

const scaleEnd = 33.2;
const percent = 100;

/** CPU before and after the six changes, all bars on one scale from zero. */
export const TaskCpuChart = (): ReactNode => (
  <ul className="grid gap-6">
    {lists.map(({ tasks, before, after }) => (
      <li key={tasks}>
        <p className="flex items-baseline justify-between gap-4">
          <span>{tasks}</span>
          <span className="shrink-0 font-bold tabular-nums">
            {before}% → {after}%
          </span>
        </p>
        <div className="mt-2 h-4 opacity-30">
          <ChartBarFill percentage={(before / scaleEnd) * percent} />
        </div>
        <div className="mt-1 h-4">
          <ChartBarFill percentage={(after / scaleEnd) * percent} />
        </div>
      </li>
    ))}
  </ul>
);
