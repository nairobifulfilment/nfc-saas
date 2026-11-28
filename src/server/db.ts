import { DatabaseSync } from 'node:sqlite';
import fs from 'node:fs';
import path from 'node:path';

const DATA_DIR = path.resolve(process.cwd(), 'data');
if (!fs.existsSync(DATA_DIR)) {
  fs.mkdirSync(DATA_DIR, { recursive: true });
}

const DB_PATH = path.join(DATA_DIR, 'nfc_enterprise.db');

export const db = new DatabaseSync(DB_PATH);

db.exec('PRAGMA foreign_keys = ON;');
db.exec('PRAGMA journal_mode = WAL;');

export function withTransaction<T>(fn: () => T): T {
  db.exec('BEGIN IMMEDIATE;');
  try {
    const result = fn();
    db.exec('COMMIT;');
    return result;
  } catch (err) {
    try {
      db.exec('ROLLBACK;');
    } catch {
      // ignore rollback error
    }
    throw err;
  }
}

export function initSchema(): void {
  db.exec(`
    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      email TEXT NOT NULL UNIQUE,
      password_hash TEXT NOT NULL,
      full_name TEXT NOT NULL,
      role TEXT NOT NULL,
      merchant_id INTEGER REFERENCES merchants(id) ON DELETE SET NULL,
      is_active INTEGER NOT NULL DEFAULT 1,
      mfa_enabled INTEGER NOT NULL DEFAULT 0,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS sessions (
      token_hash TEXT PRIMARY KEY,
      user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      expires_at TEXT NOT NULL,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS crm_leads (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      lead_ref TEXT NOT NULL UNIQUE,
      country TEXT NOT NULL,
      business_name TEXT NOT NULL,
      trading_name TEXT,
      website TEXT,
      contact_person TEXT NOT NULL,
      email TEXT NOT NULL,
      phone TEXT NOT NULL,
      product_categories TEXT NOT NULL,
      estimated_monthly_orders INTEGER NOT NULL DEFAULT 0,
      current_stock_location TEXT,
      expected_inventory_shipment TEXT,
      sku_count INTEGER NOT NULL DEFAULT 0,
      storage_requirements TEXT,
      delivery_requirements TEXT,
      cod_required INTEGER NOT NULL DEFAULT 1,
      preferred_currency TEXT NOT NULL DEFAULT 'USD',
      preferred_settlement_method TEXT NOT NULL DEFAULT 'INTERNATIONAL_BANK',
      additional_info TEXT,
      source TEXT NOT NULL DEFAULT 'WEBSITE',
      campaign TEXT,
      pipeline_stage TEXT NOT NULL DEFAULT 'New Lead',
      assigned_manager_id INTEGER REFERENCES users(id) ON DELETE SET NULL,
      quoted_rate_summary TEXT,
      agreement_ref TEXT,
      notes TEXT,
      converted_merchant_id INTEGER REFERENCES merchants(id) ON DELETE SET NULL,
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      updated_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS merchants (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      merchant_code TEXT NOT NULL UNIQUE,
      business_name TEXT NOT NULL,
      trading_name TEXT,
      country TEXT NOT NULL,
      website TEXT,
      primary_contact TEXT NOT NULL,
      email TEXT NOT NULL,
      phone TEXT NOT NULL,
      kyc_status TEXT NOT NULL DEFAULT 'PENDING',
      kyc_document_ref TEXT,
      sanctions_screened INTEGER NOT NULL DEFAULT 0,
      agreement_signed INTEGER NOT NULL DEFAULT 0,
      agreement_ref TEXT,
      pricing_tier TEXT NOT NULL DEFAULT 'STANDARD_INTL',
      fulfilment_fee_kes REAL NOT NULL DEFAULT 250,
      delivery_base_fee_kes REAL NOT NULL DEFAULT 350,
      cod_fee_pct REAL NOT NULL DEFAULT 2.5,
      storage_fee_kes_daily REAL NOT NULL DEFAULT 15,
      status TEXT NOT NULL DEFAULT 'ONBOARDING',
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS merchant_beneficiaries (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      merchant_id INTEGER NOT NULL REFERENCES merchants(id) ON DELETE CASCADE,
      beneficiary_name TEXT NOT NULL,
      beneficiary_country TEXT NOT NULL,
      channel TEXT NOT NULL,
      bank_name TEXT,
      account_number TEXT,
      swift_bic TEXT,
      iban TEXT,
      mobile_money_number TEXT,
      settlement_currency TEXT NOT NULL DEFAULT 'USD',
      channel_availability TEXT NOT NULL DEFAULT 'REQUIRES_PROVIDER_APPROVAL',
      approval_status TEXT NOT NULL DEFAULT 'PENDING_FINANCE_APPROVAL',
      approved_by INTEGER REFERENCES users(id) ON DELETE SET NULL,
      approved_at TEXT,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS warehouse_locations (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      warehouse_code TEXT NOT NULL DEFAULT 'NBO-HQ',
      zone TEXT NOT NULL,
      aisle TEXT NOT NULL,
      rack TEXT NOT NULL,
      shelf TEXT NOT NULL,
      bin_code TEXT NOT NULL UNIQUE,
      capacity_units INTEGER NOT NULL DEFAULT 500,
      occupied_units INTEGER NOT NULL DEFAULT 0
    );

    CREATE TABLE IF NOT EXISTS inbound_shipments (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      asn_ref TEXT NOT NULL UNIQUE,
      merchant_id INTEGER NOT NULL REFERENCES merchants(id) ON DELETE CASCADE,
      supplier_name TEXT NOT NULL,
      origin_country TEXT NOT NULL,
      shipment_ref TEXT NOT NULL,
      customs_clearance_ref TEXT,
      appointment_date TEXT NOT NULL,
      status TEXT NOT NULL DEFAULT 'REGISTERED',
      grn_number TEXT UNIQUE,
      discrepancy_notes TEXT,
      received_by INTEGER REFERENCES users(id) ON DELETE SET NULL,
      approved_by INTEGER REFERENCES users(id) ON DELETE SET NULL,
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      received_at TEXT
    );

    CREATE TABLE IF NOT EXISTS inbound_shipment_items (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      shipment_id INTEGER NOT NULL REFERENCES inbound_shipments(id) ON DELETE CASCADE,
      sku TEXT NOT NULL,
      barcode TEXT NOT NULL,
      product_name TEXT NOT NULL,
      category TEXT NOT NULL DEFAULT 'General Merchandise',
      variant TEXT,
      weight_kg REAL NOT NULL DEFAULT 0.5,
      unit_value_kes REAL NOT NULL DEFAULT 0,
      expected_qty INTEGER NOT NULL,
      received_qty INTEGER NOT NULL DEFAULT 0,
      damaged_qty INTEGER NOT NULL DEFAULT 0,
      condition_notes TEXT
    );

    CREATE TABLE IF NOT EXISTS inventory_items (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      merchant_id INTEGER NOT NULL REFERENCES merchants(id) ON DELETE CASCADE,
      sku TEXT NOT NULL,
      barcode TEXT NOT NULL,
      product_name TEXT NOT NULL,
      description TEXT,
      category TEXT NOT NULL DEFAULT 'General Merchandise',
      variant TEXT,
      weight_kg REAL NOT NULL DEFAULT 0.5,
      dimensions_cm TEXT,
      batch_number TEXT,
      expiry_date TEXT,
      location_id INTEGER REFERENCES warehouse_locations(id) ON DELETE SET NULL,
      unit_value_kes REAL NOT NULL DEFAULT 0,
      low_stock_threshold INTEGER NOT NULL DEFAULT 10,
      available_qty INTEGER NOT NULL DEFAULT 0,
      reserved_qty INTEGER NOT NULL DEFAULT 0,
      picked_qty INTEGER NOT NULL DEFAULT 0,
      damaged_qty INTEGER NOT NULL DEFAULT 0,
      quarantined_qty INTEGER NOT NULL DEFAULT 0,
      returned_qty INTEGER NOT NULL DEFAULT 0,
      in_transit_qty INTEGER NOT NULL DEFAULT 0,
      updated_at TEXT NOT NULL DEFAULT (datetime('now')),
      UNIQUE(merchant_id, sku)
    );

    CREATE TABLE IF NOT EXISTS inventory_movements (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      merchant_id INTEGER NOT NULL REFERENCES merchants(id) ON DELETE CASCADE,
      inventory_item_id INTEGER NOT NULL REFERENCES inventory_items(id) ON DELETE CASCADE,
      movement_type TEXT NOT NULL,
      qty_delta INTEGER NOT NULL,
      balance_after INTEGER NOT NULL,
      reference_type TEXT NOT NULL,
      reference_id TEXT NOT NULL,
      authorized_by INTEGER REFERENCES users(id) ON DELETE SET NULL,
      notes TEXT,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS delivery_zones (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      zone_code TEXT NOT NULL UNIQUE,
      zone_name TEXT NOT NULL,
      county TEXT NOT NULL,
      same_day_available INTEGER NOT NULL DEFAULT 0,
      next_day_available INTEGER NOT NULL DEFAULT 1,
      base_rate_kes REAL NOT NULL,
      per_kg_rate_kes REAL NOT NULL DEFAULT 60,
      sla_window TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS orders (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      order_ref TEXT NOT NULL UNIQUE,
      external_order_id TEXT,
      idempotency_key TEXT UNIQUE,
      merchant_id INTEGER NOT NULL REFERENCES merchants(id) ON DELETE CASCADE,
      source TEXT NOT NULL DEFAULT 'MANUAL',
      customer_name TEXT NOT NULL,
      customer_phone TEXT NOT NULL,
      delivery_address TEXT NOT NULL,
      delivery_zone TEXT NOT NULL,
      county TEXT NOT NULL DEFAULT 'Nairobi',
      payment_type TEXT NOT NULL DEFAULT 'COD',
      cod_amount_kes REAL NOT NULL DEFAULT 0,
      fulfilment_fee_kes REAL NOT NULL DEFAULT 250,
      delivery_fee_kes REAL NOT NULL DEFAULT 350,
      cod_fee_kes REAL NOT NULL DEFAULT 0,
      status TEXT NOT NULL DEFAULT 'IMPORTED',
      assigned_picker_id INTEGER REFERENCES users(id) ON DELETE SET NULL,
      assigned_packer_id INTEGER REFERENCES users(id) ON DELETE SET NULL,
      assigned_driver_id INTEGER REFERENCES users(id) ON DELETE SET NULL,
      tracking_number TEXT NOT NULL UNIQUE,
      pod_otp TEXT,
      pod_photo_note TEXT,
      pod_signature_name TEXT,
      delivered_at TEXT,
      failure_reason TEXT,
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      updated_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS order_items (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      order_id INTEGER NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
      inventory_item_id INTEGER NOT NULL REFERENCES inventory_items(id) ON DELETE RESTRICT,
      sku TEXT NOT NULL,
      product_name TEXT NOT NULL,
      quantity INTEGER NOT NULL,
      unit_price_kes REAL NOT NULL DEFAULT 0
    );

    CREATE TABLE IF NOT EXISTS order_timeline (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      order_id INTEGER NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
      status TEXT NOT NULL,
      public_note TEXT NOT NULL,
      actor_user_id INTEGER REFERENCES users(id) ON DELETE SET NULL,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS call_centre_logs (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      order_id INTEGER NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
      agent_id INTEGER REFERENCES users(id) ON DELETE SET NULL,
      attempt_number INTEGER NOT NULL DEFAULT 1,
      outcome TEXT NOT NULL,
      notes TEXT,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS courier_bookings (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      booking_ref TEXT NOT NULL UNIQUE,
      tracking_number TEXT NOT NULL UNIQUE,
      sender_name TEXT NOT NULL,
      sender_phone TEXT NOT NULL,
      pickup_location TEXT NOT NULL,
      recipient_name TEXT NOT NULL,
      recipient_phone TEXT NOT NULL,
      destination TEXT NOT NULL,
      delivery_zone TEXT NOT NULL,
      parcel_description TEXT NOT NULL,
      quantity INTEGER NOT NULL DEFAULT 1,
      weight_kg REAL NOT NULL DEFAULT 1,
      dimensions_cm TEXT,
      urgency TEXT NOT NULL DEFAULT 'NEXT_DAY',
      cod_required INTEGER NOT NULL DEFAULT 0,
      cod_amount_kes REAL NOT NULL DEFAULT 0,
      quoted_fee_kes REAL NOT NULL DEFAULT 0,
      special_instructions TEXT,
      assigned_driver_id INTEGER REFERENCES users(id) ON DELETE SET NULL,
      status TEXT NOT NULL DEFAULT 'BOOKED',
      pod_otp TEXT,
      pod_signature_name TEXT,
      delivered_at TEXT,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS cod_collections (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      order_id INTEGER NOT NULL UNIQUE REFERENCES orders(id) ON DELETE CASCADE,
      merchant_id INTEGER NOT NULL REFERENCES merchants(id) ON DELETE CASCADE,
      driver_id INTEGER REFERENCES users(id) ON DELETE SET NULL,
      expected_amount_kes REAL NOT NULL,
      collected_amount_kes REAL NOT NULL,
      collection_method TEXT NOT NULL,
      payment_reference TEXT NOT NULL,
      driver_handover_status TEXT NOT NULL DEFAULT 'PENDING_HANDOVER',
      handover_at TEXT,
      finance_verification_status TEXT NOT NULL DEFAULT 'PENDING_VERIFICATION',
      verified_by INTEGER REFERENCES users(id) ON DELETE SET NULL,
      verified_at TEXT,
      settlement_id INTEGER REFERENCES settlements(id) ON DELETE SET NULL,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS settlements (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      settlement_ref TEXT NOT NULL UNIQUE,
      merchant_id INTEGER NOT NULL REFERENCES merchants(id) ON DELETE CASCADE,
      beneficiary_id INTEGER REFERENCES merchant_beneficiaries(id) ON DELETE SET NULL,
      period_start TEXT NOT NULL,
      period_end TEXT NOT NULL,
      gross_cod_kes REAL NOT NULL DEFAULT 0,
      delivery_fees_kes REAL NOT NULL DEFAULT 0,
      fulfilment_fees_kes REAL NOT NULL DEFAULT 0,
      cod_fees_kes REAL NOT NULL DEFAULT 0,
      storage_fees_kes REAL NOT NULL DEFAULT 0,
      returns_fees_kes REAL NOT NULL DEFAULT 0,
      adjustments_kes REAL NOT NULL DEFAULT 0,
      net_payable_kes REAL NOT NULL DEFAULT 0,
      target_currency TEXT NOT NULL DEFAULT 'USD',
      exchange_rate REAL NOT NULL DEFAULT 0.00775,
      transfer_fee_kes REAL NOT NULL DEFAULT 0,
      converted_amount REAL NOT NULL DEFAULT 0,
      channel TEXT NOT NULL,
      status TEXT NOT NULL DEFAULT 'PENDING_APPROVAL',
      approved_by INTEGER REFERENCES users(id) ON DELETE SET NULL,
      approved_at TEXT,
      provider_transfer_ref TEXT,
      transfer_evidence_note TEXT,
      remitted_at TEXT,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS ledger_entries (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      entry_ref TEXT NOT NULL UNIQUE,
      merchant_id INTEGER REFERENCES merchants(id) ON DELETE RESTRICT,
      account_code TEXT NOT NULL,
      direction TEXT NOT NULL,
      amount_kes REAL NOT NULL,
      currency TEXT NOT NULL DEFAULT 'KES',
      reference_type TEXT NOT NULL,
      reference_id TEXT NOT NULL,
      description TEXT NOT NULL,
      created_by INTEGER REFERENCES users(id) ON DELETE SET NULL,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS returns (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      return_ref TEXT NOT NULL UNIQUE,
      order_id INTEGER NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
      merchant_id INTEGER NOT NULL REFERENCES merchants(id) ON DELETE CASCADE,
      reason TEXT NOT NULL,
      pickup_scheduled_at TEXT,
      status TEXT NOT NULL DEFAULT 'INITIATED',
      condition_grade TEXT,
      inspection_notes TEXT,
      inspected_by INTEGER REFERENCES users(id) ON DELETE SET NULL,
      restock_approved_by INTEGER REFERENCES users(id) ON DELETE SET NULL,
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      updated_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS integrations (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      merchant_id INTEGER REFERENCES merchants(id) ON DELETE CASCADE,
      provider TEXT NOT NULL,
      category TEXT NOT NULL,
      status TEXT NOT NULL DEFAULT 'AWAITING_CREDENTIALS',
      config_summary TEXT,
      last_sync_at TEXT,
      last_error TEXT,
      retry_count INTEGER NOT NULL DEFAULT 0,
      updated_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS integration_logs (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      integration_id INTEGER NOT NULL REFERENCES integrations(id) ON DELETE CASCADE,
      event_type TEXT NOT NULL,
      status TEXT NOT NULL,
      message TEXT NOT NULL,
      retryable INTEGER NOT NULL DEFAULT 1,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS cms_pages (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      slug TEXT NOT NULL UNIQUE,
      title TEXT NOT NULL,
      meta_description TEXT NOT NULL,
      hero_headline TEXT NOT NULL,
      hero_subheadline TEXT NOT NULL,
      body_json TEXT NOT NULL,
      status TEXT NOT NULL DEFAULT 'PUBLISHED',
      updated_by INTEGER REFERENCES users(id) ON DELETE SET NULL,
      updated_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS support_tickets (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      ticket_ref TEXT NOT NULL UNIQUE,
      merchant_id INTEGER NOT NULL REFERENCES merchants(id) ON DELETE CASCADE,
      subject TEXT NOT NULL,
      category TEXT NOT NULL,
      priority TEXT NOT NULL DEFAULT 'NORMAL',
      status TEXT NOT NULL DEFAULT 'OPEN',
      messages_json TEXT NOT NULL,
      created_by INTEGER REFERENCES users(id) ON DELETE SET NULL,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS notifications (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      merchant_id INTEGER REFERENCES merchants(id) ON DELETE CASCADE,
      user_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
      title TEXT NOT NULL,
      message TEXT NOT NULL,
      channel TEXT NOT NULL DEFAULT 'IN_APP',
      is_read INTEGER NOT NULL DEFAULT 0,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS audit_logs (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      actor_user_id INTEGER REFERENCES users(id) ON DELETE SET NULL,
      actor_email TEXT,
      actor_role TEXT,
      action TEXT NOT NULL,
      resource_type TEXT NOT NULL,
      resource_id TEXT NOT NULL,
      details_json TEXT,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS vehicle_classes (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      class_code TEXT NOT NULL UNIQUE,
      category_name TEXT NOT NULL,
      description TEXT NOT NULL,
      base_rate_kes REAL NOT NULL,
      base_distance_km REAL NOT NULL,
      extra_per_km_kes REAL NOT NULL,
      max_payload_kg REAL NOT NULL DEFAULT 30,
      is_active INTEGER NOT NULL DEFAULT 1,
      sort_order INTEGER NOT NULL DEFAULT 1,
      updated_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS fleet_vehicles (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      plate_number TEXT NOT NULL UNIQUE,
      vehicle_class_code TEXT NOT NULL,
      make_model TEXT NOT NULL,
      branch TEXT NOT NULL DEFAULT 'Nairobi HQ',
      status TEXT NOT NULL DEFAULT 'AVAILABLE',
      assigned_driver_id INTEGER REFERENCES users(id) ON DELETE SET NULL,
      odometer_km REAL NOT NULL DEFAULT 0,
      insurance_expiry TEXT,
      inspection_expiry TEXT,
      gps_device_id TEXT,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS fleet_trips (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      trip_ref TEXT NOT NULL UNIQUE,
      vehicle_id INTEGER REFERENCES fleet_vehicles(id) ON DELETE SET NULL,
      driver_id INTEGER REFERENCES users(id) ON DELETE SET NULL,
      booking_id INTEGER REFERENCES courier_bookings(id) ON DELETE SET NULL,
      order_id INTEGER REFERENCES orders(id) ON DELETE SET NULL,
      origin_label TEXT NOT NULL,
      destination_label TEXT NOT NULL,
      distance_km REAL NOT NULL DEFAULT 0,
      quoted_fee_kes REAL NOT NULL DEFAULT 0,
      fuel_spend_kes REAL NOT NULL DEFAULT 0,
      status TEXT NOT NULL DEFAULT 'DISPATCHED',
      started_at TEXT NOT NULL DEFAULT (datetime('now')),
      completed_at TEXT,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS fleet_maintenance_logs (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      vehicle_id INTEGER NOT NULL REFERENCES fleet_vehicles(id) ON DELETE CASCADE,
      maintenance_type TEXT NOT NULL,
      description TEXT NOT NULL,
      cost_kes REAL NOT NULL DEFAULT 0,
      service_date TEXT NOT NULL,
      next_service_km REAL NOT NULL DEFAULT 0,
      status TEXT NOT NULL DEFAULT 'OPEN',
      released_by INTEGER REFERENCES users(id) ON DELETE SET NULL,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS notification_channels (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      channel_key TEXT NOT NULL UNIQUE,
      provider_name TEXT NOT NULL,
      config_json TEXT NOT NULL,
      status TEXT NOT NULL DEFAULT 'AWAITING_CREDENTIALS',
      updated_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS notification_triggers (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      trigger_code TEXT NOT NULL UNIQUE,
      title TEXT NOT NULL,
      category TEXT NOT NULL DEFAULT 'ORDER',
      is_active INTEGER NOT NULL DEFAULT 1,
      in_app INTEGER NOT NULL DEFAULT 1,
      sms INTEGER NOT NULL DEFAULT 0,
      whatsapp INTEGER NOT NULL DEFAULT 0,
      email INTEGER NOT NULL DEFAULT 0,
      audience TEXT NOT NULL DEFAULT 'CUSTOMER',
      template_text TEXT NOT NULL DEFAULT '',
      updated_at TEXT NOT NULL DEFAULT (datetime('now'))
    );
  `);

  runSafeMigrations();
  seedStructuralConfig();
}

