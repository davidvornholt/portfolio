import { describe, expect, it } from 'bun:test';
import {
  existsSync,
  mkdirSync,
  mkdtempSync,
  readFileSync,
  rmSync,
  writeFileSync,
} from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import process from 'node:process';
import { siteVerdictsVariable } from '../pr-preview/publish-workflow-parts';
import { readWorkflow } from '../pr-preview/workflow-test-helpers';
import { at, isTree, stepsOf, type Tree } from '../pr-preview/workflow-tree';

const parse = async (name: string): Promise<Tree> => {
  const parsed: unknown = globalThis.Bun.YAML.parse(await readWorkflow(name));
  if (!isTree(parsed)) {
    throw new Error(`${name} is not a mapping`);
  }
  return parsed;
};

const runsBun = /\bbun\b/u;
// The script calls git with options before the subcommand.
const gitPush = /^git .*\bpush\b/mu;

const refresh = await parse('refresh-changes.yml');
const publish = await parse('publish-container.yml');

const stepsIn = (workflow: Tree, job: string): ReadonlyArray<Tree> =>
  stepsOf(workflow)
    .filter((step) => step.job === job)
    .map((step) => step.step);

const tokenSteps = (workflow: Tree, job: string): ReadonlyArray<Tree> =>
  stepsIn(workflow, job).filter((step) =>
    String(step.uses ?? '').startsWith('actions/create-github-app-token'),
  );

const fetchStep = (workflow: Tree, job: string): Tree => {
  const step = stepsIn(workflow, job).find((entry) =>
    String(entry.run ?? '').includes('changes:fetch'),
  );
  if (step === undefined) {
    throw new Error(`No fetch in ${job}`);
  }
  return step;
};

describe('monthly refresh of the chart data', () => {
  it('mints the same read-only tokens as the daily publish', () => {
    expect(tokenSteps(refresh, 'fetch')).toEqual(tokenSteps(publish, 'build'));
  });

  it('fetches like the daily publish, but records the new verdicts', () => {
    expect(at(fetchStep(refresh, 'fetch'), 'env')).toEqual({
      ...(at(fetchStep(publish, 'build'), 'env') as Tree),
      [siteVerdictsVariable]: 'record',
    });
  });

  it('can write only in the job that runs none of the dependencies', () => {
    expect(at(refresh, 'permissions')).toEqual({});
    expect(at(refresh, 'jobs', 'fetch', 'permissions')).toEqual({
      contents: 'read',
    });
    const propose = stepsIn(refresh, 'propose');
    expect(
      propose.filter((step) => runsBun.test(String(step.run ?? ''))),
    ).toEqual([]);
    expect(
      propose.filter((step) => String(step.uses ?? '').includes('setup-bun')),
    ).toEqual([]);
    const brokerKeys = stepsOf(refresh)
      .filter((step) =>
        String(at(step.step, 'with', 'secret-key') ?? '').startsWith(
          'broker_app.',
        ),
      )
      .map((step) => step.job);
    expect(brokerKeys).toEqual(['propose', 'propose']);
  });

  it('runs only on main of this repository', () => {
    for (const job of ['fetch', 'propose']) {
      const [first] = stepsIn(refresh, job);
      expect(first?.run).toBe('test "$GITHUB_REF" = refs/heads/main');
    }
    expect(at(refresh, 'jobs', 'fetch', 'if')).toBe(
      "github.repository == 'davidvornholt/portfolio' && github.ref == 'refs/heads/main'",
    );
    expect(at(refresh, 'jobs', 'propose', 'needs')).toBe('fetch');
  });
});

const runScript = (job: string, name: string): string => {
  const step = stepsIn(refresh, job).find((entry) => entry.name === name);
  if (typeof step?.run !== 'string') {
    throw new Error(`No script "${name}" in ${job}`);
  }
  return step.run;
};

