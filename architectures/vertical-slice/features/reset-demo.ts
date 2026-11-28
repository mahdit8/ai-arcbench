import { demo } from '../../../specification/demo.ts';
import type { Route } from '../../../tooling/routing.ts';
import { summary, type Data } from '../data.ts';

export function resetDemo(data: Data): Route {
  return {
    method: 'POST', path: '/demo/reset', status: 200,
    handle() {
      const ledger = demo();
      data.save(ledger);
      return ledger.map(summary);
    }
  };
}
