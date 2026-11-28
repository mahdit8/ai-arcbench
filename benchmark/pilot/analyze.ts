import { parseArgs } from 'node:util';
import { resolve } from 'node:path';
import { repositoryRoot } from '../validators/artifacts.ts';
import { analyzePilot, readPilotRuns } from './analysis.ts';

try {
  const { values } = parseArgs({ options: { input: { type: 'string' }, offline: { type: 'boolean' } } });
  if (!values.input) throw new Error('Supply the pilot output directory with --input.');
  const report = analyzePilot(readPilotRuns(repositoryRoot, resolve(values.input)), values.offline === true);
  console.log(JSON.stringify(report, null, 2));
  if (!report.complete) process.exitCode = 2;
} catch (error) {
  console.error(error instanceof Error ? error.message : 'Pilot analysis failed.');
  process.exitCode = 1;
}
