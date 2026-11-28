import { Router } from 'express';
import { z } from 'zod';
import { db, withTransaction } from '../db.ts';
import {
  type AuthedRequest,
  type UserRole,
  ROLES,
  createSession,
  hashPassword,
  hashToken,
  isMerchantUser,
  recordAudit,
  requireAuth,
  requireRoles,
  verifyPassword,
} from '../auth.ts';

export const authAndCrmRouter = Router();

const bootstrapSchema = z.object({
  email: z.string().trim().email(),
  full_name: z.string().trim().min(2).max(120),
  password: z.string().min(8).max(128),
  admin_passcode: z.string().optional(),
});

const loginSchema = z.object({
  email: z.string().trim().email(),
  password: z.string().min(1),
});

authAndCrmRouter.get('/auth/status', (_req, res) => {
  const row = db.prepare("SELECT COUNT(*) as c FROM users WHERE role = 'SUPER_ADMIN'").get() as { c: number };
  res.json({
    hasAdmin: row.c > 0,
    envPasscodeConfigured: Boolean(process.env.NFC_ADMIN_PASSCODE && process.env.NFC_ADMIN_PASSCODE.trim().length > 0),
  });
});

authAndCrmRouter.post('/auth/bootstrap-admin', (req, res) => {
  const parsed = bootstrapSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: 'Invalid setup details. Password must be at least 8 characters.' });
    return;
  }
  const envPasscode = process.env.NFC_ADMIN_PASSCODE?.trim();
  const existing = db.prepare("SELECT COUNT(*) as c FROM users WHERE role = 'SUPER_ADMIN'").get() as { c: number };

  if (existing.c > 0) {
    res.status(409).json({ error: 'Super Administrator account already initialized.' });
    return;
  }

  if (envPasscode && parsed.data.admin_passcode !== envPasscode) {
    res.status(403).json({ error: 'Provided administrator passcode does not match server configuration.' });
    return;
  }

  const passwordHash = hashPassword(parsed.data.password);
  const result = db
    .prepare(
      `INSERT INTO users (email, password_hash, full_name, role, merchant_id, is_active, mfa_enabled)
       VALUES (?, ?, ?, 'SUPER_ADMIN', NULL, 1, 1)`
    )
    .run(parsed.data.email.toLowerCase(), passwordHash, parsed.data.full_name);

  const userId = Number(result.lastInsertRowid);
  const token = createSession(userId);
  const user = db
    .prepare('SELECT id, email, full_name, role, merchant_id, is_active, mfa_enabled FROM users WHERE id = ?')
    .get(userId);

  recordAudit(null, 'SUPER_ADMIN_BOOTSTRAPPED', 'users', userId, { email: parsed.data.email });
  res.status(201).json({ token, user });
});

authAndCrmRouter.post('/auth/login', (req, res) => {
  const parsed = loginSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: 'Email and password are required.' });
    return;
  }

  const userRow = db
    .prepare('SELECT id, email, password_hash, full_name, role, merchant_id, is_active, mfa_enabled FROM users WHERE LOWER(email) = ?')
    .get(parsed.data.email.toLowerCase()) as
    | {
        id: number;
        email: string;
        password_hash: string;
        full_name: string;
        role: UserRole;
        merchant_id: number | null;
        is_active: number;
        mfa_enabled: number;
      }
    | undefined;

  if (!userRow || !userRow.is_active || !verifyPassword(parsed.data.password, userRow.password_hash)) {
    res.status(401).json({ error: 'Invalid credentials or inactive account.' });
    return;
  }

  const token = createSession(userRow.id);
  const user = {
    id: userRow.id,
    email: userRow.email,
    full_name: userRow.full_name,
    role: userRow.role,
    merchant_id: userRow.merchant_id,
    is_active: userRow.is_active,
    mfa_enabled: userRow.mfa_enabled,
  };
  recordAudit(user as any, 'USER_LOGIN', 'users', user.id);
  res.json({ token, user });
});

authAndCrmRouter.post('/auth/logout', requireAuth, (req: AuthedRequest, res) => {
  const authHeader = req.headers.authorization || '';
  const rawToken = authHeader.slice(7).trim();
  if (rawToken) {
    db.prepare('DELETE FROM sessions WHERE token_hash = ?').run(hashToken(rawToken));
  }
  res.json({ ok: true });
});

authAndCrmRouter.get('/auth/me', requireAuth, (req: AuthedRequest, res) => {
  let merchant = null;
  if (req.user?.merchant_id) {
    merchant = db.prepare('SELECT * FROM merchants WHERE id = ?').get(req.user.merchant_id);
  }
  res.json({ user: req.user, merchant });
});

