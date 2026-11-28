import { randomUUID } from 'node:crypto';
import { HttpError } from '../../../tooling/http.ts';
import type { Route } from '../../../tooling/routing.ts';
import { requiredLabel, summary, type Data, type GroupRecord } from '../data.ts';

export function createGroup(data: Data): Route {
  return {
    method: 'POST', path: '/groups', status: 201, parseBody: true,
    handle({ body }) {
      const currency = body.currency;
      if (typeof currency !== 'string' || !/^[A-Z]{3}$/.test(currency)) {
        throw new HttpError(400, 'Enter a three-letter uppercase currency code.');
      }
      const group: GroupRecord = {
        id: randomUUID(), createdAt: new Date().toISOString(), name: requiredLabel(body.name),
        currency, members: [], expenses: [], settlements: []
      };
      data.save(data.read().concat(group));
      return summary(group);
    }
  };
}
