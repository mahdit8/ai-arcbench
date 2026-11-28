import { spawn } from 'node:child_process';
import { performance } from 'node:perf_hooks';

type Options = {
  cwd?: string;
  env?: NodeJS.ProcessEnv;
  input?: string;
  timeoutMs: number;
  maxBytes?: number;
  signal?: AbortSignal;
};

export async function execute(executable: string, args: string[], options: Options) {
  const started = performance.now();
  return await new Promise<{
    code: number | null; stdout: string; durationMs: number;
    error: 'spawn_error' | 'timeout' | 'output_limit' | 'canceled' | null;
  }>(resolve => {
    const child = spawn(executable, args, {
      cwd: options.cwd, env: options.env, detached: process.platform !== 'win32',
      stdio: [options.input === undefined ? 'ignore' : 'pipe', 'pipe', 'ignore']
    });
    const chunks: Buffer[] = [];
    let bytes = 0;
    let error: 'spawn_error' | 'timeout' | 'output_limit' | 'canceled' | null = null;
    let finished = false;
    function finish(code: number | null) {
      if (finished) return;
      finished = true;
      clearTimeout(timer);
      options.signal?.removeEventListener('abort', abort);
      resolve({ code, error, stdout: Buffer.concat(chunks).toString('utf8'), durationMs: Math.round(performance.now() - started) });
    }

    function terminate(reason: 'timeout' | 'output_limit' | 'canceled') {
      if (error || finished) return;
      error = reason;
      if (!child.pid) return;
      try {
        if (process.platform === 'win32') child.kill('SIGKILL');
        else process.kill(-child.pid, 'SIGKILL');
      } catch {
        // The process may have already exited.
      }
    }

    const abort = () => terminate('canceled');
    const timer = setTimeout(() => terminate('timeout'), options.timeoutMs);
    child.stdout!.on('data', (chunk: Buffer) => {
      bytes += chunk.length;
      if (bytes > (options.maxBytes ?? 2_000_000)) terminate('output_limit');
      else chunks.push(chunk);
    });
    child.once('error', () => {
      error = 'spawn_error';
      finish(null);
    });
    child.once('close', finish);
    options.signal?.addEventListener('abort', abort, { once: true });
    if (options.signal?.aborted) abort();
    if (options.input !== undefined) {
      child.stdin!.on('error', () => {});
      child.stdin!.end(options.input);
    }
  });
}
