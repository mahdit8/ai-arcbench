import { randomUUID } from 'node:crypto';
import { backendOptions } from '../../tooling/storage.ts';
import { cleanHttp } from './adapters/http.ts';
import { snapshotGateway } from './adapters/snapshot.ts';
import { splitBill } from './use-cases/split-bill.ts';

const architecture = 'clean';
const { port, data } = backendOptions(architecture, 4313);
const app = splitBill(snapshotGateway(data), randomUUID, () => new Date().toISOString());
cleanHttp(architecture, app).listen(port, '127.0.0.1');
