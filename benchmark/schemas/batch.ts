import type { TaskId } from '../../tests/acceptance/suite.ts';
import type { TaskVersion } from '../runner/task.ts';
import type { IsolationMode } from './run.ts';

export type Batch = {
  schemaVersion: 1;
  batchId: string;
  contributor: string | null;
  startedAt: string;
  agent: string;
  model: string;
  isolationMode: IsolationMode;
  synthetic: boolean;
  mockReference: boolean;
  architectures: string[];
  tasks: TaskId[];
  taskVersion?: TaskVersion;
  publication?: 'passed-only';
  repeat: number;
  seed: string;
  attempts: {
    order: number;
    runId: string | null;
    manifestSha256: string | null;
    missingReason: 'batch-interrupted' | 'not-passed' | null;
  }[];
};
