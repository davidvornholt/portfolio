import type { ReactNode } from 'react';

const rows = ['24', '66', '108', '150'] as const;

// The parts of one task row: its frame, checkbox, title, time and button.
const rowParts = [
  'M0 0H208V34H0z',
  'M8 9h16v16H8z',
  'M32 9h92v16H32z',
  'M132 9h36v16h-36z',
  'M176 9h24v16h-24z',
] as const;

const pagePath = 'M4 4H236V196H4z';
const listPath = 'M10 14H230V190H10z';
const regionsBefore = 2 + rows.length * rowParts.length;

const Page = ({ everyElement }: { readonly everyElement: boolean }) => {
  const element = everyElement
    ? 'fill-background stroke-foreground'
    : 'fill-foreground/10';
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 240 200"
      strokeWidth="1.5"
      className="block h-auto w-full"
    >
      <path
        d={pagePath}
        strokeWidth="4"
        className="fill-background stroke-foreground"
      />
      <path
        d={listPath}
        className={everyElement ? element : 'fill-background'}
      />
      {rows.map((y) => (
        <g key={y} transform={`translate(16 ${y})`}>
          {rowParts.map((part) => (
            <path key={part} d={part} className={element} />
          ))}
        </g>
      ))}
    </svg>
  );
};

const pages = [
  {
    name: 'Before',
    everyElement: true,
    regions: `${regionsBefore} regions`,
    layout: '167 ms',
  },
  {
    name: 'After',
    everyElement: false,
    regions: '1 region',
    layout: '22 ms',
  },
] as const;

/** A page of the app with an outline around each of its drag regions. */
export const DragRegionsFigure = (): ReactNode => (
  <ul className="grid grid-cols-2 gap-4 sm:gap-8">
    {pages.map(({ name, everyElement, regions, layout }) => (
      <li key={name}>
        <p className="mb-3">
          {name}: <span className="font-bold">{regions}</span>
        </p>
        <Page everyElement={everyElement} />
        <p className="mt-4 font-bold text-3xl tabular-nums tracking-tight sm:text-5xl">
          {layout}
        </p>
        <p className="mt-1 text-muted-foreground leading-snug max-sm:text-sm">
          per layout, with 5,000 tasks
        </p>
      </li>
    ))}
  </ul>
);
