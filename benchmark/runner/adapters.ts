import { claudeCode } from '../../agents/claude-code/adapter.ts';
import { codex } from '../../agents/codex/adapter.ts';
import { gemini } from '../../agents/gemini/adapter.ts';
import type { AgentAdapter } from './agent.ts';

export const adapters = new Map<string, AgentAdapter>([
  ['claude-code', claudeCode()],
  ['codex', codex()],
  ['gemini', gemini()]
]);
