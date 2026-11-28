import { Router } from 'express';
import { db, withTransaction } from '../db.ts';
import { type AuthedRequest, recordAudit, requireAuth, requireRoles } from '../auth.ts';

export const fleetAndNotificationsRouter = Router();

function nextRef(prefix: string): string {
  return `${prefix}-${Date.now().toString(36).toUpperCase().slice(-5)}-${Math.floor(100 + Math.random() * 899)}`;
}

// ==========================================
// FLEET MANAGEMENT, VEHICLE CLASSES & TRIPS
// ==========================================
fleetAndNotificationsRouter.get(
  '/fleet/overview',
  requireAuth,
  requireRoles([
    'SUPER_ADMIN',
    'COMPANY_ADMIN',
    'OPERATIONS_MANAGER',
    'COURIER_MANAGER',
    'DISPATCH_MANAGER',
    'DISPATCHER',
    'FINANCE_MANAGER',
  ]),
  (_req, res) => {
    const vehicleClasses = db
      .prepare('SELECT * FROM vehicle_classes ORDER BY sort_order ASC, id ASC')
      .all() as any[];

    const vehicles = db
      .prepare(
        `SELECT v.*, u.full_name as driver_name, u.email as driver_email
         FROM fleet_vehicles v
         LEFT JOIN users u ON u.id = v.assigned_driver_id
         ORDER BY v.id DESC`
      )
      .all() as any[];

    const trips = db
      .prepare(
        `SELECT t.*, v.plate_number, v.vehicle_class_code, u.full_name as driver_name, b.booking_ref
         FROM fleet_trips t
         LEFT JOIN fleet_vehicles v ON v.id = t.vehicle_id
         LEFT JOIN users u ON u.id = t.driver_id
         LEFT JOIN courier_bookings b ON b.id = t.booking_id
         ORDER BY t.id DESC LIMIT 200`
      )
      .all() as any[];

    const maintenanceLogs = db
      .prepare(
        `SELECT m.*, v.plate_number, v.vehicle_class_code
         FROM fleet_maintenance_logs m
         JOIN fleet_vehicles v ON v.id = m.vehicle_id
         ORDER BY m.id DESC LIMIT 150`
      )
      .all() as any[];

    const drivers = db
      .prepare("SELECT id, full_name, email, is_active FROM users WHERE role = 'DRIVER' ORDER BY id DESC")
      .all() as any[];

    const spendAgg = db
      .prepare(
        `SELECT
           COALESCE(SUM(CASE WHEN account_code = 'NFC_FLEET_FUEL_EXPENSE' THEN amount_kes ELSE 0 END), 0) as fuel_spend_kes,
           COALESCE(SUM(CASE WHEN account_code = 'NFC_FLEET_MAINT_EXPENSE' THEN amount_kes ELSE 0 END), 0) as maint_spend_kes
         FROM ledger_entries`
      )
      .get() as { fuel_spend_kes: number; maint_spend_kes: number };

    const today = new Date();
    const soonDate = new Date(today.getTime() + 30 * 86400000);
    let expiredDocs = 0;
    let expiringSoonDocs = 0;
    for (const v of vehicles) {
      for (const dt of [v.insurance_expiry, v.inspection_expiry]) {
        if (!dt) continue;
        const parsed = new Date(dt);
        if (Number.isNaN(parsed.getTime())) continue;
        if (parsed < today) expiredDocs += 1;
        else if (parsed <= soonDate) expiringSoonDocs += 1;
      }
    }

    const classDistribution = vehicleClasses.map((vc) => {
      const matching = vehicles.filter((v) => v.vehicle_class_code === vc.class_code);
      return {
        ...vc,
        total: matching.length,
        ready: matching.filter((v) => v.status === 'AVAILABLE').length,
        on_trip: matching.filter((v) => v.status === 'ON_TRIP').length,
        maintenance: matching.filter((v) => v.status === 'MAINTENANCE').length,
      };
    });

    const activeTrips = trips.filter((t) => ['DISPATCHED', 'IN_TRANSIT'].includes(t.status)).length;
    const completedTrips = trips.filter((t) => t.status === 'COMPLETED').length;
    const totalDistanceKm = trips.reduce((sum, t) => sum + Number(t.distance_km || 0), 0);

    res.json({
      vehicleClasses: classDistribution,
      vehicles,
      trips,
      maintenanceLogs,
      drivers,
      kpis: {
        total_fleet: vehicles.length,
        available_vehicles: vehicles.filter((v) => v.status === 'AVAILABLE').length,
        on_trip_vehicles: vehicles.filter((v) => v.status === 'ON_TRIP').length,
        active_drivers: drivers.filter((d) => d.is_active === 1).length,
        active_trips: activeTrips,
        completed_trips: completedTrips,
        total_distance_km: Number(totalDistanceKm.toFixed(1)),
        fuel_spend_kes: spendAgg.fuel_spend_kes,
        maint_spend_kes: spendAgg.maint_spend_kes,
        total_fleet_spend_kes: spendAgg.fuel_spend_kes + spendAgg.maint_spend_kes,
        expired_docs: expiredDocs,
        expiring_soon_docs: expiringSoonDocs,
        gps_telematics_status: 'NOT_CONFIGURED',
      },
    });
  }
);