// User management
const createUserSchema = z.object({
  email: z.string().trim().email(),
  full_name: z.string().trim().min(2).max(120),
  password: z.string().min(8).max(128),
  role: z.enum(ROLES),
  merchant_id: z.number().int().nullable().optional(),
});

authAndCrmRouter.get(
  '/users',
  requireAuth,
  requireRoles(['SUPER_ADMIN', 'COMPANY_ADMIN', 'OPERATIONS_MANAGER', 'MERCHANT_ADMIN']),
  (req: AuthedRequest, res) => {
    if (req.user && isMerchantUser(req.user)) {
      const users = db
        .prepare('SELECT id, email, full_name, role, merchant_id, is_active, mfa_enabled, created_at FROM users WHERE merchant_id = ? ORDER BY id DESC')
        .all(req.user.merchant_id);
      res.json({ users });
      return;
    }
    const users = db
      .prepare(
        `SELECT u.id, u.email, u.full_name, u.role, u.merchant_id, m.business_name as merchant_name, u.is_active, u.mfa_enabled, u.created_at
         FROM users u LEFT JOIN merchants m ON m.id = u.merchant_id ORDER BY u.id DESC`
      )
      .all();
    res.json({ users });
  }
);

authAndCrmRouter.post(
  '/users',
  requireAuth,
  requireRoles(['SUPER_ADMIN', 'COMPANY_ADMIN', 'MERCHANT_ADMIN']),
  (req: AuthedRequest, res) => {
    const parsed = createUserSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: 'Invalid user parameters.', issues: parsed.error.issues });
      return;
    }
    const d = parsed.data;
    if (req.user && isMerchantUser(req.user)) {
      if (!['MERCHANT_ADMIN', 'MERCHANT_STAFF', 'MERCHANT_FINANCE'].includes(d.role)) {
        res.status(403).json({ error: 'Merchant administrators can only create merchant-scoped roles.' });
        return;
      }
      d.merchant_id = req.user.merchant_id;
    }
    const existing = db.prepare('SELECT id FROM users WHERE LOWER(email) = ?').get(d.email.toLowerCase());
    if (existing) {
      res.status(409).json({ error: 'A user with that email already exists.' });
      return;
    }
    const result = db
      .prepare(
        `INSERT INTO users (email, password_hash, full_name, role, merchant_id, is_active)
         VALUES (?, ?, ?, ?, ?, 1)`
      )
      .run(d.email.toLowerCase(), hashPassword(d.password), d.full_name, d.role, d.merchant_id ?? null);

    const newId = Number(result.lastInsertRowid);
    recordAudit(req.user!, 'USER_CREATED', 'users', newId, { role: d.role, merchant_id: d.merchant_id ?? null });
    res.status(201).json({
      user: db.prepare('SELECT id, email, full_name, role, merchant_id, is_active, created_at FROM users WHERE id = ?').get(newId),
    });
  }
);

// CRM Leads
authAndCrmRouter.get(
  '/crm/leads',
  requireAuth,
  requireRoles(['SUPER_ADMIN', 'COMPANY_ADMIN', 'OPERATIONS_MANAGER', 'MERCHANT_ACCOUNT_MANAGER', 'AUDITOR']),
  (_req, res) => {
    const leads = db.prepare('SELECT * FROM crm_leads ORDER BY id DESC').all();
    res.json({ leads });
  }
);

authAndCrmRouter.patch(
  '/crm/leads/:id',
  requireAuth,
  requireRoles(['SUPER_ADMIN', 'COMPANY_ADMIN', 'OPERATIONS_MANAGER', 'MERCHANT_ACCOUNT_MANAGER']),
  (req: AuthedRequest, res) => {
    const id = Number(req.params.id);
    const { pipeline_stage, quoted_rate_summary, agreement_ref, notes } = req.body || {};
    const existing = db.prepare('SELECT * FROM crm_leads WHERE id = ?').get(id);
    if (!existing) {
      res.status(404).json({ error: 'CRM lead not found.' });
      return;
    }
    db.prepare(
      `UPDATE crm_leads
       SET pipeline_stage = COALESCE(?, pipeline_stage),
           quoted_rate_summary = COALESCE(?, quoted_rate_summary),
           agreement_ref = COALESCE(?, agreement_ref),
           notes = COALESCE(?, notes),
           updated_at = datetime('now')
       WHERE id = ?`
    ).run(pipeline_stage ?? null, quoted_rate_summary ?? null, agreement_ref ?? null, notes ?? null, id);

    recordAudit(req.user!, 'CRM_LEAD_UPDATED', 'crm_leads', id, { pipeline_stage });
    res.json({ lead: db.prepare('SELECT * FROM crm_leads WHERE id = ?').get(id) });
  }
);

