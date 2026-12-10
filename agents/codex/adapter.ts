import { parseCodex } from '../../benchmark/collectors/codex.ts';
import { execute } from '../../benchmark/runner/process.ts';
import type { AgentAdapter } from '../../benchmark/runner/agent.ts';

export function cliArgs(model: string, legacyFullAuto: boolean, ephemeral: boolean) {
  const command = legacyFullAuto
    ? ['exec', '--full-auto']
    : ['--ask-for-approval', 'never', 'exec', '--sandbox', 'workspace-write'];
  return [...command, '--json', '--skip-git-repo-check', ...(ephemeral ? ['--ephemeral'] : []), '--model', model, '-'];
}

export function codex(executable = 'codex'): AgentAdapter {
  return {
    async prepare() {
      const info = await execute(executable, ['--version'], { timeoutMs: 10000 });
      const version = /(\d+\.\d+\.\d+)/.exec(info.stdout.trim())?.[1];
      if (info.code !== 0 || !version) throw new Error('Install the Codex CLI and check that codex --version works.');

      const help = await execute(executable, ['exec', '--help'], { timeoutMs: 10000 });
      if (help.code !== 0 || !/(?:^|\s)--json(?=\s|[=,]|$)/.test(help.stdout)) {
        throw new Error('Update the Codex CLI to a version whose exec command supports --json.');
      }
      const legacyFullAuto = /(?:^|\s)--full-auto(?=\s|[=,]|$)/.test(help.stdout);
      const ephemeral = /(?:^|\s)--ephemeral(?=\s|[=,]|$)/.test(help.stdout);

      return {
        version,
        provider: process.env.OPENAI_BASE_URL ? 'configured-gateway' : 'openai',
        settings: {
          mode: 'exec', sandbox: 'workspace-write', approval: legacyFullAuto ? 'full-auto' : 'never',
          outputFormat: 'json', sessionPersistence: !ephemeral
        },
        async run(job) {
          const run = await execute(executable, cliArgs(job.model, legacyFullAuto, ephemeral), {
            input: job.prompt, timeoutMs: job.timeoutMs, maxBytes: 8_000_000, signal: job.signal, cwd: job.root
          });
          const parsed = parseCodex(run.stdout, job.model);
          return {
            ...parsed, durationMs: run.durationMs, exitCode: run.code,
            outcome: run.error ?? (run.code === 0 ? parsed.outcome : 'agent_error')
          };
        }
      };
    }
  };
}
