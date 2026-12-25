import type { ReactNode } from 'react';
import { instructionWords } from './review-benchmark-data';

// The prompt's 46 words fill exactly one row, and the old workflow's fill twenty.
const wordsPerRow = instructionWords.prompt;
const square = 0.72;

const Words = ({ words }: { readonly words: number }): ReactNode => {
  const rows = Math.ceil(words / wordsPerRow);
  const path = Array.from(
    { length: words },
    (_, word) =>
      `M${word % wordsPerRow} ${Math.floor(word / wordsPerRow)}h${square}v${square}h-${square}z`,
  ).join('');
  return (
    <svg
      aria-hidden="true"
      viewBox={`0 0 ${wordsPerRow - 1 + square} ${rows - 1 + square}`}
      className="mt-3 block h-auto w-full fill-current"
    >
      <path d={path} />
    </svg>
  );
};

const instructions = [
  {
    name: 'review-fix before December 23',
    words: instructionWords.oldWorkflow,
  },
  { name: 'The short prompt', words: instructionWords.prompt },
  { name: 'review-fix now', words: instructionWords.newWorkflow },
] as const;

/** Each set of instructions, one square for each word. */
export const InstructionWordsFigure = (): ReactNode => (
  <dl className="grid gap-7">
    {instructions.map(({ name, words }) => (
      <div key={name}>
        <dt className="flex items-baseline justify-between gap-4">
          <span>{name}</span>
          <span className="shrink-0 font-bold tabular-nums">{words} words</span>
        </dt>
        <dd>
          <Words words={words} />
        </dd>
      </div>
    ))}
  </dl>
);
