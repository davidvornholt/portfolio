const repositoryRoot = new URL('../../../../', import.meta.url);

export const readWorkflow = (name: string): Promise<string> =>
  globalThis.Bun.file(
    new URL(`.github/workflows/${name}`, repositoryRoot),
  ).text();

export const extractRunScript = (
  workflow: string,
  stepName: string,
): string => {
  const stepStart = workflow.indexOf(`      - name: ${stepName}\n`);
  if (stepStart === -1) {
    throw new Error(`Workflow step not found: ${stepName}`);
  }
  const runStart = workflow.indexOf('        run: |\n', stepStart);
  if (runStart === -1) {
    throw new Error(`Workflow step has no run script: ${stepName}`);
  }
  const lines = workflow
    .slice(runStart + '        run: |\n'.length)
    .split('\n');
  const scriptLines: Array<string> = [];
  for (const line of lines) {
    if (!(line.startsWith('          ') || line.length === 0)) {
      break;
    }
    scriptLines.push(line.slice(10));
  }
  return scriptLines.join('\n');
};