fleetAndNotificationsRouter.patch(
  '/fleet/classes/:id',
  requireAuth,
  requireRoles(['SUPER_ADMIN', 'COMPANY_ADMIN']),
  (req: AuthedRequest, res) => {
    const id = Number(req.params.id);
    const { base_rate_kes, base_distance_km, extra_per_km_kes, max_payload_kg, is_active } = req.body || {};
    const existing = db.prepare('SELECT * FROM vehicle_classes WHERE id = ?').get(id);
    if (!existing) {
      res.status(404).json({ error: 'Vehicle class not found.' });
      return;
    }

    db.prepare(
      `UPDATE vehicle_classes
       SET base_rate_kes = COALESCE(?, base_rate_kes),
           base_distance_km = COALESCE(?, base_distance_km),
           extra_per_km_kes = COALESCE(?, extra_per_km_kes),
           max_payload_kg = COALESCE(?, max_payload_kg),
           is_active = COALESCE(?, is_active),
           updated_at = datetime('now')
       WHERE id = ?`
    ).run(
      base_rate_kes !== undefined ? Number(base_rate_kes) : null,
      base_distance_km !== undefined ? Number(base_distance_km) : null,
      extra_per_km_kes !== undefined ? Number(extra_per_km_kes) : null,
      max_payload_kg !== undefined ? Number(max_payload_kg) : null,
      is_active !== undefined ? (is_active ? 1 : 0) : null,
      id
    );

    recordAudit(req.user!, 'VEHICLE_CLASS_UPDATED', 'vehicle_classes', id, { base_rate_kes, base_distance_km, extra_per_km_kes });
    res.json({ vehicleClass: db.prepare('SELECT * FROM vehicle_classes WHERE id = ?').get(id) });
  }
);

