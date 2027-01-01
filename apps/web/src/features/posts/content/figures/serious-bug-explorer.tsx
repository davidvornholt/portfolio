'use client';

import { type PointerEvent, type ReactNode, useState } from 'react';

export type SeriousBug = Readonly<{
  title: string;
  whatHappens: string;
  pullRequest: string;
  /** It got past the review at the time and was fixed later. */
  reachedMain: boolean;
  /** In the order of the rows. */
  outcomes: ReadonlyArray<'done' | 'partly' | 'open'>;
}>;

// The size of a cell, and its distance from the edge of its place in the grid.
const cell = 0.76;
const inset = (1 - cell) / 2;

const cellPath = (
  bugs: ReadonlyArray<SeriousBug>,
  outcome: SeriousBug['outcomes'][number],
  height: number,
): string =>
  bugs
    .flatMap((bug, column) =>
      bug.outcomes.map((found, row) =>
        found === outcome
          ? `M${column + inset} ${row + inset + cell - height}h${cell}v${height}h-${cell}z`
          : '',
      ),
    )
    .join('');

const Cells = ({
  bugs,
  rows,
  selected,
}: Readonly<{
  bugs: ReadonlyArray<SeriousBug>;
  rows: number;
  selected: number;
}>): ReactNode => (
  <svg
    aria-hidden="true"
    viewBox={`0 0 ${bugs.length} ${rows}`}
    preserveAspectRatio="none"
    className="absolute inset-0 size-full overflow-visible"
  >
    <path
      d={`${cellPath(bugs, 'open', cell)}${cellPath(bugs, 'partly', cell)}`}
      className="fill-border/60"
    />
    <path
      d={`${cellPath(bugs, 'done', cell)}${cellPath(bugs, 'partly', cell / 2)}`}
      className="fill-foreground"
    />
    <rect
      x={selected}
      width="1"
      height={rows}
      fill="none"
      strokeWidth={2}
      vectorEffect="non-scaling-stroke"
      className="stroke-foreground"
    />
  </svg>
);

/** The list writes code between backticks, as Markdown does. */
const WithCode = ({ text }: { readonly text: string }): ReactNode =>
  text.split('`').map((part, index) =>
    index % 2 === 0 ? (
      part
    ) : (
      // eslint-disable-next-line react/no-array-index-key -- The parts of one text never change their order.
      <code key={index} className="font-mono text-[0.9em]">
        {part}
      </code>
    ),
  );

const waysWith = (
  bug: SeriousBug,
  ways: ReadonlyArray<string>,
  outcome: SeriousBug['outcomes'][number],
): string => ways.filter((_, row) => bug.outcomes[row] === outcome).join(', ');

const Details = ({
  bug,
  ways,
  done,
}: Readonly<{
  bug: SeriousBug;
  ways: ReadonlyArray<string>;
  done: string;
}>): ReactNode => {
  const partly = waysWith(bug, ways, 'partly');
  return (
    <>
      <p className="text-lg leading-snug font-bold">
        <WithCode text={bug.title} />
      </p>
      <p className="mt-2 leading-relaxed">
        <WithCode text={bug.whatHappens} />
      </p>
      <p className="text-muted-foreground mt-2 text-sm leading-relaxed">
        {bug.pullRequest}. {done} by: {waysWith(bug, ways, 'done') || 'none'}.
        {partly === '' ? null : ` Partly: ${partly}.`}
        {bug.reachedMain
          ? ' Back then, it got past the review and I fixed it later.'
          : null}
      </p>
    </>
  );
};

const stepButton =
  'min-h-11 cursor-pointer border px-4 font-semibold border-foreground hover:bg-foreground hover:text-background disabled:cursor-default disabled:border-border disabled:bg-transparent disabled:text-muted-foreground';

/** The grid, and the bug whose column the reader points at or steps to. */
export const SeriousBugExplorer = ({
  bugs,
  ways,
  done,
  startAt,
}: Readonly<{
  bugs: ReadonlyArray<SeriousBug>;
  ways: ReadonlyArray<string>;
  /** What a black cell says the way of reviewing did with the bug. */
  done: 'Fixed' | 'Found';
  startAt: number;
}>): ReactNode => {
  const [selected, setSelected] = useState(startAt);
  const last = bugs.length - 1;
  const bug = bugs[selected];

  const pointAt = (event: PointerEvent<HTMLDivElement>): void => {
    const frame = event.currentTarget.getBoundingClientRect();
    const column = Math.floor(
      ((event.clientX - frame.left) / frame.width) * bugs.length,
    );
    setSelected(Math.min(last, Math.max(0, column)));
  };

  return (
    <div>
      <div className="grid grid-cols-[6rem_1fr] sm:grid-cols-[8rem_1fr]">
        <ul className="grid h-28 auto-rows-fr items-center text-sm sm:h-34 sm:text-base">
          {ways.map((way) => (
            <li key={way}>{way}</li>
          ))}
        </ul>
        <div
          onPointerUp={pointAt}
          onPointerMove={(event) => {
            // A finger that moves scrolls the page.
            if (event.pointerType !== 'touch') {
              pointAt(event);
            }
          }}
          className="has-focus-visible:outline-ring relative cursor-pointer touch-pan-y has-focus-visible:outline-3 has-focus-visible:outline-offset-4 noscript:cursor-auto"
        >
          <Cells bugs={bugs} rows={ways.length} selected={selected} />
          <input
            type="range"
            min={1}
            max={bugs.length}
            value={selected + 1}
            aria-label="Serious bug"
            aria-valuetext={`${selected + 1} of ${bugs.length}`}
            onChange={(event) =>
              setSelected(event.currentTarget.valueAsNumber - 1)
            }
            // Its thumb is wider than a column, so it would choose a neighbour.
            className="pointer-events-none absolute inset-0 m-0 size-full opacity-0 noscript:hidden"
          />
        </div>
      </div>
      <div className="mt-6 flex items-center gap-3 noscript:hidden">
        <button
          type="button"
          disabled={selected === 0}
          onClick={() => setSelected(selected - 1)}
          className={stepButton}
        >
          Previous
        </button>
        <button
          type="button"
          disabled={selected === last}
          onClick={() => setSelected(selected + 1)}
          className={stepButton}
        >
          Next
        </button>
        <p className="text-muted-foreground tabular-nums">
          Bug {selected + 1} of {bugs.length}
        </p>
      </div>
      <div aria-live="polite" className="mt-4 min-h-80 sm:min-h-56 md:min-h-42">
        {bug === undefined ? null : (
          <Details bug={bug} ways={ways} done={done} />
        )}
      </div>
    </div>
  );
};