// Runs a step's script with `gh` and `git` replaced by stubs that log each
// call and fail where `failing` matches the call's arguments.
const runWithStubs = (
  script: string,
  failing: string,
  env: ReadonlyArray<readonly [string, string]> = [],
  committedVerdicts = '{"changes": []}\n',
) => {
  const root = mkdtempSync(join(tmpdir(), 'portfolio-refresh-test-'));
  try {
    const bin = join(root, 'bin');
    mkdirSync(bin);
    const data = join(root, 'apps/web/src/features/changes/data');
    mkdirSync(data, { recursive: true });
    writeFileSync(join(data, 'site-verdicts.json'), committedVerdicts);
    for (const tool of ['gh', 'git']) {
      writeFileSync(
        join(bin, tool),
        `#!/usr/bin/env bash\necho "${tool} $*" >>"$STUB_LOG"\ncase "${tool} $*" in ${failing}) exit 1 ;; esac\n[ "${tool} $1" = "gh api" ] && echo check\nexit 0\n`,
        { mode: 0o755 },
      );
    }
    const log = join(root, 'calls.log');
    writeFileSync(log, '');
    const result = globalThis.Bun.spawnSync(['bash', '-c', script], {
      cwd: root,
      env: Object.fromEntries([
        ...env,
        ['PATH', `${bin}:${process.env.PATH ?? ''}`],
        ['STUB_LOG', log],
        ['GITHUB_OUTPUT', join(root, 'outputs')],
        ['RUNNER_TEMP', root],
      ]),
    });
    return {
      exitCode: result.exitCode,
      calls: readFileSync(log, 'utf8'),
      placedChanges: existsSync(join(data, 'changes.json'))
        ? readFileSync(join(data, 'changes.json'), 'utf8')
        : '',
    };
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
};

describe('the scripts of the refresh', () => {
  it('pushes nothing when it cannot list the open refresh pull requests', () => {
    const run = runWithStubs(
      runScript('propose', 'Open the pull request and let it merge itself'),
      "'gh pr list'*",
      [
        ['REPOSITORY', 'davidvornholt/portfolio'],
        ['RUN_URL', 'https://run'],
        ['GITHUB_SHA', 'abc'],
      ],
    );
    expect(run.exitCode).not.toBe(0);
    expect(run.calls).toContain('gh pr list');
    expect(run.calls).not.toMatch(gitPush);
  });

  const committedVerdicts =
    '{"changes": [{"number": 2, "verdict": "unchecked"}, {"number": 10, "verdict": "failed"}]}\n';

  const placeData = (changes: string, verdicts: string) => {
    const source = mkdtempSync(join(tmpdir(), 'portfolio-refresh-data-'));
    try {
      writeFileSync(join(source, 'changes.json'), changes);
      writeFileSync(join(source, 'site-verdicts.json'), verdicts);
      return runWithStubs(
        runScript('propose', 'Put the refreshed data in place'),
        "'git diff --quiet'",
        [['SOURCE', source]],
        committedVerdicts,
      );
    } finally {
      rmSync(source, { recursive: true, force: true });
    }
  };

  it('places data that adds verdicts', () => {
    const run = placeData(
      '{"days": []}\n',
      '{"changes": [{"number": 2, "verdict": "unchecked"}, {"number": 10, "verdict": "failed"}, {"number": 11, "verdict": "passed"}]}\n',
    );
    expect(run.exitCode).toBe(0);
    expect(run.placedChanges).toBe('{"days": []}\n');
    expect(run.calls).toContain('git diff --quiet');
  });

  it('refuses a data file that holds more than one JSON value', () => {
    const run = placeData('[]\n{}\n', committedVerdicts);
    expect(run.exitCode).not.toBe(0);
    expect(run.calls).not.toContain('git diff');
  });

  it('refuses to change or drop a recorded verdict', () => {
    for (const verdicts of [
      '{"changes": [{"number": 2, "verdict": "unchecked"}, {"number": 10, "verdict": "passed"}]}\n',
      '{"changes": [{"number": 10, "verdict": "failed"}]}\n',
    ]) {
      const run = placeData('{"days": []}\n', verdicts);
      expect(run.exitCode).not.toBe(0);
      expect(run.calls).not.toContain('git diff');
    }
  });
});
