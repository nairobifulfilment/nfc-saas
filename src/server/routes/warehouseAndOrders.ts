import { Router } from 'express';
import { z } from 'zod';
import { db, withTransaction } from '../db.ts';
import { type AuthedRequest, isMerchantUser, recordAudit, requireAuth, requireRoles } from '../auth.ts';

export const warehouseAndOrdersRouter = Router();

// Warehouse hierarchy & locations
warehouseAndOrdersRouter.get('/warehouse/locations', requireAuth, (_req, res) => {
  const locations = db.prepare('SELECT * FROM warehouse_locations ORDER BY bin_code ASC').all();
  res.json({ locations });
});

warehouseAndOrdersRouter.post(
  '/warehouse/locations',
  requireAuth,
  requireRoles(['SUPER_ADMIN', 'COMPANY_ADMIN', 'WAREHOUSE_MANAGER']),
  (req: AuthedRequest, res) => {
    const { warehouse_code = 'NBO-HQ', zone, aisle, rack, shelf, bin_code, capacity_units = 500 } = req.body || {};
    if (!zone || !aisle || !rack || !shelf || !bin_code) {
      res.status(400).json({ error: 'Zone, aisle, rack, shelf, and bin_code are required.' });
      return;
    }
    const existing = db.prepare('SELECT id FROM warehouse_locations WHERE bin_code = ?').get(bin_code);
    if (existing) {
      res.status(409).json({ error: 'Bin code already exists.' });
      return;
    }
    const result = db
      .prepare(
        `INSERT INTO warehouse_locations (warehouse_code, zone, aisle, rack, shelf, bin_code, capacity_units)
         VALUES (?, ?, ?, ?, ?, ?, ?)`
      )
      .run(warehouse_code, zone, aisle, rack, shelf, bin_code, Number(capacity_units));

    recordAudit(req.user!, 'WAREHOUSE_BIN_CREATED', 'warehouse_locations', Number(result.lastInsertRowid), { bin_code });
    res.status(201).json({
      location: db.prepare('SELECT * FROM warehouse_locations WHERE id = ?').get(result.lastInsertRowid),
    });
  }
);

// Inbound Shipments (ASNs) & Goods Receiving
warehouseAndOrdersRouter.get('/wms/shipments', requireAuth, (req: AuthedRequest, res) => {
  let shipments: any[];
  if (req.user && isMerchantUser(req.user)) {
    shipments = db
      .prepare(
        `SELECT s.*, m.business_name, m.merchant_code
         FROM inbound_shipments s
         JOIN merchants m ON m.id = s.merchant_id
         WHERE s.merchant_id = ?
         ORDER BY s.id DESC`
      )
      .all(req.user.merchant_id);
  } else {
    shipments = db
      .prepare(
        `SELECT s.*, m.business_name, m.merchant_code
         FROM inbound_shipments s
         JOIN merchants m ON m.id = s.merchant_id
         ORDER BY s.id DESC`
      )
      .all();
  }

  for (const s of shipments) {
    s.items = db.prepare('SELECT * FROM inbound_shipment_items WHERE shipment_id = ?').all(s.id);
  }
  res.json({ shipments });
});

const createAsnSchema = z.object({
  merchant_id: z.coerce.number().int().optional(),
  supplier_name: z.string().trim().min(2).max(160),
  origin_country: z.string().trim().min(2).max(80),
  shipment_ref: z.string().trim().min(2).max(100),
  customs_clearance_ref: z.string().trim().max(100).optional().default(''),
  appointment_date: z.string().trim().min(4).max(40),
  items: z
    .array(
      z.object({
        sku: z.string().trim().min(1).max(80),
        barcode: z.string().trim().min(1).max(80),
        product_name: z.string().trim().min(1).max(160),
        category: z.string().trim().max(80).optional().default('General Merchandise'),
        variant: z.string().trim().max(80).optional().default(''),
        weight_kg: z.coerce.number().min(0.05).max(500).optional().default(0.5),
        unit_value_kes: z.coerce.number().min(0).max(10000000).optional().default(0),
        expected_qty: z.coerce.number().int().min(1).max(100000),
      })
    )
    .min(1),
});

warehouseAndOrdersRouter.post('/wms/shipments', requireAuth, (req: AuthedRequest, res) => {
  const parsed = createAsnSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: 'Invalid inbound shipment details.', issues: parsed.error.issues });
    return;
  }
  const d = parsed.data;
  const merchantId = req.user && isMerchantUser(req.user) ? req.user.merchant_id : d.merchant_id;
  if (!merchantId) {
    res.status(400).json({ error: 'Merchant ID is required for ASN registration.' });
    return;
  }
  const merchant = db.prepare('SELECT id, business_name FROM merchants WHERE id = ?').get(merchantId) as any;
  if (!merchant) {
    res.status(404).json({ error: 'Merchant not found.' });
    return;
  }

  const asnRef = `ASN-NBO-${Date.now().toString(36).toUpperCase().slice(-6)}`;
  const shipmentId = withTransaction(() => {
    const sRes = db
      .prepare(
        `INSERT INTO inbound_shipments (asn_ref, merchant_id, supplier_name, origin_country, shipment_ref, customs_clearance_ref, appointment_date, status)
         VALUES (?, ?, ?, ?, ?, ?, ?, 'REGISTERED')`
      )
      .run(asnRef, merchantId, d.supplier_name, d.origin_country, d.shipment_ref, d.customs_clearance_ref, d.appointment_date);
    const id = Number(sRes.lastInsertRowid);

    const insertItem = db.prepare(
      `INSERT INTO inbound_shipment_items (shipment_id, sku, barcode, product_name, category, variant, weight_kg, unit_value_kes, expected_qty)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`
    );
    for (const item of d.items) {
      insertItem.run(
        id,
        item.sku,
        item.barcode,
        item.product_name,
        item.category,
        item.variant,
        item.weight_kg,
        item.unit_value_kes,
        item.expected_qty
      );
    }
    return id;
  });

  recordAudit(req.user!, 'ASN_REGISTERED', 'inbound_shipments', shipmentId, { asn_ref: asnRef, merchant_id: merchantId });
  const shipment: any = db.prepare('SELECT * FROM inbound_shipments WHERE id = ?').get(shipmentId);
  shipment.items = db.prepare('SELECT * FROM inbound_shipment_items WHERE shipment_id = ?').all(shipmentId);
  res.status(201).json({ shipment });
});