function ensureColumn(tableName: string, columnName: string, columnDef: string): void {
  const cols = db.prepare(`PRAGMA table_info(${tableName})`).all() as Array<{ name: string }>;
  if (!cols.some((c) => c.name === columnName)) {
    db.exec(`ALTER TABLE ${tableName} ADD COLUMN ${columnName} ${columnDef};`);
  }
}

function runSafeMigrations(): void {
  ensureColumn('courier_bookings', 'vehicle_class', "TEXT NOT NULL DEFAULT 'MOTORBIKE'");
  ensureColumn('courier_bookings', 'pickup_lat', 'REAL');
  ensureColumn('courier_bookings', 'pickup_lng', 'REAL');
  ensureColumn('courier_bookings', 'dropoff_lat', 'REAL');
  ensureColumn('courier_bookings', 'dropoff_lng', 'REAL');
  ensureColumn('courier_bookings', 'distance_km', 'REAL NOT NULL DEFAULT 5');
  ensureColumn('courier_bookings', 'pickup_mode', "TEXT NOT NULL DEFAULT 'PICKUP_NOW'");
  ensureColumn('courier_bookings', 'scheduled_at', 'TEXT');
  ensureColumn('courier_bookings', 'vehicle_id', 'INTEGER');
  ensureColumn('courier_bookings', 'trip_ref', 'TEXT');
}

