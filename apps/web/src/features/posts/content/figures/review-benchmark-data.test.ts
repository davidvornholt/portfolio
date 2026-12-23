import { describe, expect, it } from 'bun:test';
import bugs from '../../../../../public/posts/short-prompt-beat-my-review-workflow/bugs.json' with {
  type: 'json',
};
import {
  foundByReview,
  lowEffort,
  partialRuns,
  reviewBenchmark,
  seriousBugs,
} from './review-benchmark-data';

const serious = bugs.filter((bug) => bug.severity === 'serious');
const small = bugs.filter((bug) => bug.severity === 'minor');
const counted = [...serious, ...small];

describe('the review benchmark', () => {
  it('draws the counts that the published list of bugs gives', () => {
    expect(serious).toHaveLength(seriousBugs);
    for (const way of reviewBenchmark) {
      const fixedBy = (list: typeof bugs): number =>
        list.filter((bug) => bug.result[way.key] === 'fixed').length;
      expect<number>(way.fixed).toBe(fixedBy(serious));
      expect<number>(way.useful).toBe(fixedBy(counted));
    }
  });

  it('draws the count for low effort that the later judge gave', () => {
    const fixed = serious.filter((bug) => bug.laterResult.low === 'fixed');
    expect(fixed).toHaveLength(lowEffort.fixed);
  });

  it('draws the share that Greptile Plus fixed of the bugs in its changes', () => {
    const [plus] = partialRuns;
    const known = serious.filter((bug) => plus.key in bug.result);
    expect(known).toHaveLength(plus.known);
    expect(
      known.filter((bug) => bug.result[plus.key] === 'fixed'),
    ).toHaveLength(plus.bugs);
  });

  it('draws in which review the published list says a bug was found', () => {
    for (const way of foundByReview) {
      const foundIn = (list: typeof bugs, review: number): number =>
        list.filter((bug) => bug.reportedInReview[way.key] === review).length;
      expect<ReadonlyArray<{ serious: number; small: number }>>([
        way.first,
        way.second,
        way.third,
      ]).toEqual(
        [1, 2, 3].map((review) => ({
          serious: foundIn(serious, review),
          small: foundIn(small, review),
        })),
      );
    }
  });
});