warehouseAndOrdersRouter.post(
  '/wms/shipments/:id/receive',
  requireAuth,
  requireRoles(['SUPER_ADMIN', 'COMPANY_ADMIN', 'OPERATIONS_MANAGER', 'WAREHOUSE_MANAGER', 'RECEIVING_OFFICER']),
  (req: AuthedRequest, res) => {
    const shipmentId = Number(req.params.id);
    const { location_id, discrepancy_notes = '', items: receivedItems } = req.body || {};

    const shipment = db.prepare('SELECT * FROM inbound_shipments WHERE id = ?').get(shipmentId) as any;
    if (!shipment) {
      res.status(404).json({ error: 'Inbound shipment not found.' });
      return;
    }
    if (shipment.status === 'RECEIVED_GRN_ISSUED') {
      res.status(409).json({ error: `GRN ${shipment.grn_number} has already been issued for this shipment.` });
      return;
    }

    const location = db.prepare('SELECT * FROM warehouse_locations WHERE id = ?').get(Number(location_id || 1)) as any;
    if (!location) {
      res.status(400).json({ error: 'Valid storage bin location is required for put-away.' });
      return;
    }

    const shipmentItems = db.prepare('SELECT * FROM inbound_shipment_items WHERE shipment_id = ?').all(shipmentId) as any[];
    const grnNumber = `GRN-NBO-${Date.now().toString(36).toUpperCase().slice(-6)}`;

    withTransaction(() => {
      let totalPutAway = 0;

      for (const sItem of shipmentItems) {
        const override = Array.isArray(receivedItems)
          ? receivedItems.find((x: any) => Number(x.id) === sItem.id || x.sku === sItem.sku)
          : null;
        const receivedQty = override ? Math.max(0, Number(override.received_qty)) : sItem.expected_qty;
        const damagedQty = override ? Math.max(0, Number(override.damaged_qty || 0)) : 0;
        const conditionNotes = override?.condition_notes || 'Inspected at Nairobi Receiving Bay';

        db.prepare(
          `UPDATE inbound_shipment_items SET received_qty = ?, damaged_qty = ?, condition_notes = ? WHERE id = ?`
        ).run(receivedQty, damagedQty, conditionNotes, sItem.id);

        const existingInv = db
          .prepare('SELECT * FROM inventory_items WHERE merchant_id = ? AND sku = ?')
          .get(shipment.merchant_id, sItem.sku) as any;

        let inventoryId: number;
        let newAvailable: number;

        if (existingInv) {
          newAvailable = existingInv.available_qty + receivedQty;
          const newDamaged = existingInv.damaged_qty + damagedQty;
          db.prepare(
            `UPDATE inventory_items
             SET available_qty = ?, damaged_qty = ?, location_id = COALESCE(location_id, ?), updated_at = datetime('now')
             WHERE id = ?`
          ).run(newAvailable, newDamaged, location.id, existingInv.id);
          inventoryId = existingInv.id;
        } else {
          newAvailable = receivedQty;
          const ins = db
            .prepare(
              `INSERT INTO inventory_items (
                merchant_id, sku, barcode, product_name, category, variant, weight_kg, location_id,
                unit_value_kes, available_qty, damaged_qty
              ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
            )
            .run(
              shipment.merchant_id,
              sItem.sku,
              sItem.barcode,
              sItem.product_name,
              sItem.category,
              sItem.variant || '',
              sItem.weight_kg || 0.5,
              location.id,
              sItem.unit_value_kes || 0,
              receivedQty,
              damagedQty
            );
          inventoryId = Number(ins.lastInsertRowid);
        }

        if (receivedQty > 0) {
          db.prepare(
            `INSERT INTO inventory_movements (
              merchant_id, inventory_item_id, movement_type, qty_delta, balance_after,
              reference_type, reference_id, authorized_by, notes
            ) VALUES (?, ?, 'RECEIVING', ?, ?, 'GRN', ?, ?, ?)`
          ).run(
            shipment.merchant_id,
            inventoryId,
            receivedQty,
            newAvailable,
            grnNumber,
            req.user!.id,
            `Put-away to ${location.bin_code}`
          );
          totalPutAway += receivedQty;
        }
      }

      db.prepare('UPDATE warehouse_locations SET occupied_units = occupied_units + ? WHERE id = ?').run(totalPutAway, location.id);

      db.prepare(
        `UPDATE inbound_shipments
         SET status = 'RECEIVED_GRN_ISSUED',
             grn_number = ?,
             discrepancy_notes = ?,
             received_by = ?,
             approved_by = ?,
             received_at = datetime('now')
         WHERE id = ?`
      ).run(grnNumber, discrepancy_notes, req.user!.id, req.user!.id, shipmentId);

      db.prepare(
        `INSERT INTO notifications (merchant_id, title, message, channel)
         VALUES (?, ?, ?, 'IN_APP')`
      ).run(
        shipment.merchant_id,
        `GRN Issued: ${grnNumber}`,
        `${totalPutAway} units received and allocated to ${location.bin_code} from ASN ${shipment.asn_ref}.`
      );
    });

    recordAudit(req.user!, 'GRN_ISSUED', 'inbound_shipments', shipmentId, { grn_number: grnNumber });
    const updated: any = db.prepare('SELECT * FROM inbound_shipments WHERE id = ?').get(shipmentId);
    updated.items = db.prepare('SELECT * FROM inbound_shipment_items WHERE shipment_id = ?').all(shipmentId);
    res.json({ shipment: updated });
  }
);

// Inventory & Movements
warehouseAndOrdersRouter.get('/inventory', requireAuth, (req: AuthedRequest, res) => {
  if (req.user && isMerchantUser(req.user)) {
    const items = db
      .prepare(
        `SELECT i.*, l.bin_code, l.zone
         FROM inventory_items i
         LEFT JOIN warehouse_locations l ON l.id = i.location_id
         WHERE i.merchant_id = ?
         ORDER BY i.id DESC`
      )
      .all(req.user.merchant_id);
    res.json({ items });
    return;
  }
  const items = db
    .prepare(
      `SELECT i.*, m.business_name, m.merchant_code, l.bin_code, l.zone
       FROM inventory_items i
       JOIN merchants m ON m.id = i.merchant_id
       LEFT JOIN warehouse_locations l ON l.id = i.location_id
       ORDER BY i.id DESC`
    )
    .all();
  res.json({ items });
});

warehouseAndOrdersRouter.get('/inventory/movements', requireAuth, (req: AuthedRequest, res) => {
  if (req.user && isMerchantUser(req.user)) {
    const movements = db
      .prepare(
        `SELECT mv.*, i.sku, i.product_name
         FROM inventory_movements mv
         JOIN inventory_items i ON i.id = mv.inventory_item_id
         WHERE mv.merchant_id = ?
         ORDER BY mv.id DESC LIMIT 200`
      )
      .all(req.user.merchant_id);
    res.json({ movements });
    return;
  }
  const movements = db
    .prepare(
      `SELECT mv.*, i.sku, i.product_name, m.merchant_code
       FROM inventory_movements mv
       JOIN inventory_items i ON i.id = mv.inventory_item_id
       JOIN merchants m ON m.id = mv.merchant_id
       ORDER BY mv.id DESC LIMIT 250`
    )
    .all();
  res.json({ movements });
});

warehouseAndOrdersRouter.post(
  '/inventory/adjust',
  requireAuth,
  requireRoles(['SUPER_ADMIN', 'COMPANY_ADMIN', 'WAREHOUSE_MANAGER', 'INVENTORY_CONTROLLER']),
  (req: AuthedRequest, res) => {
    const { inventory_item_id, movement_type = 'ADJUSTMENT', qty_delta, notes } = req.body || {};
    const delta = Number(qty_delta);
    if (!inventory_item_id || !Number.isInteger(delta) || delta === 0 || !notes || String(notes).trim().length < 4) {
      res.status(400).json({ error: 'Valid item, non-zero integer delta, and authorization notes are required.' });
      return;
    }

    const updated = withTransaction(() => {
      const item = db.prepare('SELECT * FROM inventory_items WHERE id = ?').get(Number(inventory_item_id)) as any;
      if (!item) {
        throw new Error('NOT_FOUND');
      }
      const nextAvailable = item.available_qty + delta;
      if (nextAvailable < 0) {
        throw new Error('NEGATIVE_STOCK');
      }
      db.prepare("UPDATE inventory_items SET available_qty = ?, updated_at = datetime('now') WHERE id = ?").run(
        nextAvailable,
        item.id
      );
      db.prepare(
        `INSERT INTO inventory_movements (
          merchant_id, inventory_item_id, movement_type, qty_delta, balance_after,
          reference_type, reference_id, authorized_by, notes
        ) VALUES (?, ?, ?, ?, ?, 'MANUAL_ADJUSTMENT', ?, ?, ?)`
      ).run(
        item.merchant_id,
        item.id,
        movement_type,
        delta,
        nextAvailable,
        `ADJ-${Date.now().toString(36).toUpperCase()}`,
        req.user!.id,
        String(notes).trim()
      );
      return db.prepare('SELECT * FROM inventory_items WHERE id = ?').get(item.id);
    });

    recordAudit(req.user!, 'INVENTORY_ADJUSTED', 'inventory_items', inventory_item_id, { delta, notes });
    res.json({ item: updated });
  }
);

// Orders & Idempotent Import
warehouseAndOrdersRouter.get('/orders', requireAuth, (req: AuthedRequest, res) => {
  let orders: any[];
  if (req.user && isMerchantUser(req.user)) {
    orders = db
      .prepare(
        `SELECT o.*, m.business_name, m.merchant_code
         FROM orders o JOIN merchants m ON m.id = o.merchant_id
         WHERE o.merchant_id = ?
         ORDER BY o.id DESC`
      )
      .all(req.user.merchant_id);
  } else {
    orders = db
      .prepare(
        `SELECT o.*, m.business_name, m.merchant_code, u.full_name as driver_name
         FROM orders o
         JOIN merchants m ON m.id = o.merchant_id
         LEFT JOIN users u ON u.id = o.assigned_driver_id
         ORDER BY o.id DESC`
      )
      .all();
  }
  for (const o of orders) {
    o.items = db.prepare('SELECT * FROM order_items WHERE order_id = ?').all(o.id);
    o.timeline = db.prepare('SELECT * FROM order_timeline WHERE order_id = ? ORDER BY id ASC').all(o.id);
  }
  res.json({ orders });
});

const importOrderSchema = z.object({
  merchant_id: z.coerce.number().int().optional(),
  external_order_id: z.string().trim().min(1).max(100),
  idempotency_key: z.string().trim().min(1).max(140).optional(),
  source: z
    .enum(['MANUAL', 'CSV', 'EXCEL', 'GOOGLE_SHEETS', 'SHOPIFY', 'WOOCOMMERCE', 'AMAZON', 'REST_API', 'WEBHOOK'])
    .default('MANUAL'),
  customer_name: z.string().trim().min(2).max(120),
  customer_phone: z.string().trim().min(7).max(30),
  delivery_address: z.string().trim().min(4).max(250),
  delivery_zone: z.string().trim().min(2).max(40).default('NBO-CBD'),
  county: z.string().trim().min(2).max(60).default('Nairobi'),
  payment_type: z.enum(['COD', 'PREPAID']).default('COD'),
  cod_amount_kes: z.coerce.number().min(0).max(500000).default(0),
  items: z
    .array(
      z.object({
        sku: z.string().trim().min(1).max(80),
        quantity: z.coerce.number().int().min(1).max(1000),
        unit_price_kes: z.coerce.number().min(0).max(1000000).default(0),
      })
    )
    .min(1),
});

warehouseAndOrdersRouter.post('/orders/import', requireAuth, (req: AuthedRequest, res) => {
  const payload = Array.isArray(req.body?.orders) ? req.body.orders : [req.body];
  const results: Array<{ external_order_id: string; status: string; order_ref?: string; tracking_number?: string; error?: string }> = [];

  for (const raw of payload) {
    const parsed = importOrderSchema.safeParse(raw);
    if (!parsed.success) {
      results.push({
        external_order_id: String(raw?.external_order_id || 'UNKNOWN'),
        status: 'VALIDATION_FAILED',
        error: parsed.error.issues[0]?.message || 'Invalid order schema',
      });
      continue;
    }
    const d = parsed.data;
    const merchantId = req.user && isMerchantUser(req.user) ? req.user.merchant_id : d.merchant_id;
    if (!merchantId) {
      results.push({ external_order_id: d.external_order_id, status: 'FAILED', error: 'Merchant ID is required.' });
      continue;
    }

    const idempotencyKey = d.idempotency_key || `${merchantId}:${d.external_order_id}`;
    const duplicate = db.prepare('SELECT id, order_ref, tracking_number FROM orders WHERE idempotency_key = ?').get(idempotencyKey) as any;
    if (duplicate) {
      results.push({
        external_order_id: d.external_order_id,
        status: 'DUPLICATE_SKIPPED',
        order_ref: duplicate.order_ref,
        tracking_number: duplicate.tracking_number,
      });
      continue;
    }

    const merchant = db.prepare('SELECT * FROM merchants WHERE id = ?').get(merchantId) as any;
    if (!merchant) {
      results.push({ external_order_id: d.external_order_id, status: 'FAILED', error: 'Merchant not found.' });
      continue;
    }

    // Validate SKUs strictly against THIS merchant's inventory (cross-merchant isolation!)
    const resolvedItems: Array<{ inv: any; quantity: number; unit_price_kes: number }> = [];
    let skuError = '';
    for (const item of d.items) {
      const inv = db
        .prepare('SELECT * FROM inventory_items WHERE merchant_id = ? AND sku = ?')
        .get(merchantId, item.sku) as any;
      if (!inv) {
        skuError = `SKU ${item.sku} does not exist in merchant ${merchant.merchant_code} inventory.`;
        break;
      }
      resolvedItems.push({ inv, quantity: item.quantity, unit_price_kes: item.unit_price_kes });
    }
    if (skuError) {
      results.push({ external_order_id: d.external_order_id, status: 'SKU_ERROR', error: skuError });
      continue;
    }

    const zone = db.prepare('SELECT * FROM delivery_zones WHERE zone_code = ?').get(d.delivery_zone) as any;
    const deliveryFee = zone ? zone.base_rate_kes : merchant.delivery_base_fee_kes;
    const fulfilmentFee = merchant.fulfilment_fee_kes;
    const codFee = d.payment_type === 'COD' ? Math.round((d.cod_amount_kes * merchant.cod_fee_pct) / 100) : 0;

    const orderRef = `ORD-NBO-${Date.now().toString(36).toUpperCase().slice(-5)}${Math.floor(10 + Math.random() * 89)}`;
    const trackingNumber = `NFCTRK${Date.now().toString().slice(-6)}${Math.floor(100 + Math.random() * 899)}`;

    withTransaction(() => {
      const oRes = db
        .prepare(
          `INSERT INTO orders (
            order_ref, external_order_id, idempotency_key, merchant_id, source, customer_name, customer_phone,
            delivery_address, delivery_zone, county, payment_type, cod_amount_kes, fulfilment_fee_kes,
            delivery_fee_kes, cod_fee_kes, status, tracking_number
          ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'PENDING_CONFIRMATION', ?)`
        )
        .run(
          orderRef,
          d.external_order_id,
          idempotencyKey,
          merchantId,
          d.source,
          d.customer_name,
          d.customer_phone,
          d.delivery_address,
          d.delivery_zone,
          zone?.county || d.county,
          d.payment_type,
          d.payment_type === 'COD' ? d.cod_amount_kes : 0,
          fulfilmentFee,
          deliveryFee,
          codFee,
          trackingNumber
        );
      const orderId = Number(oRes.lastInsertRowid);

      const insItem = db.prepare(
        `INSERT INTO order_items (order_id, inventory_item_id, sku, product_name, quantity, unit_price_kes)
         VALUES (?, ?, ?, ?, ?, ?)`
      );
      for (const rItem of resolvedItems) {
        insItem.run(orderId, rItem.inv.id, rItem.inv.sku, rItem.inv.product_name, rItem.quantity, rItem.unit_price_kes);
      }

      db.prepare(
        `INSERT INTO order_timeline (order_id, status, public_note, actor_user_id)
         VALUES (?, 'PENDING_CONFIRMATION', 'Order received at Nairobi Fulfilment Center and queued for customer confirmation.', ?)`
      ).run(orderId, req.user!.id);
    });

    recordAudit(req.user!, 'ORDER_IMPORTED', 'orders', orderRef, { merchant_id: merchantId, source: d.source });
    results.push({
      external_order_id: d.external_order_id,
      status: 'IMPORTED',
      order_ref: orderRef,
      tracking_number: trackingNumber,
    });
  }

  res.status(201).json({ results });
});

// Call Centre & Customer Confirmation
warehouseAndOrdersRouter.get(
  '/call-centre/queue',
  requireAuth,
  requireRoles(['SUPER_ADMIN', 'COMPANY_ADMIN', 'OPERATIONS_MANAGER', 'CALL_CENTRE_MANAGER', 'CALL_CENTRE_AGENT']),
  (_req, res) => {
    const queue = db
      .prepare(
        `SELECT o.id, o.order_ref, o.tracking_number, o.customer_name, o.customer_phone, o.delivery_address,
                o.delivery_zone, o.county, o.payment_type, o.cod_amount_kes, o.status, o.failure_reason, o.created_at,
                m.business_name, m.merchant_code
         FROM orders o
         JOIN merchants m ON m.id = o.merchant_id
         WHERE o.status IN ('IMPORTED', 'VALIDATED', 'PENDING_CONFIRMATION', 'RESCHEDULED', 'ADDRESS_VERIFICATION_REQUIRED', 'CUSTOMER_UNREACHABLE', 'FAILED_DELIVERY')
         ORDER BY o.id ASC`
      )
      .all() as any[];

    for (const q of queue) {
      q.items = db.prepare('SELECT sku, product_name, quantity FROM order_items WHERE order_id = ?').all(q.id);
      q.calls = db
        .prepare(
          `SELECT c.*, u.full_name as agent_name
           FROM call_centre_logs c LEFT JOIN users u ON u.id = c.agent_id
           WHERE c.order_id = ? ORDER BY c.id DESC`
        )
        .all(q.id);
    }

    const stats = db
      .prepare(
        `SELECT
           SUM(CASE WHEN status IN ('IMPORTED','VALIDATED','PENDING_CONFIRMATION') THEN 1 ELSE 0 END) as new_awaiting,
           SUM(CASE WHEN status = 'ADDRESS_VERIFICATION_REQUIRED' THEN 1 ELSE 0 END) as address_issues,
           SUM(CASE WHEN status IN ('RESCHEDULED','CUSTOMER_UNREACHABLE') THEN 1 ELSE 0 END) as callbacks_no_answer,
           SUM(CASE WHEN status IN ('STOCK_RESERVED','PICKING','PICKED','PACKING','PACKED','READY_FOR_DISPATCH') THEN 1 ELSE 0 END) as confirmed,
           SUM(CASE WHEN status IN ('DISPATCHED','OUT_FOR_DELIVERY') THEN 1 ELSE 0 END) as dispatched,
           SUM(CASE WHEN status = 'DELIVERED' THEN 1 ELSE 0 END) as delivered,
           SUM(CASE WHEN status IN ('CANCELLED','RETURNED','FAILED_DELIVERY') THEN 1 ELSE 0 END) as cancelled_returned,
           COUNT(*) as total
         FROM orders`
      )
      .get() as any;

    const totalDecided = Number(stats?.confirmed || 0) + Number(stats?.dispatched || 0) + Number(stats?.delivered || 0) + Number(stats?.cancelled_returned || 0);
    const totalConfirmedPositive = Number(stats?.confirmed || 0) + Number(stats?.dispatched || 0) + Number(stats?.delivered || 0);
    const confirmRate = totalDecided > 0 ? Math.round((totalConfirmedPositive / totalDecided) * 100) : 100;

    const callLogs = db
      .prepare(
        `SELECT c.*, o.order_ref, o.customer_name, o.customer_phone, o.status as order_status, u.full_name as agent_name
         FROM call_centre_logs c
         JOIN orders o ON o.id = c.order_id
         LEFT JOIN users u ON u.id = c.agent_id
         ORDER BY c.id DESC LIMIT 60`
      )
      .all();

    res.json({
      queue,
      kpis: {
        new_awaiting: Number(stats?.new_awaiting || 0),
        address_issues: Number(stats?.address_issues || 0),
        callbacks_no_answer: Number(stats?.callbacks_no_answer || 0),
        confirmed: Number(stats?.confirmed || 0),
        dispatched: Number(stats?.dispatched || 0),
        delivered: Number(stats?.delivered || 0),
        cancelled_returned: Number(stats?.cancelled_returned || 0),
        confirm_rate: confirmRate,
      },
      call_logs: callLogs,
    });
  }
);

warehouseAndOrdersRouter.get(
  '/call-centre/screen-pop',
  requireAuth,
  requireRoles(['SUPER_ADMIN', 'COMPANY_ADMIN', 'OPERATIONS_MANAGER', 'CALL_CENTRE_MANAGER', 'CALL_CENTRE_AGENT']),
  (req, res) => {
    const q = String(req.query.q || '').trim();
    if (!q) {
      res.status(400).json({ error: 'Enter a phone number (+2547...), order ref (ORD-NBO-...), or tracking number.' });
      return;
    }
    const digits = q.replace(/\D/g, '');
    const phoneSuffix = digits.length >= 7 ? digits.slice(-9) : digits;

    const matches = db
      .prepare(
        `SELECT o.*, m.business_name, m.merchant_code
         FROM orders o
         JOIN merchants m ON m.id = o.merchant_id
         WHERE UPPER(o.order_ref) LIKE UPPER(?)
            OR UPPER(o.tracking_number) LIKE UPPER(?)
            OR (? != '' AND REPLACE(REPLACE(o.customer_phone, '+', ''), ' ', '') LIKE ?)
         ORDER BY o.id DESC LIMIT 20`
      )
      .all(`%${q}%`, `%${q}%`, phoneSuffix, `%${phoneSuffix}%`) as any[];

    for (const m of matches) {
      m.items = db.prepare('SELECT sku, product_name, quantity FROM order_items WHERE order_id = ?').all(m.id);
      m.calls = db
        .prepare(
          `SELECT c.*, u.full_name as agent_name
           FROM call_centre_logs c LEFT JOIN users u ON u.id = c.agent_id
           WHERE c.order_id = ? ORDER BY c.id DESC`
        )
        .all(m.id);
    }

    res.json({ matches });
  }
);

warehouseAndOrdersRouter.post(
  '/call-centre/orders/:id/call',
  requireAuth,
  requireRoles(['SUPER_ADMIN', 'COMPANY_ADMIN', 'OPERATIONS_MANAGER', 'CALL_CENTRE_MANAGER', 'CALL_CENTRE_AGENT']),
  (req: AuthedRequest, res) => {
    const orderId = Number(req.params.id);
    const { outcome, notes = '', updated_address, updated_zone } = req.body || {};
    const validOutcomes = ['CONFIRMED', 'RESCHEDULED', 'ADDRESS_UPDATED', 'UNREACHABLE', 'CANCELLED', 'ESCALATED', 'FAILED_DELIVERY_FOLLOWUP'];
    if (!validOutcomes.includes(outcome)) {
      res.status(400).json({ error: 'Invalid call centre outcome.' });
      return;
    }

    const order = db.prepare('SELECT * FROM orders WHERE id = ?').get(orderId) as any;
    if (!order) {
      res.status(404).json({ error: 'Order not found.' });
      return;
    }

    try {
      withTransaction(() => {
        const attempts = db.prepare('SELECT COUNT(*) as c FROM call_centre_logs WHERE order_id = ?').get(orderId) as { c: number };
        db.prepare(
          `INSERT INTO call_centre_logs (order_id, agent_id, attempt_number, outcome, notes)
           VALUES (?, ?, ?, ?, ?)`
        ).run(orderId, req.user!.id, attempts.c + 1, outcome, notes);

        if (updated_address) {
          db.prepare('UPDATE orders SET delivery_address = ? WHERE id = ?').run(String(updated_address), orderId);
        }
        if (updated_zone) {
          db.prepare('UPDATE orders SET delivery_zone = ? WHERE id = ?').run(String(updated_zone), orderId);
        }

        if (outcome === 'CONFIRMED') {
          const items = db.prepare('SELECT * FROM order_items WHERE order_id = ?').all(orderId) as any[];
          if (!['STOCK_RESERVED', 'PICKING', 'PICKED', 'PACKING', 'PACKED'].includes(order.status)) {
            for (const item of items) {
              const inv = db
                .prepare('SELECT * FROM inventory_items WHERE id = ? AND merchant_id = ?')
                .get(item.inventory_item_id, order.merchant_id) as any;
              if (!inv || inv.available_qty < item.quantity) {
                throw new Error(`INSUFFICIENT_STOCK:${item.sku}`);
              }
              const newAvail = inv.available_qty - item.quantity;
              const newRes = inv.reserved_qty + item.quantity;
              db.prepare("UPDATE inventory_items SET available_qty = ?, reserved_qty = ?, updated_at = datetime('now') WHERE id = ?").run(
                newAvail,
                newRes,
                inv.id
              );
              db.prepare(
                `INSERT INTO inventory_movements (
                  merchant_id, inventory_item_id, movement_type, qty_delta, balance_after,
                  reference_type, reference_id, authorized_by, notes
                ) VALUES (?, ?, 'RESERVATION', ?, ?, 'ORDER', ?, ?, 'Reserved upon customer call confirmation')`
              ).run(order.merchant_id, inv.id, -item.quantity, newAvail, order.order_ref, req.user!.id);
            }
          }
          db.prepare("UPDATE orders SET status = 'STOCK_RESERVED', updated_at = datetime('now') WHERE id = ?").run(orderId);
          db.prepare(
            `INSERT INTO order_timeline (order_id, status, public_note, actor_user_id)
             VALUES (?, 'CONFIRMED', 'Order confirmed with recipient and stock allocated for fulfilment.', ?)`
          ).run(orderId, req.user!.id);
        } else if (outcome === 'CANCELLED') {
          if (order.status === 'STOCK_RESERVED') {
            const items = db.prepare('SELECT * FROM order_items WHERE order_id = ?').all(orderId) as any[];
            for (const item of items) {
              const inv = db.prepare('SELECT * FROM inventory_items WHERE id = ?').get(item.inventory_item_id) as any;
              if (inv && inv.reserved_qty >= item.quantity) {
                const newAvail = inv.available_qty + item.quantity;
                db.prepare("UPDATE inventory_items SET available_qty = ?, reserved_qty = reserved_qty - ?, updated_at = datetime('now') WHERE id = ?").run(
                  newAvail,
                  item.quantity,
                  inv.id
                );
                db.prepare(
                  `INSERT INTO inventory_movements (
                    merchant_id, inventory_item_id, movement_type, qty_delta, balance_after,
                    reference_type, reference_id, authorized_by, notes
                  ) VALUES (?, ?, 'RELEASE', ?, ?, 'ORDER', ?, ?, 'Released upon cancellation')`
                ).run(order.merchant_id, inv.id, item.quantity, newAvail, order.order_ref, req.user!.id);
              }
            }
          }
          db.prepare("UPDATE orders SET status = 'CANCELLED', updated_at = datetime('now') WHERE id = ?").run(orderId);
          db.prepare(
            `INSERT INTO order_timeline (order_id, status, public_note, actor_user_id)
             VALUES (?, 'CANCELLED', 'Order cancelled during customer confirmation.', ?)`
          ).run(orderId, req.user!.id);
        } else {
          const nextStatus =
            outcome === 'UNREACHABLE'
              ? 'CUSTOMER_UNREACHABLE'
              : outcome === 'RESCHEDULED'
              ? 'RESCHEDULED'
              : outcome === 'ADDRESS_UPDATED'
              ? 'PENDING_CONFIRMATION'
              : 'ON_HOLD';
          db.prepare("UPDATE orders SET status = ?, updated_at = datetime('now') WHERE id = ?").run(nextStatus, orderId);
          db.prepare(
            `INSERT INTO order_timeline (order_id, status, public_note, actor_user_id)
             VALUES (?, ?, ?, ?)`
          ).run(orderId, nextStatus, notes || `Call outcome recorded: ${outcome}`, req.user!.id);
        }
      });
    } catch (err: any) {
      if (String(err.message).startsWith('INSUFFICIENT_STOCK:')) {
        res.status(409).json({ error: `Insufficient available inventory for ${err.message.split(':')[1]}.` });
        return;
      }
      throw err;
    }

    recordAudit(req.user!, 'CALL_CENTRE_LOGGED', 'orders', orderId, { outcome });
    res.json({ order: db.prepare('SELECT * FROM orders WHERE id = ?').get(orderId) });
  }
);

// Picking, Packing & Dispatch
const NEXT_FULFILMENT_STATUS: Record<string, string> = {
  STOCK_RESERVED: 'PICKING',
  PICKING: 'PICKED',
  PICKED: 'PACKING',
  PACKING: 'PACKED',
  PACKED: 'READY_FOR_DISPATCH',
  READY_FOR_DISPATCH: 'DISPATCHED',
  DISPATCHED: 'OUT_FOR_DELIVERY',
};

warehouseAndOrdersRouter.post(
  '/fulfilment/orders/:id/advance',
  requireAuth,
  requireRoles([
    'SUPER_ADMIN',
    'COMPANY_ADMIN',
    'OPERATIONS_MANAGER',
    'WAREHOUSE_MANAGER',
    'PICKER',
    'PACKER',
    'DISPATCH_MANAGER',
    'DISPATCHER',
    'COURIER_MANAGER',
  ]),
  (req: AuthedRequest, res) => {
    const orderId = Number(req.params.id);
    const { target_status, driver_id, note } = req.body || {};
    const order = db.prepare('SELECT * FROM orders WHERE id = ?').get(orderId) as any;
    if (!order) {
      res.status(404).json({ error: 'Order not found.' });
      return;
    }
    const nextStatus = target_status || NEXT_FULFILMENT_STATUS[order.status];
    if (!nextStatus) {
      res.status(400).json({ error: `Order in status ${order.status} cannot advance automatically via fulfilment.` });
      return;
    }

    if (nextStatus === 'DISPATCHED' && !driver_id && !order.assigned_driver_id) {
      res.status(400).json({ error: 'Assign a driver/rider before dispatching the parcel.' });
      return;
    }

    withTransaction(() => {
      const items = db.prepare('SELECT * FROM order_items WHERE order_id = ?').all(orderId) as any[];
      if (nextStatus === 'PICKED') {
        for (const item of items) {
          const inv = db.prepare('SELECT * FROM inventory_items WHERE id = ?').get(item.inventory_item_id) as any;
          if (inv && inv.reserved_qty >= item.quantity) {
            db.prepare(
              "UPDATE inventory_items SET reserved_qty = reserved_qty - ?, picked_qty = picked_qty + ?, updated_at = datetime('now') WHERE id = ?"
            ).run(item.quantity, item.quantity, inv.id);
            db.prepare(
              `INSERT INTO inventory_movements (
                merchant_id, inventory_item_id, movement_type, qty_delta, balance_after,
                reference_type, reference_id, authorized_by, notes
              ) VALUES (?, ?, 'PICKING', ?, ?, 'ORDER', ?, ?, 'Picked from bin')`
            ).run(order.merchant_id, inv.id, 0, inv.available_qty, order.order_ref, req.user!.id);
          }
        }
        db.prepare('UPDATE orders SET assigned_picker_id = ? WHERE id = ?').run(req.user!.id, orderId);
      }

      if (nextStatus === 'PACKED') {
        db.prepare('UPDATE orders SET assigned_packer_id = ? WHERE id = ?').run(req.user!.id, orderId);
      }

      if (nextStatus === 'DISPATCHED') {
        const assignedDriver = Number(driver_id || order.assigned_driver_id);
        for (const item of items) {
          const inv = db.prepare('SELECT * FROM inventory_items WHERE id = ?').get(item.inventory_item_id) as any;
          if (inv && inv.picked_qty >= item.quantity) {
            db.prepare(
              "UPDATE inventory_items SET picked_qty = picked_qty - ?, updated_at = datetime('now') WHERE id = ?"
            ).run(item.quantity, inv.id);
            db.prepare(
              `INSERT INTO inventory_movements (
                merchant_id, inventory_item_id, movement_type, qty_delta, balance_after,
                reference_type, reference_id, authorized_by, notes
              ) VALUES (?, ?, 'DISPATCH', ?, ?, 'ORDER', ?, ?, 'Handed over on dispatch manifest')`
            ).run(order.merchant_id, inv.id, 0, inv.available_qty, order.order_ref, req.user!.id);
          }
        }
        db.prepare('UPDATE orders SET assigned_driver_id = ? WHERE id = ?').run(assignedDriver, orderId);
      }

      db.prepare("UPDATE orders SET status = ?, updated_at = datetime('now') WHERE id = ?").run(nextStatus, orderId);
      db.prepare(
        `INSERT INTO order_timeline (order_id, status, public_note, actor_user_id)
         VALUES (?, ?, ?, ?)`
      ).run(orderId, nextStatus, note || `Fulfilment milestone updated to ${nextStatus.replaceAll('_', ' ')}.`, req.user!.id);
    });

    recordAudit(req.user!, 'ORDER_FULFILMENT_ADVANCED', 'orders', orderId, { from: order.status, to: nextStatus });
    res.json({ order: db.prepare('SELECT * FROM orders WHERE id = ?').get(orderId) });
  }
);

// Courier Bookings Management
warehouseAndOrdersRouter.get(
  '/courier/bookings',
  requireAuth,
  requireRoles(['SUPER_ADMIN', 'COMPANY_ADMIN', 'OPERATIONS_MANAGER', 'COURIER_MANAGER', 'DISPATCH_MANAGER', 'DISPATCHER']),
  (_req, res) => {
    const bookings = db
      .prepare(
        `SELECT b.*, u.full_name as driver_name, fv.plate_number
         FROM courier_bookings b
         LEFT JOIN users u ON u.id = b.assigned_driver_id
         LEFT JOIN fleet_vehicles fv ON fv.id = b.vehicle_id
         ORDER BY b.id DESC`
      )
      .all();
    res.json({ bookings });
  }
);

warehouseAndOrdersRouter.get('/courier/my-activity', requireAuth, (req: AuthedRequest, res) => {
  const bookings = db
    .prepare(
      `SELECT id, booking_ref, tracking_number, pickup_location, destination, vehicle_class, distance_km,
              pickup_mode, scheduled_at, quoted_fee_kes, status, created_at
       FROM courier_bookings
       ORDER BY id DESC LIMIT 25`
    )
    .all();
  res.json({ bookings, user: { full_name: req.user!.full_name, role: req.user!.role } });
});

warehouseAndOrdersRouter.patch(
  '/courier/bookings/:id/assign',
  requireAuth,
  requireRoles(['SUPER_ADMIN', 'COMPANY_ADMIN', 'COURIER_MANAGER', 'DISPATCH_MANAGER', 'DISPATCHER']),
  (req: AuthedRequest, res) => {
    const id = Number(req.params.id);
    const { driver_id, vehicle_id, status = 'OUT_FOR_DELIVERY' } = req.body || {};
    const booking = db.prepare('SELECT * FROM courier_bookings WHERE id = ?').get(id) as any;
    if (!booking) {
      res.status(404).json({ error: 'Courier booking not found.' });
      return;
    }

    withTransaction(() => {
      let tripRef = booking.trip_ref || null;
      if (vehicle_id && !booking.trip_ref) {
        tripRef = `TRP-NBO-${Date.now().toString(36).toUpperCase().slice(-5)}${Math.floor(10 + Math.random() * 89)}`;
        db.prepare(
          `INSERT INTO fleet_trips (
            trip_ref, vehicle_id, driver_id, booking_id, origin_label, destination_label,
            distance_km, quoted_fee_kes, status
          ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, 'DISPATCHED')`
        ).run(
          tripRef,
          Number(vehicle_id),
          driver_id ? Number(driver_id) : null,
          id,
          booking.pickup_location,
          booking.destination,
          Number(booking.distance_km || 5),
          Number(booking.quoted_fee_kes || 0)
        );
        db.prepare("UPDATE fleet_vehicles SET status = 'ON_TRIP' WHERE id = ?").run(Number(vehicle_id));
      }

      db.prepare(
        `UPDATE courier_bookings
         SET assigned_driver_id = COALESCE(?, assigned_driver_id),
             vehicle_id = COALESCE(?, vehicle_id),
             trip_ref = COALESCE(?, trip_ref),
             status = ?
         WHERE id = ?`
      ).run(driver_id ? Number(driver_id) : null, vehicle_id ? Number(vehicle_id) : null, tripRef, status, id);
    });

    recordAudit(req.user!, 'COURIER_BOOKING_UPDATED', 'courier_bookings', id, { driver_id, vehicle_id, status });
    res.json({ booking: db.prepare('SELECT * FROM courier_bookings WHERE id = ?').get(id) });
  }
);

// Driver / Rider Mobile Application API
warehouseAndOrdersRouter.get('/driver/assignments', requireAuth, (req: AuthedRequest, res) => {
  const isDriver = req.user!.role === 'DRIVER';
  const orders = isDriver
    ? db
        .prepare(
          `SELECT o.id, o.order_ref, o.tracking_number, o.customer_name, o.customer_phone, o.delivery_address,
                  o.delivery_zone, o.county, o.payment_type, o.cod_amount_kes, o.status, o.pod_otp, o.delivered_at
           FROM orders o
           WHERE o.assigned_driver_id = ? AND o.status IN ('DISPATCHED', 'OUT_FOR_DELIVERY', 'DELIVERED', 'FAILED_DELIVERY')
           ORDER BY o.id DESC`
        )
        .all(req.user!.id)
    : db
        .prepare(
          `SELECT o.id, o.order_ref, o.tracking_number, o.customer_name, o.customer_phone, o.delivery_address,
                  o.delivery_zone, o.county, o.payment_type, o.cod_amount_kes, o.status, o.assigned_driver_id, o.delivered_at
           FROM orders o
           WHERE o.status IN ('DISPATCHED', 'OUT_FOR_DELIVERY', 'DELIVERED', 'FAILED_DELIVERY')
           ORDER BY o.id DESC`
        )
        .all();

  const courierParcels = isDriver
    ? db.prepare('SELECT * FROM courier_bookings WHERE assigned_driver_id = ? ORDER BY id DESC').all(req.user!.id)
    : db.prepare('SELECT * FROM courier_bookings ORDER BY id DESC').all();

  const pendingHandovers = isDriver
    ? db
        .prepare(
          `SELECT c.*, o.order_ref FROM cod_collections c JOIN orders o ON o.id = c.order_id
           WHERE c.driver_id = ? ORDER BY c.id DESC`
        )
        .all(req.user!.id)
    : db
        .prepare(
          `SELECT c.*, o.order_ref FROM cod_collections c JOIN orders o ON o.id = c.order_id
           ORDER BY c.id DESC`
        )
        .all();

  res.json({ orders, courierParcels, pendingHandovers });
});

warehouseAndOrdersRouter.post(
  '/driver/deliveries/:id/complete',
  requireAuth,
  requireRoles(['SUPER_ADMIN', 'COMPANY_ADMIN', 'COURIER_MANAGER', 'DISPATCH_MANAGER', 'DRIVER']),
  (req: AuthedRequest, res) => {
    const orderId = Number(req.params.id);
    const { pod_otp, pod_signature_name, pod_photo_note = '', collection_method = 'MPESA', payment_reference = '', collected_amount_kes } = req.body || {};

    if (!pod_otp && !pod_signature_name) {
      res.status(400).json({ error: 'Proof of Delivery requires recipient OTP or recipient signature name.' });
      return;
    }

    const order = db.prepare('SELECT * FROM orders WHERE id = ?').get(orderId) as any;
    if (!order) {
      res.status(404).json({ error: 'Order not found.' });
      return;
    }
    if (req.user!.role === 'DRIVER' && order.assigned_driver_id !== req.user!.id) {
      res.status(403).json({ error: 'Order is not assigned to your driver account.' });
      return;
    }
    if (order.status === 'DELIVERED') {
      res.status(409).json({ error: 'Order is already marked delivered.' });
      return;
    }

    withTransaction(() => {
      db.prepare(
        `UPDATE orders
         SET status = 'DELIVERED',
             pod_otp = ?,
             pod_signature_name = ?,
             pod_photo_note = ?,
             delivered_at = datetime('now'),
             updated_at = datetime('now')
         WHERE id = ?`
      ).run(pod_otp || '', pod_signature_name || '', pod_photo_note, orderId);

      db.prepare(
        `INSERT INTO order_timeline (order_id, status, public_note, actor_user_id)
         VALUES (?, 'DELIVERED', 'Delivered to recipient with verified Proof of Delivery.', ?)`
      ).run(orderId, req.user!.id);

      if (order.payment_type === 'COD' && order.cod_amount_kes > 0) {
        const collected = collected_amount_kes !== undefined ? Number(collected_amount_kes) : order.cod_amount_kes;
        const ref = payment_reference || (collection_method === 'CASH' ? `CASH-${order.order_ref}` : `MPESA-${Date.now().toString(36).toUpperCase()}`);
        db.prepare(
          `INSERT INTO cod_collections (
            order_id, merchant_id, driver_id, expected_amount_kes, collected_amount_kes,
            collection_method, payment_reference, driver_handover_status, finance_verification_status
          ) VALUES (?, ?, ?, ?, ?, ?, ?, 'PENDING_HANDOVER', 'PENDING_VERIFICATION')`
        ).run(
          orderId,
          order.merchant_id,
          order.assigned_driver_id || req.user!.id,
          order.cod_amount_kes,
          collected,
          collection_method,
          ref
        );
      }
    });

    recordAudit(req.user!, 'DELIVERY_COMPLETED_POD', 'orders', orderId, { pod_otp, collection_method });
    res.json({ order: db.prepare('SELECT * FROM orders WHERE id = ?').get(orderId) });
  }
);

warehouseAndOrdersRouter.post(
  '/driver/deliveries/:id/fail',
  requireAuth,
  requireRoles(['SUPER_ADMIN', 'COMPANY_ADMIN', 'COURIER_MANAGER', 'DISPATCH_MANAGER', 'DRIVER']),
  (req: AuthedRequest, res) => {
    const orderId = Number(req.params.id);
    const { failure_reason } = req.body || {};
    if (!failure_reason || String(failure_reason).trim().length < 3) {
      res.status(400).json({ error: 'Provide a clear failure reason.' });
      return;
    }
    const order = db.prepare('SELECT * FROM orders WHERE id = ?').get(orderId) as any;
    if (!order) {
      res.status(404).json({ error: 'Order not found.' });
      return;
    }
    withTransaction(() => {
      db.prepare("UPDATE orders SET status = 'FAILED_DELIVERY', failure_reason = ?, updated_at = datetime('now') WHERE id = ?").run(
        String(failure_reason).trim(),
        orderId
      );
      db.prepare(
        `INSERT INTO order_timeline (order_id, status, public_note, actor_user_id)
         VALUES (?, 'FAILED_DELIVERY', ?, ?)`
      ).run(orderId, `Delivery attempt unsuccessful: ${String(failure_reason).trim()}`, req.user!.id);
    });
    recordAudit(req.user!, 'DELIVERY_FAILED', 'orders', orderId, { failure_reason });
    res.json({ order: db.prepare('SELECT * FROM orders WHERE id = ?').get(orderId) });
  }
);

warehouseAndOrdersRouter.post(
  '/driver/handover',
  requireAuth,
  requireRoles(['SUPER_ADMIN', 'COMPANY_ADMIN', 'COURIER_MANAGER', 'DISPATCH_MANAGER', 'DRIVER']),
  (req: AuthedRequest, res) => {
    const { collection_ids } = req.body || {};
    const ids: number[] = Array.isArray(collection_ids) ? collection_ids.map(Number) : [];
    if (ids.length === 0) {
      res.status(400).json({ error: 'Select at least one COD collection to hand over.' });
      return;
    }

    const stmt = db.prepare(
      `UPDATE cod_collections
       SET driver_handover_status = 'HANDED_OVER', handover_at = datetime('now')
       WHERE id = ? AND driver_handover_status = 'PENDING_HANDOVER'`
    );
    for (const id of ids) {
      stmt.run(id);
    }

    recordAudit(req.user!, 'DRIVER_COD_HANDOVER', 'cod_collections', ids.join(','), { count: ids.length });
    res.json({ ok: true, count: ids.length });
  }
);
