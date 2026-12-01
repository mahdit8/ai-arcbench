import { parseClaude } from '../../benchmark/collectors/claude.ts';
import { execute } from '../../benchmark/runner/process.ts';
import type { AgentAdapter } from '../../benchmark/runner/agent.ts';

const toolset = 'Read,Glob,Grep,Edit,Write';

export function cliArgs(model: string) {
  return ['--safe-mode', '--print', '--output-format', 'stream-json', '--verbose', '--model', model,
    '--no-session-persistence', '--strict-mcp-config', '--tools', toolset, '--permission-mode', 'acceptEdits'];
}

export function claudeCode(executable = 'claude'): AgentAdapter {
  return {
    async prepare() {
      const info = await execute(executable, ['--version'], { timeoutMs: 10000 });
      const version = /^(\d+\.\d+\.\d+) \(Claude Code\)\s*$/.exec(info.stdout.trim())?.[1];
      if (info.code !== 0 || !version) throw new Error('Install Claude Code and check that claude --version works.');

      const help = await execute(executable, ['--help'], { timeoutMs: 10000 });
      if (help.code !== 0 || !/(?:^|\s)--safe-mode(?=\s|[=,]|$)/.test(help.stdout)) {
        throw new Error('Update Claude Code to a CLI that supports --safe-mode.');
      }

      return {
        version,
        provider: process.env.CLAUDE_CODE_USE_BEDROCK === '1' ? 'aws-bedrock'
          : process.env.CLAUDE_CODE_USE_VERTEX === '1' ? 'google-vertex'
          : process.env.CLAUDE_CODE_USE_FOUNDRY === '1' ? 'azure-foundry'
          : process.env.ANTHROPIC_BASE_URL ? 'configured-gateway' : 'anthropic',
        settings: {
          mode: 'safe-mode', permissionMode: 'acceptEdits', permissionSource: 'cli',
          tools: toolset.split(','), sessionPersistence: false
        },
        async run(job) {
          const run = await execute(executable, cliArgs(job.model), {
            input: job.prompt, timeoutMs: job.timeoutMs, maxBytes: 8_000_000, signal: job.signal, cwd: job.root
          });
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
