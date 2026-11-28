import { aggregate, generate } from './results.ts';
import { repositoryRoot } from '../validators/artifacts.ts';

import { localRuns } from '../validators/submissions.ts';

const runs = localRuns(repositoryRoot);
generate(repositoryRoot, aggregate(runs), runs);
