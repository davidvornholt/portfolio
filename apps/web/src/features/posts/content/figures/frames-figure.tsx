import type { ReactNode } from 'react';

const framesPerSecond = 60;
const slots = Array.from({ length: framesPerSecond }, (_, index) => index);

const builds = [
  { name: 'Before', frames: 60, cpu: '7.5%' },
  { name: 'After', frames: 1, cpu: '1%' },
] as const;

const frameCount = (frames: number): string =>
  frames === 1 ? '1 frame' : `${frames} frames`;

/** One second of the app's screen: a mark for each frame it had to draw. */
export const FramesFigure = (): ReactNode => (
  <ul className="grid gap-8">
    {builds.map(({ name, frames, cpu }) => (
      <li key={name}>
        <p className="flex items-baseline justify-between gap-4">
          <span>
            {name}: <span className="font-bold">{frameCount(frames)}</span>
          </span>
          <span className="shrink-0 tabular-nums">
            <span className="font-bold">{cpu}</span> CPU
          </span>
        </p>
        <svg
          aria-hidden="true"
          viewBox={`0 0 ${framesPerSecond} 1`}
          preserveAspectRatio="none"
          className="mt-2 block h-14 w-full"
        >
          {slots.map((slot) => (
            <rect
              key={slot}
              x={slot}
              width="0.6"
              height="1"
              className={slot < frames ? 'fill-foreground' : 'fill-muted'}
            />
          ))}
        </svg>
      </li>
    ))}
  </ul>
);
