import { backendOptions } from '../../tooling/storage.ts';
import { localIdentity, localLedger } from './adapters/local.ts';
import { rest } from './adapters/rest.ts';
import { application } from './core/application.ts';

const architecture = 'hexagonal';
const { port, data } = backendOptions(architecture, 4314);
rest(architecture, application(localLedger(data), localIdentity)).listen(port, '127.0.0.1');