fleetAndNotificationsRouter.post(
  '/fleet/vehicles',
  requireAuth,
  requireRoles(['SUPER_ADMIN', 'COMPANY_ADMIN', 'OPERATIONS_MANAGER', 'COURIER_MANAGER', 'DISPATCH_MANAGER']),
  (req: AuthedRequest, res) => {
    const {
      plate_number,
      vehicle_class_code,
      make_model,
      branch = 'Nairobi HQ',
      odometer_km = 0,
      insurance_expiry = '',
      inspection_expiry = '',
      assigned_driver_id,
    } = req.body || {};

    if (!plate_number || !vehicle_class_code || !make_model) {
      res.status(400).json({ error: 'Plate number, vehicle class, and make/model are required.' });
      return;
    }
    const cleanPlate = String(plate_number).trim().toUpperCase();
    const existing = db.prepare('SELECT id FROM fleet_vehicles WHERE plate_number = ?').get(cleanPlate);
    if (existing) {
      res.status(409).json({ error: `Vehicle ${cleanPlate} is already registered.` });
      return;
    }

    const r = db
      .prepare(
        `INSERT INTO fleet_vehicles (
          plate_number, vehicle_class_code, make_model, branch, status,
          assigned_driver_id, odometer_km, insurance_expiry, inspection_expiry
        ) VALUES (?, ?, ?, ?, 'AVAILABLE', ?, ?, ?, ?)`
      )
      .run(
        cleanPlate,
        String(vehicle_class_code),
        String(make_model).trim(),
        String(branch).trim(),
        assigned_driver_id ? Number(assigned_driver_id) : null,
        Number(odometer_km || 0),
        insurance_expiry || null,
        inspection_expiry || null
      );

    recordAudit(req.user!, 'FLEET_VEHICLE_REGISTERED', 'fleet_vehicles', Number(r.lastInsertRowid), {
      plate_number: cleanPlate,
      vehicle_class_code,
    });
    res.status(201).json({ vehicle: db.prepare('SELECT * FROM fleet_vehicles WHERE id = ?').get(r.lastInsertRowid) });
  }
);

fleetAndNotificationsRouter.patch(
  '/fleet/vehicles/:id',
  requireAuth,
  requireRoles(['SUPER_ADMIN', 'COMPANY_ADMIN', 'OPERATIONS_MANAGER', 'COURIER_MANAGER', 'DISPATCH_MANAGER']),
  (req: AuthedRequest, res) => {
    const id = Number(req.params.id);
    const { assigned_driver_id, status, branch, odometer_km } = req.body || {};
    const existing = db.prepare('SELECT * FROM fleet_vehicles WHERE id = ?').get(id);
    if (!existing) {
      res.status(404).json({ error: 'Vehicle not found.' });
      return;
    }

    db.prepare(
      `UPDATE fleet_vehicles
       SET assigned_driver_id = CASE WHEN ? = 1 THEN ? ELSE assigned_driver_id END,
           status = COALESCE(?, status),
           branch = COALESCE(?, branch),
           odometer_km = COALESCE(?, odometer_km)
       WHERE id = ?`
    ).run(
      assigned_driver_id !== undefined ? 1 : 0,
      assigned_driver_id ? Number(assigned_driver_id) : null,
      status ?? null,
      branch ?? null,
      odometer_km !== undefined ? Number(odometer_km) : null,
      id
    );

    recordAudit(req.user!, 'FLEET_VEHICLE_UPDATED', 'fleet_vehicles', id, { assigned_driver_id, status });
    res.json({ vehicle: db.prepare('SELECT * FROM fleet_vehicles WHERE id = ?').get(id) });
  }
);