authAndCrmRouter.post(
  '/crm/leads/:id/convert',
  requireAuth,
  requireRoles(['SUPER_ADMIN', 'COMPANY_ADMIN', 'OPERATIONS_MANAGER', 'MERCHANT_ACCOUNT_MANAGER']),
  (req: AuthedRequest, res) => {
    const id = Number(req.params.id);
    const lead = db.prepare('SELECT * FROM crm_leads WHERE id = ?').get(id) as any;
    if (!lead) {
      res.status(404).json({ error: 'CRM lead not found.' });
      return;
    }
    if (lead.converted_merchant_id) {
      res.status(409).json({ error: 'Lead has already been converted to a merchant account.' });
      return;
    }

    const portalPassword = String(req.body?.portal_password || '');
    if (portalPassword.length < 8) {
      res.status(400).json({ error: 'Provide an initial portal password (min 8 chars) for the merchant administrator user.' });
      return;
    }

    const outcome = withTransaction(() => {
      const countRow = db.prepare('SELECT COUNT(*) as c FROM merchants').get() as { c: number };
      const merchantCode = `NFC-M-${String(countRow.c + 1).padStart(3, '0')}`;
      const mRes = db
        .prepare(
          `INSERT INTO merchants (
            merchant_code, business_name, trading_name, country, website, primary_contact, email, phone,
            kyc_status, agreement_ref, status
          ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, 'UNDER_REVIEW', ?, 'ONBOARDING')`
        )
        .run(
          merchantCode,
          lead.business_name,
          lead.trading_name || lead.business_name,
          lead.country,
          lead.website || '',
          lead.contact_person,
          lead.email,
          lead.phone,
          lead.agreement_ref || `AGR-${merchantCode}`
        );
      const merchantId = Number(mRes.lastInsertRowid);

      const existingUser = db.prepare('SELECT id FROM users WHERE LOWER(email) = ?').get(lead.email.toLowerCase());
      if (!existingUser) {
        db.prepare(
          `INSERT INTO users (email, password_hash, full_name, role, merchant_id, is_active)
           VALUES (?, ?, ?, 'MERCHANT_ADMIN', ?, 1)`
        ).run(lead.email.toLowerCase(), hashPassword(portalPassword), lead.contact_person, merchantId);
      }

      db.prepare("UPDATE crm_leads SET pipeline_stage = 'Onboarding', converted_merchant_id = ?, updated_at = datetime('now') WHERE id = ?").run(
        merchantId,
        id
      );

      db.prepare(
        `INSERT INTO notifications (merchant_id, title, message, channel)
         VALUES (?, 'Merchant Onboarding Initiated', ?, 'IN_APP')`
      ).run(merchantId, `Account ${merchantCode} created for ${lead.business_name}. Complete KYC/KYB verification to activate fulfilment.`);

      return { merchantId, merchantCode };
    });

    recordAudit(req.user!, 'LEAD_CONVERTED_TO_MERCHANT', 'merchants', outcome.merchantId, {
      lead_id: id,
      merchant_code: outcome.merchantCode,
    });

    res.status(201).json({
      merchant: db.prepare('SELECT * FROM merchants WHERE id = ?').get(outcome.merchantId),
    });
  }
);

// Merchants & Verification
authAndCrmRouter.get('/merchants', requireAuth, (req: AuthedRequest, res) => {
  if (req.user && isMerchantUser(req.user)) {
    const merchants = db.prepare('SELECT * FROM merchants WHERE id = ?').all(req.user.merchant_id);
    res.json({ merchants });
    return;
  }
  const merchants = db.prepare('SELECT * FROM merchants ORDER BY id DESC').all();
  res.json({ merchants });
});

