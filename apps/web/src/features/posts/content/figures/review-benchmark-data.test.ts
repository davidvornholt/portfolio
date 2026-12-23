import { describe, expect, it } from 'bun:test';
import bugs from '../../../../../public/posts/short-prompt-beat-my-review-workflow/bugs.json' with {
  type: 'json',
};
import { reviewBenchmark, seriousBugs } from './review-benchmark-data';

// The order of the approaches in the chart, by their names in bugs.json.
const approaches = [
  'review-fix',
  'medium',
  'medium-fixes-only',
  'high',
  'xhigh',
  'greptile-base',
] as const;

describe('the review benchmark', () => {
  it('draws the counts that the published list of bugs gives', () => {
    const serious = bugs.filter((bug) => bug.severity === 'serious');
    expect(serious).toHaveLength(seriousBugs);
    expect(reviewBenchmark.map((way): number => way.fixed)).toEqual(
      approaches.map(
        (name) => serious.filter((bug) => bug.result[name] === 'fixed').length,
      ),
    );
  });
});