fleetAndNotificationsRouter.post(
  '/fleet/trips',
  requireAuth,
  requireRoles(['SUPER_ADMIN', 'COMPANY_ADMIN', 'OPERATIONS_MANAGER', 'COURIER_MANAGER', 'DISPATCH_MANAGER', 'DISPATCHER']),
  (req: AuthedRequest, res) => {
    const { vehicle_id, driver_id, booking_id, origin_label, destination_label, distance_km = 5, fuel_spend_kes = 0 } = req.body || {};
    if (!vehicle_id || !origin_label || !destination_label) {
      res.status(400).json({ error: 'Vehicle, origin, and destination are required to dispatch a fleet trip.' });
      return;
    }

    const vehicle = db.prepare('SELECT * FROM fleet_vehicles WHERE id = ?').get(Number(vehicle_id)) as any;
    if (!vehicle) {
      res.status(404).json({ error: 'Selected vehicle not found.' });
      return;
    }
    if (vehicle.status === 'MAINTENANCE') {
      res.status(409).json({ error: `Vehicle ${vehicle.plate_number} is currently under maintenance hold.` });
      return;
    }

    const tripRef = nextRef('TRP-NBO');
    const resolvedDriverId = driver_id ? Number(driver_id) : vehicle.assigned_driver_id || null;

    let quotedFee = 0;
    if (booking_id) {
      const b = db.prepare('SELECT quoted_fee_kes FROM courier_bookings WHERE id = ?').get(Number(booking_id)) as any;
      quotedFee = Number(b?.quoted_fee_kes || 0);
    }

    const tripId = withTransaction(() => {
      const r = db
        .prepare(
          `INSERT INTO fleet_trips (
            trip_ref, vehicle_id, driver_id, booking_id, origin_label, destination_label,
            distance_km, quoted_fee_kes, fuel_spend_kes, status
          ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 'DISPATCHED')`
        )
        .run(
          tripRef,
          vehicle.id,
          resolvedDriverId,
          booking_id ? Number(booking_id) : null,
          String(origin_label),
          String(destination_label),
          Number(distance_km || 0),
          quotedFee,
          Number(fuel_spend_kes || 0)
        );

      db.prepare("UPDATE fleet_vehicles SET status = 'ON_TRIP' WHERE id = ?").run(vehicle.id);

      if (booking_id) {
        db.prepare(
          "UPDATE courier_bookings SET assigned_driver_id = COALESCE(?, assigned_driver_id), vehicle_id = ?, trip_ref = ?, status = 'OUT_FOR_DELIVERY' WHERE id = ?"
        ).run(resolvedDriverId, vehicle.id, tripRef, Number(booking_id));
      }

      if (Number(fuel_spend_kes) > 0) {
        db.prepare(
          `INSERT INTO ledger_entries (
            entry_ref, merchant_id, account_code, direction, amount_kes, currency,
            reference_type, reference_id, description, created_by
          ) VALUES (?, NULL, 'NFC_FLEET_FUEL_EXPENSE', 'DEBIT', ?, 'KES', 'FLEET_TRIP', ?, ?, ?)`
        ).run(
          nextRef('LGR'),
          Number(fuel_spend_kes),
          tripRef,
          `Fuel allocation for trip ${tripRef} (${vehicle.plate_number})`,
          req.user!.id
        );
      }

      return Number(r.lastInsertRowid);
    });

    recordAudit(req.user!, 'FLEET_TRIP_DISPATCHED', 'fleet_trips', tripId, { trip_ref: tripRef, vehicle_id: vehicle.id });
    res.status(201).json({ trip: db.prepare('SELECT * FROM fleet_trips WHERE id = ?').get(tripId) });
  }
);

fleetAndNotificationsRouter.patch(
  '/fleet/trips/:id/complete',
  requireAuth,
  requireRoles(['SUPER_ADMIN', 'COMPANY_ADMIN', 'OPERATIONS_MANAGER', 'COURIER_MANAGER', 'DISPATCH_MANAGER', 'DRIVER']),
  (req: AuthedRequest, res) => {
    const id = Number(req.params.id);
    const trip = db.prepare('SELECT * FROM fleet_trips WHERE id = ?').get(id) as any;
    if (!trip) {
      res.status(404).json({ error: 'Trip not found.' });
      return;
    }

    withTransaction(() => {
      db.prepare("UPDATE fleet_trips SET status = 'COMPLETED', completed_at = datetime('now') WHERE id = ?").run(id);
      if (trip.vehicle_id) {
        db.prepare("UPDATE fleet_vehicles SET status = 'AVAILABLE', odometer_km = odometer_km + ? WHERE id = ?").run(
          Number(trip.distance_km || 0),
          trip.vehicle_id
        );
      }
      if (trip.booking_id) {
        db.prepare("UPDATE courier_bookings SET status = 'DELIVERED', delivered_at = datetime('now') WHERE id = ?").run(
          trip.booking_id
        );
      }
    });

    recordAudit(req.user!, 'FLEET_TRIP_COMPLETED', 'fleet_trips', id, { trip_ref: trip.trip_ref });
    res.json({ trip: db.prepare('SELECT * FROM fleet_trips WHERE id = ?').get(id) });
  }
);

