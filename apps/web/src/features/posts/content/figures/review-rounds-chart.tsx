import type { ReactNode } from 'react';
import { foundByReview } from './review-benchmark-data';

const reviews = [
  { key: 'first', name: '1st' },
  { key: 'second', name: '2nd' },
  { key: 'third', name: '3rd' },
] as const;
const tallest = Math.max(
  ...foundByReview.flatMap((way) =>
    reviews.map(({ key }) => way[key].serious + way[key].small),
  ),
);

/** How many bugs each review found that no review before it had. */
export const ReviewRoundsChart = (): ReactNode => (
  <div>
    <ul className="flex gap-6 text-sm">
      <li className="flex items-center gap-2">
        <span aria-hidden="true" className="size-3 bg-foreground" />
        Serious
      </li>
      <li className="flex items-center gap-2">
        <span aria-hidden="true" className="size-3 bg-foreground/25" />
        Small
      </li>
    </ul>
    <ul className="mt-6 grid grid-cols-3 gap-4 sm:gap-10">
      {foundByReview.map((way) => (
        <li key={way.key} className="flex flex-col justify-between gap-4">
          <p className="leading-snug max-sm:text-sm">{way.name}</p>
          <ol className="grid grid-cols-3 gap-1.5 sm:gap-3">
            {reviews.map(({ key, name }) => {
              const { serious, small } = way[key];
              return (
                <li key={key} className="text-center tabular-nums">
                  <svg
                    aria-hidden="true"
                    viewBox={`0 0 1 ${tallest}`}
                    preserveAspectRatio="none"
                    className="block h-44 w-full border-foreground border-b"
                  >
                    <rect
                      y={tallest - serious - small}
                      width="1"
                      height={small}
                      className="fill-foreground/25"
                    />
                    <rect
                      y={tallest - serious}
                      width="1"
                      height={serious}
                      className="fill-foreground"
                    />
                  </svg>
                  <p className="mt-2 font-bold">
                    {serious}
                    <span className="sr-only"> serious</span>
                  </p>
                  <p className="text-muted-foreground max-sm:text-sm max-[24rem]:text-xs">
                    +{small}
                    <span className="sr-only"> small</span>
                  </p>
                  <p className="mt-1 text-muted-foreground text-sm">{name}</p>
                </li>
              );
            })}
          </ol>
        </li>
      ))}
    </ul>
  </div>
);
