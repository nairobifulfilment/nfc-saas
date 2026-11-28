import crypto from 'node:crypto';
import type { Request, Response, NextFunction } from 'express';
import { db } from './db.ts';

export const ROLES = [
  'SUPER_ADMIN',
  'COMPANY_ADMIN',
  'OPERATIONS_MANAGER',
  'WAREHOUSE_MANAGER',
  'RECEIVING_OFFICER',
  'INVENTORY_CONTROLLER',
  'PICKER',
  'PACKER',
  'DISPATCH_MANAGER',
  'DISPATCHER',
  'COURIER_MANAGER',
  'DRIVER',
  'CALL_CENTRE_MANAGER',
  'CALL_CENTRE_AGENT',
  'FINANCE_MANAGER',
  'FINANCE_OFFICER',
  'MERCHANT_ACCOUNT_MANAGER',
  'MERCHANT_ADMIN',
  'MERCHANT_STAFF',
  'MERCHANT_FINANCE',
  'AUDITOR',
] as const;

export type UserRole = (typeof ROLES)[number];

export interface AuthUser {
  id: number;
  email: string;
  full_name: string;
  role: UserRole;
  merchant_id: number | null;
  is_active: number;
  mfa_enabled: number;
}

export interface AuthedRequest extends Request {
  user?: AuthUser;
}

export const INTERNAL_STAFF_ROLES: UserRole[] = [
  'SUPER_ADMIN',
  'COMPANY_ADMIN',
  'OPERATIONS_MANAGER',
  'WAREHOUSE_MANAGER',
  'RECEIVING_OFFICER',
  'INVENTORY_CONTROLLER',
  'PICKER',
  'PACKER',
  'DISPATCH_MANAGER',
  'DISPATCHER',
  'COURIER_MANAGER',
  'DRIVER',
  'CALL_CENTRE_MANAGER',
  'CALL_CENTRE_AGENT',
  'FINANCE_MANAGER',
  'FINANCE_OFFICER',
  'MERCHANT_ACCOUNT_MANAGER',
  'AUDITOR',
];

export const MERCHANT_ROLES: UserRole[] = [
  'MERCHANT_ADMIN',
  'MERCHANT_STAFF',
  'MERCHANT_FINANCE',
];

export function hashPassword(password: string): string {
  const salt = crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(password, salt, 64).toString('hex');
  return `${salt}:${derived}`;
}

export function verifyPassword(password: string, storedHash: string): boolean {
  const [salt, hash] = storedHash.split(':');
  if (!salt || !hash) return false;
  const derived = crypto.scryptSync(password, salt, 64);
  const hashBuf = Buffer.from(hash, 'hex');
  if (derived.length !== hashBuf.length) return false;
  return crypto.timingSafeEqual(derived, hashBuf);
}

export function generateSessionToken(): { rawToken: string; tokenHash: string } {
  const rawToken = crypto.randomBytes(32).toString('hex');
  const tokenHash = crypto.createHash('sha256').update(rawToken).digest('hex');
  return { rawToken, tokenHash };
}

export function hashToken(rawToken: string): string {
  return crypto.createHash('sha256').update(rawToken).digest('hex');
}

export function createSession(userId: number): string {
  const { rawToken, tokenHash } = generateSessionToken();
  const expiresAt = new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString();
  db.prepare(
    'INSERT INTO sessions (token_hash, user_id, expires_at) VALUES (?, ?, ?)'
  ).run(tokenHash, userId, expiresAt);
  return rawToken;
}

export function requireAuth(req: AuthedRequest, res: Response, next: NextFunction): void {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    res.status(401).json({ error: 'Authentication required.' });
    return;
  }
  const rawToken = authHeader.slice(7).trim();
  if (!rawToken) {
    res.status(401).json({ error: 'Invalid authentication token.' });
    return;
  }
  const tokenHash = hashToken(rawToken);
  const row = db
    .prepare(
      `SELECT u.id, u.email, u.full_name, u.role, u.merchant_id, u.is_active, u.mfa_enabled, s.expires_at
       FROM sessions s
       JOIN users u ON u.id = s.user_id
       WHERE s.token_hash = ?`
    )
    .get(tokenHash) as (AuthUser & { expires_at: string }) | undefined;

  if (!row || !row.is_active) {
    res.status(401).json({ error: 'Session not found or inactive.' });
    return;
  }

  if (new Date(row.expires_at).getTime() < Date.now()) {
    db.prepare('DELETE FROM sessions WHERE token_hash = ?').run(tokenHash);
    res.status(401).json({ error: 'Session expired. Please sign in again.' });
    return;
  }

  req.user = {
    id: row.id,
    email: row.email,
    full_name: row.full_name,
    role: row.role,
    merchant_id: row.merchant_id,
    is_active: row.is_active,
    mfa_enabled: row.mfa_enabled,
  };
  next();
}

export function requireRoles(allowedRoles: UserRole[]) {
  return (req: AuthedRequest, res: Response, next: NextFunction): void => {
    if (!req.user) {
      res.status(401).json({ error: 'Authentication required.' });
      return;
    }
    if (req.user.role === 'SUPER_ADMIN') {
      next();
      return;
    }
    if (!allowedRoles.includes(req.user.role)) {
      res.status(403).json({
        error: `Access denied for role ${req.user.role}.`,
      });
      return;
    }
    next();
  };
}

export function isMerchantUser(user: AuthUser): boolean {
  return MERCHANT_ROLES.includes(user.role);
}

export function recordAudit(
  user: AuthUser | null,
  action: string,
  resourceType: string,
  resourceId: string | number,
  details?: Record<string, unknown>
): void {
  db.prepare(
    `INSERT INTO audit_logs (actor_user_id, actor_email, actor_role, action, resource_type, resource_id, details_json)
     VALUES (?, ?, ?, ?, ?, ?, ?)`
  ).run(
    user?.id ?? null,
    user?.email ?? 'SYSTEM',
    user?.role ?? 'SYSTEM',
    action,
    resourceType,
    String(resourceId),
    details ? JSON.stringify(details) : null
  );
}