function seedStructuralConfig(): void {
  const locCount = db.prepare('SELECT COUNT(*) as c FROM warehouse_locations').get() as { c: number };
  if (locCount.c === 0) {
    const insertLoc = db.prepare(`
      INSERT INTO warehouse_locations (warehouse_code, zone, aisle, rack, shelf, bin_code, capacity_units)
      VALUES (?, ?, ?, ?, ?, ?, ?)
    `);
    const bins = [
      ['NBO-HQ', 'Zone A (General)', 'A01', 'R01', 'S01', 'NBO-ZA-A01-R01-S01-B01', 600],
      ['NBO-HQ', 'Zone A (General)', 'A01', 'R01', 'S02', 'NBO-ZA-A01-R01-S02-B02', 600],
      ['NBO-HQ', 'Zone B (Apparel & Beauty)', 'A02', 'R02', 'S01', 'NBO-ZB-A02-R02-S01-B01', 800],
      ['NBO-HQ', 'Zone C (High-Value Electronics)', 'A03', 'R01', 'S01', 'NBO-ZC-A03-R01-S01-B01', 350],
      ['NBO-HQ', 'Zone Q (Returns Quarantine)', 'Q01', 'R01', 'S01', 'NBO-ZQ-Q01-R01-S01-B01', 400],
    ];
    for (const row of bins) {
      insertLoc.run(...row);
    }
  }

  const zoneCount = db.prepare('SELECT COUNT(*) as c FROM delivery_zones').get() as { c: number };
  if (zoneCount.c === 0) {
    const insertZone = db.prepare(`
      INSERT INTO delivery_zones (zone_code, zone_name, county, same_day_available, next_day_available, base_rate_kes, per_kg_rate_kes, sla_window)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    `);
    const zones = [
      ['NBO-CBD', 'Nairobi CBD & Upper Hill', 'Nairobi', 1, 1, 250, 40, 'Same-Day (4–6 hrs) / Next-Day'],
      ['NBO-WEST', 'Westlands, Kilimani & Lavington', 'Nairobi', 1, 1, 300, 45, 'Same-Day (4–6 hrs) / Next-Day'],
      ['NBO-EAST', 'Embakasi, Industrial Area & JKIA', 'Nairobi', 1, 1, 320, 45, 'Same-Day (4–6 hrs) / Next-Day'],
      ['NBO-METRO', 'Kiambu, Thika, Ruiru & Syokimau', 'Nairobi Metro', 0, 1, 420, 60, 'Next-Day (24 hrs)'],
      ['MSA-CITY', 'Mombasa & Coastal Corridor', 'Mombasa', 0, 1, 650, 95, '1–2 Business Days'],
      ['KSM-CITY', 'Kisumu & Western Region', 'Kisumu', 0, 1, 680, 95, '1–2 Business Days'],
      ['NKR-CITY', 'Nakuru, Eldoret & Rift Valley', 'Nakuru / Uasin Gishu', 0, 1, 580, 85, '1–2 Business Days'],
    ];
    for (const row of zones) {
      insertZone.run(...row);
    }
  }

  const vcCount = db.prepare('SELECT COUNT(*) as c FROM vehicle_classes').get() as { c: number };
  if (vcCount.c === 0) {
    const insertVc = db.prepare(`
      INSERT INTO vehicle_classes (class_code, category_name, description, base_rate_kes, base_distance_km, extra_per_km_kes, max_payload_kg, sort_order)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    `);
    const classes = [
      ['MOTORBIKE', 'Motorbikes & Motorcycles', 'Express urban parcels, documents, and lightweight e-commerce COD orders', 400, 5, 45, 30, 1],
      ['VAN', 'Vans & Light Commercial Vehicles', 'Multi-carton retail dispatches, fragile electronics, and bulk metro deliveries', 2500, 20, 65, 1000, 2],
      ['TRUCK_3T', '3-Tonne Trucks', 'Palletized warehouse transfers, wholesale stock moves, and B2B restocking', 5500, 20, 80, 3000, 3],
      ['TRUCK_5T', '5-Tonne Trucks', 'Heavy commercial freight, regional distribution, and multi-pallet linehaul', 8500, 20, 95, 5000, 4],
      ['TRUCK_10T', '10-Tonne Trucks', 'Full-container cargo haulage, Mombasa-Nairobi corridor, and bulk port clearance', 12000, 20, 105, 10000, 5],
    ];
    for (const row of classes) {
      insertVc.run(...row);
    }
  }

  const notifChanCount = db.prepare('SELECT COUNT(*) as c FROM notification_channels').get() as { c: number };
  if (notifChanCount.c === 0) {
    const insChan = db.prepare(`
      INSERT INTO notification_channels (channel_key, provider_name, config_json, status)
      VALUES (?, ?, ?, ?)
    `);
    insChan.run(
      'SMS',
      "SMS Gateway (Africa's Talking)",
      JSON.stringify({ sender_id: 'NFC', username: 'NFC' }),
      'AWAITING_CREDENTIALS'
    );
    insChan.run(
      'WHATSAPP',
      'WhatsApp Business Cloud API',
      JSON.stringify({ phone_number_id: '' }),
      'NOT_CONFIGURED'
    );
    insChan.run(
      'SMTP',
      'Transactional Email (SMTP)',
      JSON.stringify({ smtp_host: 'smtp.nfc.co.ke', smtp_port: '587', from_email: 'ops@nfc.co.ke', smtp_username: '' }),
      'AWAITING_CREDENTIALS'
    );
  }

  const triggerCount = db.prepare('SELECT COUNT(*) as c FROM notification_triggers').get() as { c: number };
  if (triggerCount.c === 0) {
    const insTrig = db.prepare(`
      INSERT INTO notification_triggers (trigger_code, title, category, is_active, in_app, sms, whatsapp, email, audience, template_text)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);
    const triggers = [
      ['ORDER_RECEIVED', '1. Order Received', 'ORDER', 1, 1, 1, 0, 1, 'CUSTOMER', 'Your order {{order_ref}} has been received by Nairobi Fulfilment Center.'],
      ['ORDER_AWAITING_CONFIRMATION', '2. Order Awaiting Confirmation', 'ORDER', 1, 1, 1, 0, 0, 'CUSTOMER', 'Our Nairobi confirmation team will call you shortly to confirm delivery of {{order_ref}}.'],
      ['CALL_ATTEMPTED', '3. Call Attempted / No Answer', 'ORDER', 1, 1, 1, 1, 0, 'CUSTOMER', 'We tried calling regarding {{order_ref}}. Reply or call +254 728 639 230 to confirm your landmark.'],
      ['ORDER_CONFIRMED', '4. Order Confirmed & Stock Reserved', 'ORDER', 1, 1, 1, 1, 1, 'CUSTOMER', 'Order {{order_ref}} confirmed and allocated for packing at NBO-HQ.'],
      ['ORDER_DISPATCHED', '5. Order Dispatched with Rider', 'ORDER', 1, 1, 1, 1, 1, 'CUSTOMER', 'Order {{order_ref}} is out for delivery. Track live at https://nfc.co.ke/track.'],
      ['ORDER_DELIVERED', '6. Order Delivered (POD Verified)', 'ORDER', 1, 1, 1, 1, 1, 'MERCHANT', 'Order {{order_ref}} delivered with Proof of Delivery recorded.'],
      ['COURIER_BOOKED', '7. Courier Dispatch Requested', 'FLEET', 1, 1, 1, 1, 1, 'CUSTOMER', 'Courier booking {{booking_ref}} ({{vehicle_class}}) registered for pickup at {{pickup_location}}.'],
      ['COURIER_ASSIGNED', '8. Rider / Vehicle Dispatched', 'FLEET', 1, 1, 1, 0, 0, 'DRIVER', 'New trip {{trip_ref}} assigned: {{pickup_location}} to {{destination}}.'],
      ['FLEET_COMPLIANCE_ALERT', '9. Vehicle Insurance / Inspection Expiry Alert', 'FLEET', 1, 1, 0, 0, 1, 'INTERNAL_OPS', 'Compliance expiry warning for vehicle {{plate_number}}.'],
      ['COD_COLLECTED', '10. COD Payment Collected & Handed Over', 'FINANCE', 1, 1, 0, 0, 1, 'MERCHANT', 'COD collection verified for {{order_ref}} and posted to your merchant ledger.'],
      ['SETTLEMENT_APPROVED', '11. Settlement Batch Approved', 'FINANCE', 1, 1, 0, 0, 1, 'MERCHANT', 'Settlement {{settlement_ref}} approved by NFC Finance for international remittance.'],
      ['SETTLEMENT_REMITTED', '12. International Remittance Completed', 'FINANCE', 1, 1, 1, 1, 1, 'MERCHANT', 'Settlement {{settlement_ref}} remitted. Transfer Ref: {{provider_transfer_ref}}.'],
    ];
    for (const row of triggers) {
      insTrig.run(...row);
    }
  }

  const intCount = db.prepare('SELECT COUNT(*) as c FROM integrations WHERE merchant_id IS NULL').get() as { c: number };
  if (intCount.c === 0) {
    const insertInt = db.prepare(`
      INSERT INTO integrations (merchant_id, provider, category, status, config_summary)
      VALUES (NULL, ?, ?, ?, ?)
    `);
    const adapters = [
      ['Shopify', 'ECOMMERCE', 'AWAITING_CREDENTIALS', 'Webhook & REST Order Sync Adapter (Requires Store API Token)'],
      ['WooCommerce', 'ECOMMERCE', 'AWAITING_CREDENTIALS', 'REST API v3 Order & Inventory Webhook Adapter'],
      ['Amazon Seller Central', 'ECOMMERCE', 'AWAITING_CREDENTIALS', 'SP-API Order Ingestion Adapter'],
      ['Magento / Adobe Commerce', 'ECOMMERCE', 'AWAITING_CREDENTIALS', 'REST Order Sync Adapter'],
      ['BigCommerce / Wix / OpenCart / PrestaShop', 'ECOMMERCE', 'AWAITING_CREDENTIALS', 'Standard Storefront Connector'],
      ['Google Sheets', 'DATA', 'AWAITING_CREDENTIALS', 'Idempotent Row Sync & Order Import Adapter'],
      ['CSV / Excel Batch Import', 'DATA', 'CONFIGURED_TESTED', 'Built-in Idempotent Order & SKU Importer'],
      ['Custom REST API & Webhooks', 'DATA', 'CONFIGURED_TESTED', 'HMAC-Verified Merchant Order Endpoint'],
      ['Safaricom M-Pesa (Daraja)', 'PAYMENTS', 'AWAITING_CREDENTIALS', 'STK Push & Till/Paybill Verification (Requires Consumer Key/Secret)'],
      ['Eversend Business Payouts', 'PAYMENTS', 'AWAITING_CREDENTIALS', 'Cross-Border Multi-Currency Remittance Adapter (Subject to Provider Approval)'],
      ['International Wire (SWIFT / IBAN)', 'PAYMENTS', 'CONFIGURED_TESTED', 'Manual Treasury Instruction & Evidence Verification Workflow'],
      ['Alipay / Western Union / Binance Pay', 'PAYMENTS', 'AWAITING_CREDENTIALS', 'Regulated Corridor Adapters (Subject to Compliance & Provider Approval)'],
      ['WhatsApp Business / SMS / Telephony', 'COMMUNICATIONS', 'AWAITING_CREDENTIALS', 'Order Confirmation & Tracking Alerts (Requires Provider Credentials)'],
      ['Google Maps & Geocoding', 'MAPPING', 'AWAITING_CREDENTIALS', 'Route & Address Verification Adapter (Requires Maps API Key)'],
    ];
    for (const row of adapters) {
      insertInt.run(...row);
    }
  }

  const cmsCount = db.prepare('SELECT COUNT(*) as c FROM cms_pages').get() as { c: number };
  if (cmsCount.c === 0) {
    const insertCms = db.prepare(`
      INSERT INTO cms_pages (slug, title, meta_description, hero_headline, hero_subheadline, body_json, status)
      VALUES (?, ?, ?, ?, ?, ?, 'PUBLISHED')
    `);
    insertCms.run(
      'home',
      'Nairobi Fulfilment Center | Kenya E-Commerce 3PL',
      'Sell in Kenya without local infrastructure. Nairobi Fulfilment Center provides 3PL warehousing, order fulfilment, courier delivery, COD and global settlements.',
      'Your Business. Our Fulfilment Infrastructure.',
      'Your International E-Commerce Fulfilment Partner in Nairobi.',
      JSON.stringify({
        trustStatement: 'Nairobi-based operations | International merchant onboarding | End-to-end fulfilment | COD reconciliation',
        primaryCta: 'Get a Fulfilment Quote',
        secondaryCta: 'Book On-Demand Courier',
      })
    );
    insertCms.run(
      'international-ecommerce-fulfilment',
      'International E-Commerce Fulfilment in Kenya | NFC',
      'Manage your Kenyan e-commerce operation remotely from Nairobi with inbound receiving, warehousing, call confirmation, COD and international remittance.',
      'Your Kenyan E-Commerce Operation, Managed from Nairobi.',
      'Expand from China, West & North Africa, Europe, UAE, or the Americas into Kenya through one operational hub.',
      JSON.stringify({
        complianceNotice:
          'Import duties, product compliance, and Kenyan tax or registration obligations depend on your business model, product classification, and applicable Kenyan law. NFC coordinates warehouse receiving after appropriate customs clearance.',
      })
    );
  }
}
