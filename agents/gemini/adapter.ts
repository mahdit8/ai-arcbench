import { parseGemini } from '../../benchmark/collectors/gemini.ts';
import { execute } from '../../benchmark/runner/process.ts';
import type { AgentAdapter } from '../../benchmark/runner/agent.ts';

export function cliArgs(model: string, prompt: string) {
  return ['--output-format', 'json', '--approval-mode', 'yolo', '--model', model, '--prompt', prompt];
}

export function gemini(executable = 'gemini'): AgentAdapter {
  return {
    async prepare() {
      const info = await execute(executable, ['--version'], { timeoutMs: 10000 });
      const version = /(\d+\.\d+\.\d+)/.exec(info.stdout.trim())?.[1];
      if (info.code !== 0 || !version) throw new Error('Install the Gemini CLI and check that gemini --version works.');

      const help = await execute(executable, ['--help'], { timeoutMs: 10000 });
      if (help.code !== 0 || !/(?:^|\s)--output-format(?=\s|[=,]|$)/.test(help.stdout)) {
        throw new Error('Update the Gemini CLI to a version that supports --output-format json.');
      }

      return {
        version,
        provider: process.env.GOOGLE_GENAI_USE_VERTEXAI === 'true' ? 'google-vertex'
          : process.env.GEMINI_API_KEY || process.env.GOOGLE_API_KEY ? 'google-ai-studio' : 'google-oauth',
        settings: {
          outputFormat: 'json', approvalMode: 'yolo', sessionPersistence: false
        },
        async run(job) {
          const run = await execute(executable, cliArgs(job.model, job.prompt), {
            timeoutMs: job.timeoutMs, maxBytes: 8_000_000, signal: job.signal, cwd: job.root
          });
          const parsed = parseGemini(run.stdout, job.model);
          return {
            ...parsed, durationMs: run.durationMs, exitCode: run.code,
            outcome: run.error ?? (run.code === 0 ? parsed.outcome : 'agent_error')
          };
        }
      };
    }
  };
}
