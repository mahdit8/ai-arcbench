import { randomUUID } from 'node:crypto';
import type { Route } from '../../../tooling/routing.ts';
import { requiredLabel, type Data } from '../data.ts';

export function addMember(data: Data): Route {
  return {
    method: 'POST', path: '/groups/:groupId/members', status: 201, parseBody: true,
    handle({ groupId, body }) {
      const group = data.requireGroup(groupId);
      const member = { id: randomUUID(), name: requiredLabel(body.name) };
      data.update(groupId, { members: group.members.concat(member) });
      return member;
    }
  };
}
