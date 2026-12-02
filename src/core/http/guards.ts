import type { FastifyRequest, preHandlerAsyncHookHandler } from 'fastify';
import type { Action } from '../../constants/domain/roles.js';
import { can } from '../../modules/team/index.js';
import { forbidden } from '../errors.js';

// preHandlers every route picks from.
export interface Guards {
  // A member (valid token + member record); the token is not checked for revocation.
  requireUser: preHandlerAsyncHookHandler;
  // A member whose token is also checked for revocation (role-gated routes).
  requireUserChecked: preHandlerAsyncHookHandler;
  // Any Firebase user, revocation checked (accepting an invitation, leaving the company).
  requireSignedIn: preHandlerAsyncHookHandler;
}

// A member whose role may do `action` (runs after requireUser).
export function requireAction(action: Action): preHandlerAsyncHookHandler {
  return async function allowed(request: FastifyRequest): Promise<void> {
    if (!can(request.member.role, action)) {
      throw forbidden();
    }
  };
}

// requireUserChecked, then the role check.
export function memberMay(guards: Guards, action: Action): preHandlerAsyncHookHandler[] {
  return [guards.requireUserChecked, requireAction(action)];
}
