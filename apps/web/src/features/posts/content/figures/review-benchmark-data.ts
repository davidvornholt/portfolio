/**
 * What each way of reviewing did over the 18 changes: the serious bugs it
 * fixed, and its average time and price for one change. The counts for each
 * change and the prices behind them are in
 * public/posts/short-prompt-beat-my-review-workflow/evidence.md.
 */
export const reviewBenchmark = [
  { name: 'review-fix, my workflow', fixed: 17, minutes: 13, dollars: 5.95 },
  { name: 'Short prompt, medium effort', fixed: 26, minutes: 15, dollars: 5.5 },
  {
    name: 'The same, but later reviews read only the fixes',
    fixed: 22,
    minutes: 12,
    dollars: 4.28,
  },
  { name: 'Short prompt, high effort', fixed: 25, minutes: 26, dollars: 11.8 },
  {
    name: 'Short prompt, extra-high effort',
    fixed: 29,
    minutes: 40,
    dollars: 18.41,
  },
  { name: 'Greptile Base', fixed: 9, minutes: 12, dollars: 3.4 },
] as const;

/** The serious bugs known in the 18 changes. */
export const seriousBugs = 31;