authAndCrmRouter.post(
  '/merchants',
  requireAuth,
  requireRoles(['SUPER_ADMIN', 'COMPANY_ADMIN', 'OPERATIONS_MANAGER', 'MERCHANT_ACCOUNT_MANAGER']),
  (req: AuthedRequest, res) => {
    const {
      business_name,
      trading_name,
      country,
      website,
      primary_contact,
      email,
      phone,
      fulfilment_fee_kes,
      delivery_base_fee_kes,
      cod_fee_pct,
      portal_password,
    } = req.body || {};

    if (!business_name || !country || !primary_contact || !email || !phone) {
      res.status(400).json({ error: 'Business name, country, contact, email and phone are required.' });
      return;
    }

    const created = withTransaction(() => {
      const countRow = db.prepare('SELECT COUNT(*) as c FROM merchants').get() as { c: number };
      const merchantCode = `NFC-M-${String(countRow.c + 1).padStart(3, '0')}`;
      const mRes = db
        .prepare(
          `INSERT INTO merchants (
            merchant_code, business_name, trading_name, country, website, primary_contact, email, phone,
            fulfilment_fee_kes, delivery_base_fee_kes, cod_fee_pct, status
          ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'ONBOARDING')`
        )
        .run(
          merchantCode,
          business_name,
          trading_name || business_name,
          country,
          website || '',
          primary_contact,
          email,
          phone,
          Number(fulfilment_fee_kes || 250),
          Number(delivery_base_fee_kes || 350),
          Number(cod_fee_pct || 2.5)
        );
      const merchantId = Number(mRes.lastInsertRowid);

      if (portal_password && String(portal_password).length >= 8) {
        const existingUser = db.prepare('SELECT id FROM users WHERE LOWER(email) = ?').get(String(email).toLowerCase());
        if (!existingUser) {
          db.prepare(
            `INSERT INTO users (email, password_hash, full_name, role, merchant_id, is_active)
             VALUES (?, ?, ?, 'MERCHANT_ADMIN', ?, 1)`
          ).run(String(email).toLowerCase(), hashPassword(String(portal_password)), primary_contact, merchantId);
        }
      }
      return merchantId;
    });

    recordAudit(req.user!, 'MERCHANT_CREATED', 'merchants', created, { business_name, country });
    res.status(201).json({ merchant: db.prepare('SELECT * FROM merchants WHERE id = ?').get(created) });
  }
);

authAndCrmRouter.patch(
  '/merchants/:id/verify',
  requireAuth,
  requireRoles(['SUPER_ADMIN', 'COMPANY_ADMIN', 'FINANCE_MANAGER', 'MERCHANT_ACCOUNT_MANAGER']),
  (req: AuthedRequest, res) => {
    const id = Number(req.params.id);
    const { kyc_status, kyc_document_ref, sanctions_screened, agreement_signed, agreement_ref, status } = req.body || {};
    const existing = db.prepare('SELECT * FROM merchants WHERE id = ?').get(id) as any;
    if (!existing) {
      res.status(404).json({ error: 'Merchant not found.' });
      return;
    }

    const nextKyc = kyc_status ?? existing.kyc_status;
    const nextSanctions = sanctions_screened !== undefined ? (sanctions_screened ? 1 : 0) : existing.sanctions_screened;
    const nextAgreement = agreement_signed !== undefined ? (agreement_signed ? 1 : 0) : existing.agreement_signed;

    if (status === 'ACTIVE' && (nextKyc !== 'VERIFIED' || !nextSanctions || !nextAgreement)) {
      res.status(400).json({
        error: 'Merchant cannot be activated until KYC is VERIFIED, sanctions screening is complete, and agreement is signed.',
      });
      return;
    }

    db.prepare(
      `UPDATE merchants
       SET kyc_status = ?,
           kyc_document_ref = COALESCE(?, kyc_document_ref),
           sanctions_screened = ?,
           agreement_signed = ?,
           agreement_ref = COALESCE(?, agreement_ref),
           status = COALESCE(?, status)
       WHERE id = ?`
    ).run(nextKyc, kyc_document_ref ?? null, nextSanctions, nextAgreement, agreement_ref ?? null, status ?? null, id);

    recordAudit(req.user!, 'MERCHANT_KYC_UPDATED', 'merchants', id, { nextKyc, nextSanctions, nextAgreement, status });
    res.json({ merchant: db.prepare('SELECT * FROM merchants WHERE id = ?').get(id) });
  }
);

// Merchant Beneficiaries & Compliance Screening
const beneficiarySchema = z.object({
  beneficiary_name: z.string().trim().min(2).max(160),
  beneficiary_country: z.string().trim().min(2).max(80),
  channel: z.enum(['INTERNATIONAL_BANK', 'LOCAL_BANK', 'MPESA', 'EVERSEND', 'ALIPAY', 'WESTERN_UNION', 'BINANCE_PAY']),
  bank_name: z.string().trim().max(140).optional().default(''),
  account_number: z.string().trim().max(80).optional().default(''),
  swift_bic: z.string().trim().max(30).optional().default(''),
  iban: z.string().trim().max(60).optional().default(''),
  mobile_money_number: z.string().trim().max(40).optional().default(''),
  settlement_currency: z.string().trim().min(3).max(10).default('USD'),
});

