import { serveRoutes } from '../../tooling/routing.ts';
import { backendOptions } from '../../tooling/storage.ts';
import { openData } from './data.ts';
import { addExpense } from './features/add-expense.ts';
import { addMember } from './features/add-member.ts';
import { createGroup } from './features/create-group.ts';
import { readLedger } from './features/read-ledger.ts';
import { recordSettlement } from './features/record-settlement.ts';
import { resetDemo } from './features/reset-demo.ts';

const architecture = 'vertical-slice';
const options = backendOptions(architecture, 4315);
const data = openData(options.data);
serveRoutes(architecture, [
  ...readLedger(data), createGroup(data), addMember(data), addExpense(data), recordSettlement(data), resetDemo(data)
]).listen(options.port, '127.0.0.1');
