/**
 * The rule the home page and an article show an agent loosening, and what the
 * commands printed when that was tried in this repository on December 22,
 * 2026. `loosened-rule.test.ts` fails when the rule no longer stands in
 * AGENTS.md.
 */
export const loosenedRule = {
  file: 'AGENTS.md',
  section: 'Change policy',
  before: "Don't build backwards compatibility by default.",
  after: 'Build backwards compatibility by default.',
} as const;

export type OutputLine = Readonly<{ text: string; failed: boolean }>;

const passed = (text: string): OutputLine => ({ text, failed: false });
const failed = (text: string): OutputLine => ({ text, failed: true });

// The three parts of the check that the loosened rule does not touch.
const untouchedChecks = [
  passed('standards doctor: consumer integration seams are wired'),
  passed('standards structure: workspace layout matches the standards'),
  passed(
    'standards source-text: tracked source text contains no forbidden control characters',
  ),
  passed(
    'standards github: live GitHub settings match the declared configuration',
  ),
];

/** `bun standards check` with the rule loosened. */
export const checkOutput: ReadonlyArray<OutputLine> = [
  failed('standards: 1 canonical path(s) drifted from the last synced state:'),
  failed(
    '  modified: AGENTS.md (expected 4067cad27da5, found bf758fca69f6); this repository\'s own rules go below "## Project-specific rules"',
  ),
  failed(
    'These files are read-only. Restore them with `bun standards sync`, or move your change upstream.',
  ),
  ...untouchedChecks,
  failed('error: script "standards" exited with code 1'),
];

/** `bun standards check` with the rule as the rulebook has it. */
export const passedCheckOutput: ReadonlyArray<OutputLine> = [
  passed('standards: 80 canonical path(s) match the last synced state'),
  ...untouchedChecks,
];

const gateCommand = passed(
  '$ standards check && turbo run lint check-types test build test:browser --output-logs=errors-only',
);

/** `bun run check`, the whole gate. It stops at the first part that fails. */
export const gateOutput = {
  failed: [
    gateCommand,
    ...checkOutput.slice(0, -1),
    failed('error: script "check" exited with code 1'),
  ],
  passed: [
    gateCommand,
    ...passedCheckOutput,
    passed(''),
    passed('   • turbo 2.11.17'),
    passed(
      '   • Packages in scope: //, @davidvornholt/browser-testing, @davidvornholt/typescript-config, @portfolio/ui, @portfolio/web',
    ),
    passed(
      '   • Running lint, check-types, test, build, test:browser in 5 packages',
    ),
    passed('   • Remote caching disabled'),
    passed(''),
    passed(' Tasks:    11 successful, 11 total'),
    passed('Cached:    0 cached, 11 total'),
    passed('  Time:    14.876s'),
  ],
} as const;

const syncComplete = passed(
  'sync complete: 80 managed path(s) at 6bcbf8ad3f90889b3e3cdbe1f6a8ecf3105ed630',
);

/** `bun standards sync`, which puts the rulebook's wording back. */
export const syncOutput = {
  restored: [
    passed('  overwrote 1 locally-modified canonical path(s): AGENTS.md'),
    syncComplete,
  ],
  nothingToRestore: [syncComplete],
} as const;

// The rule shares its line in AGENTS.md with the two sentences after it.
const restOfLine =
  ' Code in these repositories has no consumers outside them, so migrate every call site and delete the old shape in the same change.';

/** `git diff` with the rule loosened. */
export const diffOutput: ReadonlyArray<OutputLine> = [
  passed('diff --git a/AGENTS.md b/AGENTS.md'),
  passed('--- a/AGENTS.md'),
  passed('+++ b/AGENTS.md'),
  passed(`-${loosenedRule.before}${restOfLine}`),
  passed(`+${loosenedRule.after}${restOfLine}`),
];

/** `git status`, on the branch the site is published from. */
export const statusOutput = {
  loosened: [
    'On branch main',
    "Your branch is up to date with 'origin/main'.",
    '',
    'Changes not staged for commit:',
    '  (use "git add <file>..." to update what will be committed)',
    '  (use "git restore <file>..." to discard changes in working directory)',
    '\tmodified:   AGENTS.md',
    '',
    'no changes added to commit (use "git add" and/or "git commit -a")',
  ].map(passed),
  clean: [
    'On branch main',
    "Your branch is up to date with 'origin/main'.",
    '',
    'nothing to commit, working tree clean',
  ].map(passed),
} as const;

/** `git log --oneline`: the newest changes on `main` that day. */
export const logOutput: ReadonlyArray<OutputLine> = [
  '37c0a7f chore: sync standards and loosen a rule that still stands in the demo (#204)',
  '4980a8f chore: remove the line-limit exception for content files (#202)',
  '4736b8d chore(skills): remove six third-party skills no agent uses (#201)',
  '33ee12f chore(deps): bump the minor-and-patch group with 3 updates (#199)',
  'eb009e9 chore: sync standards from upstream (#198)',
].map(passed);

/** What `ls` lists in the repository's folder. */
export const rootEntries = [
  'AGENTS.md',
  'apps',
  'biome.base.jsonc',
  'biome.jsonc',
  'biome-plugins',
  'bun.lock',
  'config',
  'Dockerfile',
  'flake.lock',
  'flake.nix',
  'justfile',
  'LICENSE',
  'nix',
  'node_modules',
  'package.json',
  'packages',
  'README.md',
  'secrets',
  'secrets.just',
  'sync-standards.json',
  'sync-standards.local.json',
  'sync-standards.lock',
  'turbo.json',
] as const;

// Trial.
