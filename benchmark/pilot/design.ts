import { taskIds } from '../../tests/acceptance/suite.ts';
import { profiles } from '../../tooling/profiles.ts';
import { schedule } from '../runner/schedule.ts';

export const pilot = {
  seed: 'arcbench-pilot-v1',
  repetitions: 3,
  tasks: taskIds,
  architectures: profiles.map(profile => profile.id),
  control: 'simple-monolith'
} as const;

export const pilotSchedule = schedule(pilot.tasks.map(id => ({ id })), pilot.architectures, pilot.repetitions, pilot.seed);
