import { join } from 'node:path';
import { parseClaude } from '../../benchmark/collectors/claude.ts';
import { dockerRun, mount } from '../../benchmark/runner/docker.ts';
import { execute } from '../../benchmark/runner/process.ts';
import type { AgentAdapter } from '../../benchmark/runner/agent.ts';

const toolset = 'Read,Glob,Grep,Edit,Write';

export function cliArgs(model: string, container = false) {
  return [container ? '--bare' : '--safe-mode', '--print', '--output-format', 'stream-json', '--verbose', '--model', model,
    '--no-session-persistence', '--strict-mcp-config', '--setting-sources', '', '--permission-mode', 'acceptEdits',
    '--permission-prompts', 'none', '--tools', toolset, '--allowedTools', toolset];
}

function parseVersion(result: Awaited<ReturnType<typeof execute>>) {
  const version = /^(\d+\.\d+\.\d+) \(Claude Code\)\s*$/.exec(result.stdout.trim())?.[1];
  if (result.code !== 0 || !version) throw new Error('Install Claude Code and check that claude --version works.');
  return version;
}

export function claudeCode(executable = 'claude'): AgentAdapter {
  return {
    async prepare(image) {
      if (image && !process.env.ANTHROPIC_API_KEY) {
        throw new Error('The optional Claude container uses ANTHROPIC_API_KEY. The local mode uses your existing Claude Code sign-in.');
      }
      const info = await (image
        ? dockerRun('arcbench-version-' + process.pid, [
          '--network', 'none', '--entrypoint', 'claude', image, '--version'
        ], { timeoutMs: 10000 })
        : execute(executable, ['--version'], { timeoutMs: 10000 }));
      const version = parseVersion(info);
      if (!image) {
        const help = await execute(executable, ['--help'], { timeoutMs: 10000 });
        if (help.code !== 0 || !help.stdout.includes('--safe-mode') || !help.stdout.includes('--permission-prompts')) {
          throw new Error('Update Claude Code to a CLI that supports --safe-mode and --permission-prompts.');
        }
      }

      return {
        version,
        provider: image ? 'anthropic' : process.env.CLAUDE_CODE_USE_BEDROCK === '1' ? 'aws-bedrock'
          : process.env.CLAUDE_CODE_USE_VERTEX === '1' ? 'google-vertex'
          : process.env.CLAUDE_CODE_USE_FOUNDRY === '1' ? 'azure-foundry'
          : process.env.ANTHROPIC_BASE_URL ? 'configured-gateway' : 'anthropic',
        settings: {
          mode: image ? 'bare' : 'safe-mode', permissionMode: 'acceptEdits',
          tools: toolset.split(','), sessionPersistence: false
        },
        async run(job) {
          const options = { input: job.prompt, timeoutMs: job.timeoutMs, maxBytes: 8_000_000, signal: job.signal };
          const run = image ? await dockerRun('arcbench-agent-' + job.id, [
            '-i', '--user', (process.getuid?.() ?? 1000) + ':' + (process.getgid?.() ?? 1000), '--workdir', '/work',
            '--env', 'ANTHROPIC_API_KEY', '--env', 'HOME=/tmp',
            '--env', 'DISABLE_TELEMETRY=1', '--env', 'DISABLE_ERROR_REPORTING=1',
            ...mount(job.root, '/work'),
            ...mount(join(job.root, 'architectures', job.profile), '/work/architectures/' + job.profile, false),
            '--entrypoint', 'claude', image, ...cliArgs(job.model, true)
          ], options) : await execute(executable, cliArgs(job.model), { ...options, cwd: job.root });

          const parsed = parseClaude(run.stdout);
          return {
            ...parsed, durationMs: run.durationMs, exitCode: run.code,
            outcome: run.error ?? (run.code === 0 || parsed.outcome === 'budget_exhausted' ? parsed.outcome : 'agent_error')
          };
        }
      };
    }
  };
}
