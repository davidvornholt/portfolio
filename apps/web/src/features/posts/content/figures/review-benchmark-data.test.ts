import { describe, expect, it } from 'bun:test';
import bugs from '../../../../../public/posts/review-fix-versus-greptile/bugs.json' with {
  type: 'json',
};
import {
  allBugs,
  foundByReview,
  seriousBugs,
  type WayOfReviewing,
  waysOfReviewing,
} from './review-benchmark-data';

const serious = bugs.filter((bug) => bug.severity === 'serious');
const small = bugs.filter((bug) => bug.severity === 'minor');
const counted = [...serious, ...small];

describe('the review benchmark', () => {
  it('draws the counts that the published list of bugs gives', () => {
    expect(serious).toHaveLength(seriousBugs);
    expect(counted).toHaveLength(allBugs);
    const ways: ReadonlyArray<WayOfReviewing> = waysOfReviewing;
    // One review by Apex found its bugs, and the list says only what was fixed.
    for (const way of ways.filter(({ key }) => key !== 'greptile-apex')) {
      const share = (
        list: typeof bugs,
      ): Readonly<{ count: number; of: number }> => {
        const results = list.flatMap((bug) => {
          const result = { ...bug.result, ...bug.laterResult };
          return way.key in result
            ? [result[way.key as keyof typeof result]]
            : [];
        });
        return {
          count: results.filter((result) => result === 'fixed').length,
          of: results.length,
        };
      };
      expect(way.serious).toEqual(share(serious));
      expect(way.all).toEqual(share(counted));
    }
  });

  it('is right that review-fix fixed every serious bug that Greptile fixed', () => {
    const onlyGreptile = serious.filter(
      (bug) =>
        bug.result['greptile-base'] === 'fixed' &&
        bug.laterResult['new-review-fix'] !== 'fixed',
    );
    expect(onlyGreptile).toEqual([]);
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

  it('is right about how many serious bugs GPT and Claude found', () => {
    const found = (
      isFound: (by: (typeof bugs)[number]['foundBy']) => boolean,
    ): number => serious.filter((bug) => isFound(bug.foundBy)).length;
    expect({
      gpt: found((by) => by.gptFirst),
      claude: found((by) => by.claudeFirst),
      onlyGpt: found((by) => by.gptFirst && !by.claudeFirst),
      onlyClaude: found((by) => by.claudeFirst && !by.gptFirst),
      gptTwice: found((by) => by.gptFirst || by.gptSecond),
      gptThenClaude: found((by) => by.gptFirst || by.claudeSecond),
    }).toEqual({
      gpt: 23,
      claude: 23,
      onlyGpt: 3,
      onlyClaude: 3,
      gptTwice: 24,
      gptThenClaude: 27,
    });
  });
});
