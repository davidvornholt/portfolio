import { afterEach, describe, expect, it } from 'bun:test';
import { chmodSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const smokeScript = join(import.meta.dir, 'smoke.sh');

// Stands in for Docker: the container publishes the app on FAKE_PORT and runs
// while FAKE_RUNNING is true.
const fakeDocker = `#!/usr/bin/env bash
case "$1" in
  run) echo container-id ;;
  port) echo "127.0.0.1:$FAKE_PORT" ;;
  inspect)
    case "$3" in
      *Healthcheck*) echo '["NONE"]' ;;
      *NanoCpus*) echo 750000000 ;;
      *Running*) echo "$FAKE_RUNNING" ;;
    esac
    ;;
esac
`;

const directories: Array<string> = [];

afterEach(() => {
  for (const directory of directories.splice(0)) {
    rmSync(directory, { recursive: true, force: true });
  }
});

const runSmoke = async (port: number, running = true) => {
  const bin = mkdtempSync(join(tmpdir(), 'pr-preview-smoke-'));
  directories.push(bin);
  writeFileSync(join(bin, 'docker'), fakeDocker);
  chmodSync(join(bin, 'docker'), 0o755);
  const started = Date.now();
  const child = globalThis.Bun.spawn(['bash', smokeScript], {
    env: {
      ...globalThis.Bun.env,
      ...Object.fromEntries([
        ['PATH', `${bin}:${globalThis.Bun.env.PATH ?? ''}`],
        ['FAKE_PORT', String(port)],
        ['FAKE_RUNNING', String(running)],
        ['PR_PREVIEW_APP_IMAGE', 'pr-preview-app:build'],
        ['PR_PREVIEW_SMOKE_SECONDS', '2'],
      ]),
    },
    stdout: 'pipe',
    stderr: 'pipe',
  });
  const exitCode = await child.exited;
  return {
    exitCode,
    output: await new Response(child.stdout).text(),
    seconds: (Date.now() - started) / 1000,
  };
};

describe('the preview smoke hook', () => {
  it('passes once the published port answers', async () => {
    const server = globalThis.Bun.serve({
      port: 0,
      fetch: () => new Response('ok'),
    });
    try {
      expect((await runSmoke(Number(server.port))).exitCode).toBe(0);
    } finally {
      await server.stop(true);
    }
  });

  it('fails when the published port never answers', async () => {
    const server = globalThis.Bun.serve({
      port: 0,
      fetch: () => new Response('ok'),
    });
    const port = Number(server.port);
    await server.stop(true);
    const result = await runSmoke(port);
    expect(result.exitCode).not.toBe(0);
    expect(result.output).toContain('did not answer');
  });

  it('fails at the deadline when a response stalls', async () => {
    const server = globalThis.Bun.serve({
      port: 0,
      fetch: () => new Promise<Response>(() => undefined),
    });
    try {
      const result = await runSmoke(Number(server.port));
      expect(result.exitCode).not.toBe(0);
      expect(result.output).toContain('did not answer on / in time');
      expect(result.seconds).toBeLessThan(4);
    } finally {
      await server.stop(true);
    }
  });

  it('fails as soon as the container stops', async () => {
    const result = await runSmoke(1, false);
    expect(result.exitCode).not.toBe(0);
    expect(result.output).toContain('stopped before it answered');
    expect(result.seconds).toBeLessThan(1.5);
  });
});
