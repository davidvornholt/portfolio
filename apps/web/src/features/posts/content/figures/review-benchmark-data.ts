/**
 * What each way of reviewing did over the 18 changes. The counts for each
 * change, and where the averages come from, are in
 * public/posts/review-fix-versus-greptile/evidence.md.
 */

/** The serious bugs known in the 18 changes, and all serious and minor bugs known in them. */
export const seriousBugs = 31;
export const allBugs = 292;

type Share = Readonly<{ count: number; of: number }>;

export type WayOfReviewing = Readonly<{
  /** Its name in bugs.json. */
  key: string;
  name: string;
  /** Next to its square in the chart, one entry for each line. */
  label: ReadonlyArray<string>;
  about: string;
  /** What the star in its label stands for. */
  starNote?: string;
  family: 'review-fix' | 'prompt' | 'fable' | 'greptile';
  serious: Share;
  /** Serious and minor bugs, or null when only the serious ones were counted. */
  all: Share | null;
  /**
   * Averages for one change. Null is what isn't known. A price has four
   * decimals where rounding it would change the price per serious bug.
   */
  dollars: number;
  minutes: number | null;
  outputTokens: number | null;
}>;

export const waysOfReviewing = [
  {
    key: 'new-review-fix',
    name: 'review-fix',
    label: ['review-fix', 'GPT-6.3 Astra, medium'],
    about:
      'My workflow since December 23. GPT-6.3 Astra reads the whole change at medium effort, up to three times, and Claude checks the security of risky changes.',
    family: 'review-fix',
    serious: { count: 28, of: seriousBugs },
    all: { count: 174, of: allBugs },
    dollars: 7.6451,
    minutes: 17.1,
    outputTokens: 71_700,
  },
  {
    key: 'review-fix-claude-second',
    name: 'review-fix with Opus as second reviewer',
    label: ['review-fix', 'Astra, then Opus 5.6'],
    about:
      'The same workflow, but Claude Opus 5.6 does the second review instead of GPT-6.3 Astra, also at medium effort.',
    family: 'review-fix',
    serious: { count: 26, of: seriousBugs },
    all: { count: 161, of: allBugs },
    dollars: 5.9022,
    minutes: 15.9,
    outputTokens: 73_600,
  },
  {
    key: 'review-fix',
    name: 'review-fix before December 23',
    label: ['Old review-fix', 'GPT-6.3 Astra, medium'],
    about:
      'Several specialised reviewers, GPT-6.3 Astra at medium effort, read the change once. After that, they read only the fixes. Claude did two security reviews that GPT refused.',
    family: 'review-fix',
    serious: { count: 17, of: seriousBugs },
    all: { count: 66, of: allBugs },
    dollars: 5.85,
    minutes: 12.8,
    outputTokens: 54_100,
  },
  {
    key: 'low',
    name: 'Short prompt, low effort',
    label: ['GPT-6.3 Astra, low'],
    about: 'The 46-word prompt, with GPT-6.3 Astra reviewing at low effort.',
    family: 'prompt',
    serious: { count: 19, of: seriousBugs },
    all: { count: 117, of: allBugs },
    dollars: 4.09,
    minutes: 11.1,
    outputTokens: 34_500,
  },
  {
    key: 'medium',
    name: 'Short prompt, medium effort',
    label: ['GPT-6.3 Astra, medium'],
    about: 'The 46-word prompt, with GPT-6.3 Astra reviewing at medium effort.',
    family: 'prompt',
    serious: { count: 26, of: seriousBugs },
    all: { count: 158, of: allBugs },
    dollars: 5.5,
    minutes: 14.6,
    outputTokens: 43_800,
  },
  {
    key: 'high',
    name: 'Short prompt, high effort',
    label: ['GPT-6.3 Astra, high'],
    about: 'The 46-word prompt, with GPT-6.3 Astra reviewing at high effort.',
    family: 'prompt',
    serious: { count: 25, of: seriousBugs },
    all: { count: 195, of: allBugs },
    dollars: 11.8,
    minutes: 26.4,
    outputTokens: 77_200,
  },
  {
    key: 'xhigh',
    name: 'Short prompt, extra-high effort',
    label: ['GPT-6.3 Astra, extra-high'],
    about:
      'The 46-word prompt, with GPT-6.3 Astra reviewing at extra-high effort.',
    family: 'prompt',
    serious: { count: 29, of: seriousBugs },
    all: { count: 216, of: allBugs },
    dollars: 18.4067,
    minutes: 39.6,
    outputTokens: 103_300,
  },
  {
    key: 'fable',
    name: 'Short prompt, Fable 5.2',
    label: ['Fable 5.2, medium'],
    about:
      'The 46-word prompt, with Claude Fable 5.2 reviewing at medium effort instead of GPT-6.3 Astra.',
    family: 'fable',
    serious: { count: 19, of: seriousBugs },
    all: { count: 105, of: allBugs },
    dollars: 11.6583,
    minutes: 25.7,
    outputTokens: 122_700,
  },
  {
    key: 'greptile-base',
    name: 'Greptile Base',
    label: ['Greptile Base'],
    about: 'The short prompt with Greptile’s standard tier as the reviewer.',
    family: 'greptile',
    serious: { count: 9, of: seriousBugs },
    all: { count: 53, of: allBugs },
    dollars: 3.4,
    minutes: 11.7,
    outputTokens: null,
  },
  {
    key: 'greptile-plus',
    name: 'Greptile Plus',
    label: ['Greptile Plus*'],
    about:
      'Greptile’s deeper tier. It ran on only five of the larger changes, so it is measured on their bugs.',
    starNote: 'Greptile Plus reviewed only five of the 18 changes.',
    family: 'greptile',
    serious: { count: 6, of: 20 },
    all: { count: 30, of: 160 },
    dollars: 9.19,
    minutes: 18.8,
    outputTokens: null,
  },
  {
    key: 'greptile-apex',
    name: 'Greptile Apex',
    label: ['Greptile Apex*'],
    about:
      'Greptile’s deepest tier. It reviewed only two changes, once each, and nothing was fixed. This counts what it found.',
    starNote:
      'Greptile Apex reviewed only two and fixed nothing, so its square shows the bugs it found.',
    family: 'greptile',
    serious: { count: 6, of: 13 },
    all: null,
    dollars: 10,
    minutes: null,
    outputTokens: null,
  },
] as const satisfies ReadonlyArray<WayOfReviewing>;

/** The bugs that the first, second and third review found. */
export const foundByReview = [
  {
    key: 'review-fix',
    name: 'Old review-fix',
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

/** The words an agent reads: each review-fix with its reviewers' instructions, and the prompt. */
export const instructionWords = {
  oldWorkflow: 920,
  newWorkflow: 253,
  prompt: 46,
} as const;
