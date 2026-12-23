import type { ReactNode } from 'react';
import { foundByReview } from './review-benchmark-data';

const reviews = [
  { key: 'first', name: '1st' },
  { key: 'second', name: '2nd' },
  { key: 'third', name: '3rd' },
] as const;
const tallest = Math.max(
  ...foundByReview.flatMap((way) => reviews.map((review) => way[review.key])),
);

/** How many bugs each review found that no review before it had. */
export const ReviewRoundsChart = (): ReactNode => (
  <ul className="grid grid-cols-3 gap-4 sm:gap-10">
    {foundByReview.map((way) => (
      <li key={way.key} className="flex flex-col justify-between gap-4">
        <p className="leading-snug max-sm:text-sm">{way.name}</p>
        <ol className="grid grid-cols-3 gap-1.5 sm:gap-3">
          {reviews.map((review) => (
            <li key={review.key}>
              <svg
                aria-hidden="true"
                viewBox={`0 0 1 ${tallest}`}
                preserveAspectRatio="none"
                className="block h-44 w-full border-foreground border-b fill-foreground"
              >
                <rect
                  y={tallest - way[review.key]}
                  width="1"
                  height={way[review.key]}
                />
              </svg>
              <p className="mt-2 text-center font-bold tabular-nums">
                {way[review.key]}
              </p>
              <p className="text-center text-muted-foreground text-sm">
                {review.name}
              </p>
            </li>
          ))}
        </ol>
      </li>
    ))}
  </ul>
);