fleetAndNotificationsRouter.post(
  '/fleet/maintenance',
  requireAuth,
  requireRoles(['SUPER_ADMIN', 'COMPANY_ADMIN', 'OPERATIONS_MANAGER', 'COURIER_MANAGER']),
  (req: AuthedRequest, res) => {
    const { vehicle_id, maintenance_type = 'ROUTINE_SERVICE', description, cost_kes = 0, service_date, hold_vehicle = true } = req.body || {};
    if (!vehicle_id || !description) {
      res.status(400).json({ error: 'Vehicle and maintenance description are required.' });
      return;
    }

    const vehicle = db.prepare('SELECT * FROM fleet_vehicles WHERE id = ?').get(Number(vehicle_id)) as any;
    if (!vehicle) {
      res.status(404).json({ error: 'Vehicle not found.' });
      return;
    }

    const logId = withTransaction(() => {
      const r = db
        .prepare(
          `INSERT INTO fleet_maintenance_logs (vehicle_id, maintenance_type, description, cost_kes, service_date, status)
           VALUES (?, ?, ?, ?, ?, ?)`
        )
        .run(
          vehicle.id,
          String(maintenance_type),
          String(description).trim(),
          Number(cost_kes || 0),
          service_date || new Date().toISOString().slice(0, 10),
          hold_vehicle ? 'OPEN' : 'COMPLETED'
        );

      if (hold_vehicle) {
        db.prepare("UPDATE fleet_vehicles SET status = 'MAINTENANCE' WHERE id = ?").run(vehicle.id);
      }

      if (Number(cost_kes) > 0) {
        db.prepare(
          `INSERT INTO ledger_entries (
            entry_ref, merchant_id, account_code, direction, amount_kes, currency,
            reference_type, reference_id, description, created_by
          ) VALUES (?, NULL, 'NFC_FLEET_MAINT_EXPENSE', 'DEBIT', ?, 'KES', 'FLEET_MAINT', ?, ?, ?)`
        ).run(
          nextRef('LGR'),
          Number(cost_kes),
          vehicle.plate_number,
          `${maintenance_type}: ${String(description).trim()}`,
          req.user!.id
        );
      }
      return Number(r.lastInsertRowid);
    });

    recordAudit(req.user!, 'FLEET_MAINTENANCE_LOGGED', 'fleet_maintenance_logs', logId, { vehicle_id: vehicle.id });
    res.status(201).json({ maintenance: db.prepare('SELECT * FROM fleet_maintenance_logs WHERE id = ?').get(logId) });
  }
);

fleetAndNotificationsRouter.patch(
  '/fleet/maintenance/:id/release',
  requireAuth,
  requireRoles(['SUPER_ADMIN', 'COMPANY_ADMIN', 'OPERATIONS_MANAGER', 'COURIER_MANAGER']),
  (req: AuthedRequest, res) => {
    const id = Number(req.params.id);
    const log = db.prepare('SELECT * FROM fleet_maintenance_logs WHERE id = ?').get(id) as any;
    if (!log) {
      res.status(404).json({ error: 'Maintenance record not found.' });
      return;
    }
    withTransaction(() => {
      db.prepare("UPDATE fleet_maintenance_logs SET status = 'COMPLETED', released_by = ? WHERE id = ?").run(req.user!.id, id);
      db.prepare("UPDATE fleet_vehicles SET status = 'AVAILABLE' WHERE id = ? AND status = 'MAINTENANCE'").run(log.vehicle_id);
    });
    recordAudit(req.user!, 'FLEET_MAINTENANCE_RELEASED', 'fleet_maintenance_logs', id, { vehicle_id: log.vehicle_id });
    res.json({ ok: true });
  }
);

