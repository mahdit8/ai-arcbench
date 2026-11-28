import { join } from 'node:path';
import { parseClaude } from '../../benchmark/collectors/claude.ts';
import { dockerRun, mount } from '../../benchmark/runner/docker.ts';

type Job = {
  id: string; root: string; profile: string; model: string;
  prompt: string; budget: number; timeoutMs: number; image: string; signal: AbortSignal;
};

const toolset = 'Read,Glob,Grep,Edit,Write';

export const settings = {
  mode: 'bare', permissionMode: 'acceptEdits', tools: toolset.split(','), sessionPersistence: false
} as const;

export function cliArgs(model: string, budget: number) {
  return ['--bare', '--print', '--output-format', 'stream-json', '--verbose', '--model', model,
    '--no-session-persistence', '--strict-mcp-config', '--setting-sources', '', '--permission-mode', 'acceptEdits',
    '--permission-prompts', 'none', '--tools', toolset, '--allowedTools', toolset, '--max-budget-usd', String(budget)];
}

export async function claudeVersion(image: string) {
  const result = await dockerRun('arcbench-version-' + process.pid, [
    '--network', 'none', '--entrypoint', 'claude', image, '--version'
  ], { timeoutMs: 10000 });
  const version = /^(\d+\.\d+\.\d+) \(Claude Code\)\s*$/.exec(result.stdout)?.[1];
  if (result.code !== 0 || !version) throw new Error('The pinned image did not report its Claude Code version.');
  if (version !== '2.1.330') throw new Error('This adapter currently targets Claude Code 2.1.330.');
  return version;
}

export async function runClaude(job: Job) {
  const profilePath = 'architectures/' + job.profile;
  const user = (process.getuid?.() ?? 1000) + ':' + (process.getgid?.() ?? 1000);
  const run = await dockerRun('arcbench-agent-' + job.id, [
    '-i', '--user', user, '--workdir', '/work',
    '--env', 'ANTHROPIC_API_KEY', '--env', 'HOME=/tmp',
    '--env', 'DISABLE_TELEMETRY=1', '--env', 'DISABLE_ERROR_REPORTING=1',
    ...mount(job.root, '/work'),
    ...mount(join(job.root, profilePath), '/work/' + profilePath, false),
    '--entrypoint', 'claude', job.image, ...cliArgs(job.model, job.budget)
  ], { input: job.prompt, timeoutMs: job.timeoutMs, maxBytes: 8_000_000, signal: job.signal });

  const parsed = parseClaude(run.stdout);
  return {
    ...parsed, durationMs: run.durationMs, exitCode: run.code,
    outcome: run.error ?? (run.code === 0 || parsed.outcome === 'budget_exhausted' ? parsed.outcome : 'agent_error')
  };
}
