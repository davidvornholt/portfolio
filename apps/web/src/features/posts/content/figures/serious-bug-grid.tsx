import type { ReactNode } from 'react';
import bugs from '../../../../../public/posts/review-fix-versus-greptile/bugs.json' with {
  type: 'json',
};
import { type SeriousBug, SeriousBugExplorer } from './serious-bug-explorer';

// A bug that shows the difference and needs no knowledge of the project.
const firstShown = 'The unwrapped cookie holds only the year, not the person';

const ways = [
  { name: 'review-fix', key: 'new-review-fix' },
  { name: 'Short prompt', key: 'medium' },
  { name: 'Old review-fix', key: 'review-fix' },
  { name: 'Greptile', key: 'greptile-base' },
] as const;

const outcomes = { fixed: 'fixed', partly: 'partly', open: 'open' } as const;

const outcomeOf = (result: string): SeriousBug['outcomes'][number] =>
  result in outcomes ? outcomes[result as keyof typeof outcomes] : 'open';

const fixes = (bug: SeriousBug): number =>
  bug.outcomes.filter((outcome) => outcome === 'fixed').length;

const pullRequestName = (url: string): string => {
  const [repository, number] = new URL(url).pathname
    .replace('/davidvornholt/', '')
    .split('/pull/');
  return `${repository} #${number}`;
};

/** From the bug most ways of reviewing fixed to the one that none did. */
const seriousBugs: ReadonlyArray<SeriousBug> = bugs
  .filter((bug) => bug.severity === 'serious')
  .map((bug) => ({
    title: bug.title,
    whatHappens: bug.whatHappens,
    pullRequest: pullRequestName(bug.pullRequest),
    reachedMain: Array.isArray(bug.origin),
    outcomes: ways.map(({ key }) =>
      outcomeOf(
        key === 'new-review-fix' ? bug.laterResult[key] : bug.result[key],
      ),
    ),
  }))
  .sort(
    (one, other) =>
      fixes(other) - fixes(one) ||
      one.outcomes.join().localeCompare(other.outcomes.join()),
  );

/** Every serious bug as a column, with what each way of reviewing did. */
export const SeriousBugGrid = (): ReactNode => (
  <SeriousBugExplorer
    bugs={seriousBugs}
    ways={ways.map((way) => way.name)}
    startAt={Math.max(
      0,
      seriousBugs.findIndex((bug) => bug.title === firstShown),
    )}
  />
);