// ==========================================
// CENTRAL NOTIFICATION & LIFECYCLE ENGINE
// ==========================================
fleetAndNotificationsRouter.get(
  '/notifications/engine',
  requireAuth,
  requireRoles(['SUPER_ADMIN', 'COMPANY_ADMIN', 'OPERATIONS_MANAGER', 'CALL_CENTRE_MANAGER']),
  (_req, res) => {
    const rawChannels = db.prepare('SELECT * FROM notification_channels ORDER BY id ASC').all() as any[];

    const channels = rawChannels.map((ch) => {
      let config: Record<string, string> = {};
      try {
        config = JSON.parse(ch.config_json || '{}');
      } catch {
        config = {};
      }
      // Truthful server env credential state (secrets never leave server!)
      let liveCredentialPresent = false;
      if (ch.channel_key === 'SMS') {
        liveCredentialPresent = Boolean(process.env.AFRICASTALKING_API_KEY);
      } else if (ch.channel_key === 'WHATSAPP') {
        liveCredentialPresent = Boolean(process.env.META_WA_TOKEN && config.phone_number_id);
      } else if (ch.channel_key === 'SMTP') {
        liveCredentialPresent = Boolean(process.env.SMTP_PASS && config.smtp_host);
      }

      return {
        id: ch.id,
        channel_key: ch.channel_key,
        provider_name: ch.provider_name,
        config,
        status: liveCredentialPresent ? 'CONFIGURED' : ch.channel_key === 'WHATSAPP' && !config.phone_number_id ? 'NOT_CONFIGURED' : 'AWAITING_CREDENTIALS',
        updated_at: ch.updated_at,
      };
    });

    const triggers = db.prepare('SELECT * FROM notification_triggers ORDER BY id ASC').all();
    res.json({ channels, triggers });
  }
);

fleetAndNotificationsRouter.put(
  '/notifications/channels/:channelKey',
  requireAuth,
  requireRoles(['SUPER_ADMIN', 'COMPANY_ADMIN']),
  (req: AuthedRequest, res) => {
    const channelKey = String(req.params.channelKey || '').toUpperCase();
    const existing = db.prepare('SELECT * FROM notification_channels WHERE channel_key = ?').get(channelKey) as any;
    if (!existing) {
      res.status(404).json({ error: 'Notification channel not found.' });
      return;
    }

    // Strictly allow ONLY non-secret routing metadata in DB!
    const body = req.body || {};
    let safeConfig: Record<string, string> = {};
    if (channelKey === 'SMS') {
      safeConfig = {
        sender_id: String(body.sender_id || 'NFC').trim().slice(0, 30),
        username: String(body.username || 'NFC').trim().slice(0, 60),
      };
    } else if (channelKey === 'WHATSAPP') {
      safeConfig = {
        phone_number_id: String(body.phone_number_id || '').trim().slice(0, 80),
      };
    } else if (channelKey === 'SMTP') {
      safeConfig = {
        smtp_host: String(body.smtp_host || 'smtp.nfc.co.ke').trim().slice(0, 120),
        smtp_port: String(body.smtp_port || '587').trim().slice(0, 10),
        from_email: String(body.from_email || 'ops@nfc.co.ke').trim().slice(0, 120),
        smtp_username: String(body.smtp_username || '').trim().slice(0, 120),
      };
    }

    db.prepare(
      `UPDATE notification_channels SET config_json = ?, updated_at = datetime('now') WHERE channel_key = ?`
    ).run(JSON.stringify(safeConfig), channelKey);

    recordAudit(req.user!, 'NOTIFICATION_CHANNEL_UPDATED', 'notification_channels', channelKey, safeConfig);
    res.json({ ok: true, channel_key: channelKey, config: safeConfig });
  }
);

