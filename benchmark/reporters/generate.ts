import { aggregate, generate } from './results.ts';
import { repositoryRoot } from '../validators/artifacts.ts';

import { publishedRuns } from '../validators/submissions.ts';

const runs = publishedRuns(repositoryRoot);
generate(repositoryRoot, aggregate(runs), runs);
