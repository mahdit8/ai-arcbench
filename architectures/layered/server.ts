import { backendOptions } from '../../tooling/storage.ts';
import { controller } from './controller.ts';
import { openRepository } from './repository.ts';
import { createService } from './service.ts';

const architecture = 'layered';
const { port, data } = backendOptions(architecture, 4312);
controller(createService(openRepository(data)), architecture).listen(port, '127.0.0.1');