fleetAndNotificationsRouter.post(
  '/notifications/triggers',
  requireAuth,
  requireRoles(['SUPER_ADMIN', 'COMPANY_ADMIN', 'OPERATIONS_MANAGER']),
  (req: AuthedRequest, res) => {
    const {
      trigger_code,
      title,
      category = 'ORDER',
      audience = 'CUSTOMER',
      in_app = true,
      sms = false,
      whatsapp = false,
      email = false,
      template_text = '',
    } = req.body || {};

    if (!trigger_code || !title) {
      res.status(400).json({ error: 'Trigger code and title are required.' });
      return;
    }

    const code = String(trigger_code).trim().toUpperCase().replace(/[^A-Z0-9_]/g, '_');
    const dup = db.prepare('SELECT id FROM notification_triggers WHERE trigger_code = ?').get(code);
    if (dup) {
      res.status(409).json({ error: `Trigger ${code} already exists.` });
      return;
    }

    const r = db
      .prepare(
        `INSERT INTO notification_triggers (
          trigger_code, title, category, is_active, in_app, sms, whatsapp, email, audience, template_text
        ) VALUES (?, ?, ?, 1, ?, ?, ?, ?, ?, ?)`
      )
      .run(
        code,
        String(title).trim(),
        String(category).toUpperCase(),
        in_app ? 1 : 0,
        sms ? 1 : 0,
        whatsapp ? 1 : 0,
        email ? 1 : 0,
        String(audience).toUpperCase(),
        String(template_text || '').trim()
      );

    recordAudit(req.user!, 'NOTIFICATION_TRIGGER_CREATED', 'notification_triggers', code, { title });
    res.status(201).json({ trigger: db.prepare('SELECT * FROM notification_triggers WHERE id = ?').get(r.lastInsertRowid) });
  }
);

fleetAndNotificationsRouter.patch(
  '/notifications/triggers/:id',
  requireAuth,
  requireRoles(['SUPER_ADMIN', 'COMPANY_ADMIN', 'OPERATIONS_MANAGER']),
  (req: AuthedRequest, res) => {
    const id = Number(req.params.id);
    const existing = db.prepare('SELECT * FROM notification_triggers WHERE id = ?').get(id);
    if (!existing) {
      res.status(404).json({ error: 'Notification trigger not found.' });
      return;
    }
    const b = req.body || {};
    db.prepare(
      `UPDATE notification_triggers
       SET is_active = COALESCE(?, is_active),
           in_app = COALESCE(?, in_app),
           sms = COALESCE(?, sms),
           whatsapp = COALESCE(?, whatsapp),
           email = COALESCE(?, email),
           audience = COALESCE(?, audience),
           template_text = COALESCE(?, template_text),
           updated_at = datetime('now')
       WHERE id = ?`
    ).run(
      b.is_active !== undefined ? (b.is_active ? 1 : 0) : null,
      b.in_app !== undefined ? (b.in_app ? 1 : 0) : null,
      b.sms !== undefined ? (b.sms ? 1 : 0) : null,
      b.whatsapp !== undefined ? (b.whatsapp ? 1 : 0) : null,
      b.email !== undefined ? (b.email ? 1 : 0) : null,
      b.audience !== undefined ? String(b.audience).toUpperCase() : null,
      b.template_text !== undefined ? String(b.template_text) : null,
      id
    );

    recordAudit(req.user!, 'NOTIFICATION_TRIGGER_UPDATED', 'notification_triggers', id, b);
    res.json({ trigger: db.prepare('SELECT * FROM notification_triggers WHERE id = ?').get(id) });
  }
);

fleetAndNotificationsRouter.delete(
  '/notifications/triggers/:id',
  requireAuth,
  requireRoles(['SUPER_ADMIN', 'COMPANY_ADMIN']),
  (req: AuthedRequest, res) => {
    const id = Number(req.params.id);
    db.prepare('DELETE FROM notification_triggers WHERE id = ?').run(id);
    recordAudit(req.user!, 'NOTIFICATION_TRIGGER_DELETED', 'notification_triggers', id, {});
    res.json({ ok: true });
  }
);
