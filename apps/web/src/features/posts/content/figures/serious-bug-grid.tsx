import type { ReactNode } from 'react';
import bugs from '../../../../../public/posts/review-fix-versus-greptile/bugs.json' with {
  type: 'json',
};
import { type SeriousBug, SeriousBugExplorer } from './serious-bug-explorer';

type Bug = (typeof bugs)[number];
type Outcome = SeriousBug['outcomes'][number];
type Row = Readonly<{ name: string; outcomeOf: (bug: Bug) => Outcome }>;

const outcomes = { fixed: 'done', partly: 'partly' } as const;

const fixedAs = (result: string): Outcome =>
  result in outcomes ? outcomes[result as keyof typeof outcomes] : 'open';

const foundIf = (isFound: boolean): Outcome => (isFound ? 'done' : 'open');

const waysThatFixed: ReadonlyArray<Row> = [
  {
    name: 'review-fix',
    outcomeOf: (bug) => fixedAs(bug.laterResult['new-review-fix']),
  },
  { name: 'Short prompt', outcomeOf: (bug) => fixedAs(bug.result.medium) },
  {
    name: 'Old review-fix',
    outcomeOf: (bug) => fixedAs(bug.result['review-fix']),
  },
  {
    name: 'Greptile',
    outcomeOf: (bug) => fixedAs(bug.result['greptile-base']),
  },
];

const reviewersThatFound: ReadonlyArray<Row> = [
  { name: 'GPT', outcomeOf: ({ foundBy }) => foundIf(foundBy.gptFirst) },
  { name: 'Claude', outcomeOf: ({ foundBy }) => foundIf(foundBy.claudeFirst) },
  {
    name: 'GPT + GPT',
    outcomeOf: ({ foundBy }) => foundIf(foundBy.gptFirst || foundBy.gptSecond),
  },
  {
    name: 'GPT + Claude',
    outcomeOf: ({ foundBy }) =>
      foundIf(foundBy.gptFirst || foundBy.claudeSecond),
  },
];

const timesDone = (bug: SeriousBug): number =>
  bug.outcomes.filter((outcome) => outcome === 'done').length;

const pullRequestName = (url: string): string => {
  const [repository, number] = new URL(url).pathname
    .replace('/davidvornholt/', '')
    .split('/pull/');
  return `${repository} #${number}`;
};

/** From the bug with the most black cells to the one with the fewest. */
const inColumns = (rows: ReadonlyArray<Row>): ReadonlyArray<SeriousBug> =>
  bugs
    .filter((bug) => bug.severity === 'serious')
    .map((bug) => ({
      title: bug.title,
      whatHappens: bug.whatHappens,
      pullRequest: pullRequestName(bug.pullRequest),
      reachedMain: Array.isArray(bug.origin),
      outcomes: rows.map(({ outcomeOf }) => outcomeOf(bug)),
    }))
    .sort(
      (one, other) =>
        timesDone(other) - timesDone(one) ||
        one.outcomes.join().localeCompare(other.outcomes.join()),
    );

const Grid = ({
  rows,
  done,
  firstShown,
}: Readonly<{
  rows: ReadonlyArray<Row>;
  done: 'Fixed' | 'Found';
  /** The title of a bug that shows the difference between the rows. */
  firstShown: string;
}>): ReactNode => {
  const columns = inColumns(rows);
  return (
    <SeriousBugExplorer
      bugs={columns}
      ways={rows.map(({ name }) => name)}
      done={done}
      startAt={Math.max(
        0,
        columns.findIndex((bug) => bug.title === firstShown),
      )}
    />
  );
};

/** Every serious bug as a column, with what each way of reviewing did. */
export const SeriousBugGrid = (): ReactNode => (
  <Grid
    rows={waysThatFixed}
    done="Fixed"
    firstShown="The unwrapped cookie holds only the year, not the person"
  />
);

/** The same bugs, with the reviews by GPT and Claude that found them. */
export const ReviewersBugGrid = (): ReactNode => (
  <Grid
    rows={reviewersThatFound}
    done="Found"
    firstShown="Pressing the shutter before the camera is ready crashes the app"
  />
);
