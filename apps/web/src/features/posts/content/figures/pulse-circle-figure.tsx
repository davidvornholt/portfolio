import type { ReactNode } from 'react';
import { PlayOnView } from '@/shared/ui/presentation/components/play-on-view';
import './pulse-circle.css';

const taskLines = ['96', '132', '168'] as const;

/** The round pause button of the time tracker, around the point 0, 0. */
const PauseButton = (): ReactNode => (
  <>
    <circle r="24" className="fill-foreground" />
    <path d="M-8-9h5V9h-5zM3-9h5V9H3z" className="fill-background" />
  </>
);

const BenchmarkScene = (): ReactNode => (
  <svg
    aria-hidden="true"
    viewBox="0 0 240 200"
    className="block h-auto w-full border border-border"
  >
    <g transform="translate(120 100) scale(1.6)">
      <circle r="38" className="pulse-circle fill-foreground/25" />
      <PauseButton />
    </g>
  </svg>
);

const AppScene = (): ReactNode => (
  <svg
    aria-hidden="true"
    viewBox="0 0 240 200"
    className="block h-auto w-full border border-border"
  >
    <path d="M0 0H240V72H0z" className="fill-muted" />
    <path d="M16 30h64v12H16z" className="fill-foreground/25" />
    <path d="M192 27h18v18h-18z" className="fill-foreground/25" />
    <g transform="translate(152 36)">
      <PauseButton />
    </g>
    {taskLines.map((y) => (
      <g key={y} transform={`translate(16 ${y})`}>
        <path d="M0 0h12v12H0z" className="fill-foreground/25" />
        <path d="M24 0h170v12H24z" className="fill-muted" />
      </g>
    ))}
  </svg>
);

const scenes = [
  {
    name: 'In the benchmark',
    scene: <BenchmarkScene />,
    value: '5.3% → 1.7%',
    label: 'CPU before and after the fix',
  },
  {
    name: 'In the app',
    scene: <AppScene />,
    value: 'No circle',
    label: 'so nothing to fix',
  },
] as const;

/** The same button as the benchmark drew it and as the app shows it. */
export const PulseCircleFigure = (): ReactNode => (
  <PlayOnView>
    <ul className="grid grid-cols-2 gap-4 sm:gap-8">
      {scenes.map(({ name, scene, value, label }) => (
        <li key={name}>
          <p className="mb-3">{name}</p>
          {scene}
          <p className="mt-4 font-bold text-xl tabular-nums tracking-tight sm:text-3xl">
            {value}
          </p>
          <p className="mt-1 text-muted-foreground leading-snug max-sm:text-sm">
            {label}
          </p>
        </li>
      ))}
    </ul>
  </PlayOnView>
);
