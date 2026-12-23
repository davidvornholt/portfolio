import { describe, expect, it } from 'bun:test';
import bugs from '../../../../../public/posts/short-prompt-beat-my-review-workflow/bugs.json' with {
  type: 'json',
};
import {
  foundByReview,
  reviewBenchmark,
  seriousBugs,
} from './review-benchmark-data';

const serious = bugs.filter((bug) => bug.severity === 'serious');
const counted = bugs.filter((bug) => bug.severity !== 'cosmetic');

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

  it('draws in which review the published list says a bug was found', () => {
    for (const way of foundByReview) {
      const foundIn = (review: number): number =>
        counted.filter((bug) => bug.reportedInReview[way.key] === review)
          .length;
      expect<ReadonlyArray<number>>([way.first, way.second, way.third]).toEqual(
        [1, 2, 3].map(foundIn),
      );
    }
  });
});
