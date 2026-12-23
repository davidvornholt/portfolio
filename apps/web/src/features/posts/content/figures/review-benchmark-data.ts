/**
 * What each way of reviewing did over the 18 changes. `fixed` counts serious
 * bugs, and `minutes` and `dollars` are averages for one change. `useful`
 * counts the serious and small bugs it fixed, and `noise` the claimed
 * problems that weren't real, the needless changes and the bugs it caused.
 * `key` is its name in bugs.json. The counts for each change and the prices
 * behind them are in
 * public/posts/short-prompt-beat-my-review-workflow/evidence.md.
 */
export const reviewBenchmark = [
  {
    key: 'review-fix',
    name: 'review-fix, my workflow',
    shortName: 'review-fix',
    fixed: 17,
    minutes: 13,
    dollars: 5.95,
    useful: 66,
    noise: 34,
  },
  {
    key: 'medium',
    name: 'Short prompt, medium effort',
    shortName: 'Medium',
    fixed: 26,
    minutes: 15,
    dollars: 5.5,
    useful: 158,
    noise: 51,
  },
  {
    key: 'medium-fixes-only',
    name: 'The same, but later reviews read only the fixes',
    shortName: 'Fixes only',
    fixed: 22,
    minutes: 12,
    dollars: 4.28,
    useful: 108,
    noise: 25,
  },
  {
    key: 'high',
    name: 'Short prompt, high effort',
    shortName: 'High',
    fixed: 25,
    minutes: 26,
    dollars: 11.8,
    useful: 195,
    noise: 104,
  },
  {
    key: 'xhigh',
    name: 'Short prompt, extra-high effort',
    shortName: 'Extra-high',
    fixed: 29,
    minutes: 40,
    dollars: 18.41,
    useful: 216,
    noise: 82,
  },
  {
    key: 'greptile-base',
    name: 'Greptile Base',
    shortName: 'Greptile',
    fixed: 9,
    minutes: 12,
    dollars: 3.4,
    useful: 53,
    noise: 7,
  },
] as const;

export type ReviewKey = (typeof reviewBenchmark)[number]['key'];

/**
 * The short prompt at low effort. It ran later with another judge, so only the
 * price chart shows it. bugs.json has its results under `laterResult`.
 */
export const lowEffort = { key: 'low', fixed: 19, dollars: 4.09 } as const;

/** The serious bugs known in the 18 changes. */
export const seriousBugs = 31;

/**
 * The Greptile tiers that ran on only some of the changes. `known` counts the
 * serious bugs in those. Plus fixed its bugs in up to three reviews. Apex only
 * found them, in one review of each change.
 */
export const partialRuns = [
  { key: 'greptile-plus', bugs: 6, known: 20, dollars: 9.19 },
  { key: 'greptile-apex', bugs: 6, known: 13, dollars: 10 },
] as const;

/** The bugs that the first, second and third review found. */
export const foundByReview = [
  {
    key: 'review-fix',
    name: 'review-fix',
    first: { serious: 22, small: 104 },
    second: { serious: 1, small: 4 },
    third: { serious: 0, small: 0 },
  },
  {
    key: 'medium',
    name: 'Short prompt',
    first: { serious: 23, small: 83 },
    second: { serious: 1, small: 39 },
    third: { serious: 2, small: 20 },
  },
  {
    key: 'medium-fixes-only',
    name: 'Short prompt, then only the fixes',
    first: { serious: 23, small: 83 },
    second: { serious: 0, small: 3 },
    third: { serious: 0, small: 1 },
  },
] as const;

/** The words an agent reads: review-fix with its reviewers, and the prompt. */
export const instructionWords = { workflow: 920, prompt: 46 } as const;
