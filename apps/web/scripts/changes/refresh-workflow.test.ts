import { describe, expect, it } from 'bun:test';
import { siteVerdictsVariable } from '../pr-preview/publish-workflow-parts';
import { readWorkflow } from '../pr-preview/workflow-test-helpers';
import { at, isTree, stepsOf, type Tree } from '../pr-preview/workflow-tree';

// The monthly refresh reads the changes the way the daily publish does, but
// records the site's new verdicts, and a separate job proposes the result.

const parse = async (name: string): Promise<Tree> => {
  const parsed: unknown = globalThis.Bun.YAML.parse(await readWorkflow(name));
  if (!isTree(parsed)) {
    throw new Error(`${name} is not a mapping`);
  }
  return parsed;
};

const runsBun = /\bbun\b/u;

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