const CHANNEL_AVAILABILITY: Record<string, string> = {
  INTERNATIONAL_BANK: 'SUPPORTED',
  LOCAL_BANK: 'SUPPORTED',
  MPESA: 'SUPPORTED',
  EVERSEND: 'REQUIRES_PROVIDER_APPROVAL',
  ALIPAY: 'REQUIRES_PROVIDER_APPROVAL',
  WESTERN_UNION: 'REQUIRES_PROVIDER_APPROVAL',
  BINANCE_PAY: 'RESTRICTED',
};

authAndCrmRouter.get('/beneficiaries', requireAuth, (req: AuthedRequest, res) => {
  if (req.user && isMerchantUser(req.user)) {
    const rows = db.prepare('SELECT * FROM merchant_beneficiaries WHERE merchant_id = ? ORDER BY id DESC').all(req.user.merchant_id);
    res.json({ beneficiaries: rows });
    return;
  }
  const rows = db
    .prepare(
      `SELECT b.*, m.business_name, m.merchant_code
       FROM merchant_beneficiaries b
       JOIN merchants m ON m.id = b.merchant_id
       ORDER BY b.id DESC`
    )
    .all();
  res.json({ beneficiaries: rows });
});

authAndCrmRouter.post('/beneficiaries', requireAuth, (req: AuthedRequest, res) => {
  const parsed = beneficiarySchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: 'Invalid beneficiary details.', issues: parsed.error.issues });
    return;
  }
  const targetMerchantId = req.user && isMerchantUser(req.user) ? req.user.merchant_id : Number(req.body?.merchant_id);
  if (!targetMerchantId) {
    res.status(400).json({ error: 'Merchant ID is required.' });
    return;
  }
  const d = parsed.data;
  const availability = CHANNEL_AVAILABILITY[d.channel] || 'REQUIRES_PROVIDER_APPROVAL';

  const result = db
    .prepare(
      `INSERT INTO merchant_beneficiaries (
        merchant_id, beneficiary_name, beneficiary_country, channel, bank_name, account_number,
        swift_bic, iban, mobile_money_number, settlement_currency, channel_availability, approval_status
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'PENDING_FINANCE_APPROVAL')`
    )
    .run(
      targetMerchantId,
      d.beneficiary_name,
      d.beneficiary_country,
      d.channel,
      d.bank_name,
      d.account_number,
      d.swift_bic,
      d.iban,
      d.mobile_money_number,
      d.settlement_currency,
      availability
    );

  const newId = Number(result.lastInsertRowid);
  recordAudit(req.user!, 'BENEFICIARY_SUBMITTED', 'merchant_beneficiaries', newId, {
    merchant_id: targetMerchantId,
    channel: d.channel,
  });

  res.status(201).json({
    beneficiary: db.prepare('SELECT * FROM merchant_beneficiaries WHERE id = ?').get(newId),
  });
});

authAndCrmRouter.patch(
  '/beneficiaries/:id/approve',
  requireAuth,
  requireRoles(['SUPER_ADMIN', 'FINANCE_MANAGER']),
  (req: AuthedRequest, res) => {
    const id = Number(req.params.id);
    const { approval_status } = req.body || {};
    if (!['APPROVED', 'REJECTED'].includes(approval_status)) {
      res.status(400).json({ error: 'Approval status must be APPROVED or REJECTED.' });
      return;
    }
    const existing = db.prepare('SELECT * FROM merchant_beneficiaries WHERE id = ?').get(id) as any;
    if (!existing) {
      res.status(404).json({ error: 'Beneficiary record not found.' });
      return;
    }
    if (approval_status === 'APPROVED' && existing.channel === 'BINANCE_PAY') {
      res.status(400).json({
        error: 'Binance Pay settlements require explicit legal/compliance corridor activation before approval. Select Bank Transfer or M-Pesa.',
      });
      return;
    }

    db.prepare(
      `UPDATE merchant_beneficiaries
       SET approval_status = ?, approved_by = ?, approved_at = datetime('now')
       WHERE id = ?`
    ).run(approval_status, req.user!.id, id);

    recordAudit(req.user!, 'BENEFICIARY_REVIEWED', 'merchant_beneficiaries', id, { approval_status });
    res.json({ beneficiary: db.prepare('SELECT * FROM merchant_beneficiaries WHERE id = ?').get(id) });
  }
);
