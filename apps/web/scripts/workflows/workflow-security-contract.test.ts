import { describe, expect, it } from 'bun:test';
import { extractRunScript, readWorkflow } from './workflow-test-helpers';

const producer = await readWorkflow('publish-container.yml');
const rollBack = await readWorkflow('roll-back.yml');
const previewPrepare = await globalThis.Bun.file(
  new URL('../pr-preview/prepare.sh', import.meta.url),
).text();
const githubExpression = (expression: string): string =>
  `\${{ ${expression} }}`;
const buildJob = producer.slice(
  producer.indexOf('  build:'),
  producer.indexOf('  release:'),
);
const canonicalRepository = "github.repository == 'davidvornholt/portfolio'";
const mainRef = "github.ref == 'refs/heads/main'";

// These tests read the workflows as text. When each job of the publish
// workflow runs, what it may do, and which step may hold a secret or a token
// is checked on the parsed workflow by publish-workflow-contract.ts.

describe('chart data on publish', () => {
  it('fetches the day’s changes with read-only tokens before anything is built', () => {
    const clientId = buildJob.indexOf('secret-key: changes_app.client_id');
    const privateKey = buildJob.indexOf('secret-key: changes_app.private_key');
    const install = buildJob.indexOf('bun install --frozen-lockfile');
    const fetch = buildJob.indexOf('bun run --cwd apps/web changes:fetch');
    const build = buildJob.indexOf('name: Build and publish the commit image');

    expect(clientId).toBeGreaterThan(0);
    expect(privateKey).toBeGreaterThan(clientId);
    expect(install).toBeGreaterThan(privateKey);
    expect(fetch).toBeGreaterThan(install);
    expect(build).toBeGreaterThan(fetch);
  });

  it('says that a build is released only in the release build', () => {
    expect(previewPrepare).toContain('released: false}');
    expect(previewPrepare).not.toContain('released: true}');
    expect(buildJob).toContain('released: true}');
    expect(buildJob).not.toContain('released: false}');
  });
});

describe('production release boundary', () => {
  const releaseJob = producer.slice(producer.indexOf('  release:'));
  const releaseQueue = [
    '    concurrency:',
    '      group: app-release-portfolio',
    '      cancel-in-progress: false',
    '      queue: max',
  ].join('\n');
  const releasePermissions = [
    '    permissions:',
    '      contents: read',
    '      id-token: write',
    '      packages: write',
  ].join('\n');
  const knownHost =
    'known-host: prod-1.vornholt.online ssh-ed25519 AAAAC3NzaC1lZDI1NTE5AAAAIFkom7Y24gnBa9X+gUDBZvlCnXiuKTo87ROOtlMpgNH5';

  it('builds the pushed commit beside the gate with its revision bound', () => {
    expect(buildJob).toContain(
      `org.opencontainers.image.revision=${githubExpression('github.sha')}`,
    );
    expect(buildJob).toContain('provenance: false');
  });

  it('writes the layer cache only from the build a push starts', () => {
    expect(buildJob).toContain(
      'cache-from: type=registry,ref=ghcr.io/davidvornholt/portfolio:buildcache\n',
    );
    expect(buildJob).toContain(
      `cache-to: ${githubExpression("github.event_name == 'push' && 'type=registry,ref=ghcr.io/davidvornholt/portfolio:buildcache,mode=max,image-manifest=true,oci-mediatypes=true,compression=zstd' || ''")}\n`,
    );
  });

  it('releases only the gated exact commit digest through the queued host action', () => {
    expect(releaseJob).toContain(releaseQueue);
    expect(releaseJob).toContain('          persist-credentials: false');
    expect(releaseJob).toContain(`ref: ${githubExpression('github.sha')}`);
    expect(releaseJob).not.toContain('buildcache');
  });

  it('moves main only to a digest the host reports as live', () => {
    const moveMain = extractRunScript(
      producer,
      'Point the main tag at the released image',
    );

    expect(releaseJob).toContain(
      "if: steps.release.outputs.result == 'released' || steps.release.outputs.result == 'unchanged'",
    );
    expect(moveMain).toContain(
      'test "$(jq -er .portfolio.digest <<<"$APPS_JSON")" = "$BUILD_DIGEST"',
    );
    expect(moveMain).toContain('test "$resolved" = "$BUILD_DIGEST"');
  });

  it('no longer announces images to an infrastructure repository', () => {
    expect(producer).not.toContain('IMAGE_PROMOTION');
    expect(producer).not.toContain('image-bump');
  });

  it('rolls back from main of this repository in the same queue as releases', () => {
    expect(rollBack).toContain('name: Roll back');
    const triggers = rollBack.slice(
      rollBack.indexOf('\non:\n'),
      rollBack.indexOf('\npermissions: {}\n'),
    );
    expect(triggers).toStartWith('\non:\n  workflow_dispatch:\n    inputs:\n');
    expect(triggers.match(/^ {2}\S/gmu)).toEqual(['  w']);
    expect(rollBack).toContain(
      `\njobs:\n  roll-back:\n    if: ${canonicalRepository} && ${mainRef}\n`,
    );
    expect(rollBack).toContain(releasePermissions);
    expect(rollBack).toContain(releaseQueue);
    expect(rollBack).toContain('          ref: main');
    const steps = [
      '          command: status',
      '        continue-on-error: true\n        uses: docker/login-action@v4',
      '      - name: Refuse a rollback to the same commit',
      '          command: rollback',
    ].map((step) => rollBack.indexOf(step));
    expect(steps).not.toContain(-1);
    expect(steps).toEqual(steps.toSorted((left, right) => left - right));
    expect(rollBack).toContain(knownHost);
  });
});
