import { Router } from 'express';
import { z } from 'zod';
import { db } from '../db.ts';
import { recordAudit } from '../auth.ts';

export const publicRouter = Router();

const merchantApplicationSchema = z.object({
  country: z.string().trim().min(2).max(80),
  business_name: z.string().trim().min(2).max(140),
  trading_name: z.string().trim().max(140).optional().default(''),
  website: z.string().trim().max(200).optional().default(''),
  contact_person: z.string().trim().min(2).max(120),
  email: z.string().trim().email().max(160),
  phone: z.string().trim().min(6).max(40),
  product_categories: z.string().trim().min(2).max(300),
  estimated_monthly_orders: z.coerce.number().int().min(0).max(1000000),
  current_stock_location: z.string().trim().max(140).optional().default(''),
  expected_inventory_shipment: z.string().trim().max(200).optional().default(''),
  sku_count: z.coerce.number().int().min(0).max(100000).optional().default(0),
  storage_requirements: z.string().trim().max(300).optional().default('Standard shelving'),
  delivery_requirements: z.string().trim().max(300).optional().default('Nairobi & Nationwide'),
  cod_required: z.boolean().optional().default(true),
  preferred_currency: z.string().trim().min(3).max(10).optional().default('USD'),
  preferred_settlement_method: z.string().trim().min(2).max(60).optional().default('INTERNATIONAL_BANK'),
  additional_info: z.string().trim().max(1000).optional().default(''),
  lead_type: z.enum(['INTERNATIONAL_MERCHANT', 'SWITCH_PROVIDER', 'GENERAL_QUOTE', 'CORRIDOR_ENQUIRY']).optional().default('INTERNATIONAL_MERCHANT'),
  source: z.string().trim().max(80).optional().default('WEBSITE'),
  landing_page: z.string().trim().max(160).optional().default('/'),
  campaign: z.string().trim().max(240).optional().default(''),
});

const courierBookingSchema = z.object({
  sender_name: z.string().trim().min(2).max(120),
  sender_phone: z.string().trim().min(7).max(30),
  pickup_location: z.string().trim().min(2).max(240),
  pickup_lat: z.coerce.number().min(-90).max(90).optional().nullable(),
  pickup_lng: z.coerce.number().min(-180).max(180).optional().nullable(),
  recipient_name: z.string().trim().min(2).max(120),
  recipient_phone: z.string().trim().min(7).max(30),
  destination: z.string().trim().min(2).max(240),
  dropoff_lat: z.coerce.number().min(-90).max(90).optional().nullable(),
  dropoff_lng: z.coerce.number().min(-180).max(180).optional().nullable(),
  delivery_zone: z.string().trim().min(2).max(40).default('NBO-CBD'),
  vehicle_class: z.enum(['MOTORBIKE', 'VAN', 'TRUCK_3T', 'TRUCK_5T', 'TRUCK_10T']).default('MOTORBIKE'),
  distance_km: z.coerce.number().min(0.5).max(3000).optional(),
  pickup_mode: z.enum(['PICKUP_NOW', 'SCHEDULED']).default('PICKUP_NOW'),
  scheduled_at: z.string().trim().max(60).optional().default(''),
  parcel_description: z.string().trim().min(2).max(240),
  quantity: z.coerce.number().int().min(1).max(500).default(1),
  weight_kg: z.coerce.number().min(0.1).max(20000).default(1),
  dimensions_cm: z.string().trim().max(60).optional().default('30x20x15'),
  urgency: z.enum(['SAME_DAY', 'NEXT_DAY', 'STANDARD', 'EXPRESS', 'INTERCITY']).default('SAME_DAY'),
  cod_required: z.boolean().default(false),
  cod_amount_kes: z.coerce.number().min(0).max(500000).default(0),
  special_instructions: z.string().trim().max(400).optional().default(''),
});

function haversineRoadKm(lat1: number, lng1: number, lat2: number, lng2: number): number {
  const toRad = (deg: number) => (deg * Math.PI) / 180;
  const R = 6371;
  const dLat = toRad(lat2 - lat1);
  const dLng = toRad(lng2 - lng1);
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLng / 2) * Math.sin(dLng / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  const roadEstimate = R * c * 1.28;
  return Math.max(1, Number(roadEstimate.toFixed(1)));
}

function computeVehicleClassQuote(
  cls: {
    class_code: string;
    category_name: string;
    description: string;
    base_rate_kes: number;
    base_distance_km: number;
    extra_per_km_kes: number;
    max_payload_kg: number;
  },
  distanceKm: number,
  codRequired = false,
  codAmountKes = 0
) {
  const safeDistance = Math.max(1, Number(distanceKm.toFixed(1)));
  const extraKm = Math.max(0, Number((safeDistance - cls.base_distance_km).toFixed(2)));
  const baseChargeKes = Math.round(cls.base_rate_kes);
  const distanceSurchargeKes = Math.round(extraKm * cls.extra_per_km_kes);
  const codSurchargeKes = codRequired ? Math.round(codAmountKes * 0.025) : 0;
  const totalFeeKes = baseChargeKes + distanceSurchargeKes + codSurchargeKes;
  return {
    class_code: cls.class_code,
    category_name: cls.category_name,
    description: cls.description,
    max_payload_kg: cls.max_payload_kg,
    base_rate_kes: cls.base_rate_kes,
    base_distance_km: cls.base_distance_km,
    extra_per_km_kes: cls.extra_per_km_kes,
    distance_km: safeDistance,
    extra_km: extraKm,
    base_charge_kes: baseChargeKes,
    distance_surcharge_kes: distanceSurchargeKes,
    cod_surcharge_kes: codSurchargeKes,
    total_fee_kes: totalFeeKes,
  };
}

publicRouter.get('/zones', (_req, res) => {
  const zones = db.prepare('SELECT * FROM delivery_zones ORDER BY id ASC').all();
  res.json({ zones });
});

publicRouter.get('/vehicle-classes', (_req, res) => {
  const vehicleClasses = db
    .prepare('SELECT * FROM vehicle_classes WHERE is_active = 1 ORDER BY sort_order ASC, id ASC')
    .all();
  res.json({ vehicleClasses });
});

publicRouter.post('/courier-quote', (req, res) => {
  const {
    distance_km,
    pickup_lat,
    pickup_lng,
    dropoff_lat,
    dropoff_lng,
    cod_required = false,
    cod_amount_kes = 0,
  } = req.body || {};

  let resolvedDistanceKm = Number(distance_km);
  let distanceSource: 'ROUTE_API' | 'COORDINATE_ESTIMATE' | 'DEFAULT_METRO' = 'ROUTE_API';

  if (!Number.isFinite(resolvedDistanceKm) || resolvedDistanceKm <= 0) {
    if (
      Number.isFinite(Number(pickup_lat)) &&
      Number.isFinite(Number(pickup_lng)) &&
      Number.isFinite(Number(dropoff_lat)) &&
      Number.isFinite(Number(dropoff_lng))
    ) {
      resolvedDistanceKm = haversineRoadKm(Number(pickup_lat), Number(pickup_lng), Number(dropoff_lat), Number(dropoff_lng));
      distanceSource = 'COORDINATE_ESTIMATE';
    } else {
      resolvedDistanceKm = 5;
      distanceSource = 'DEFAULT_METRO';
    }
  }

  const classes = db
    .prepare('SELECT * FROM vehicle_classes WHERE is_active = 1 ORDER BY sort_order ASC, id ASC')
    .all() as any[];

  const quotes = classes.map((cls) =>
    computeVehicleClassQuote(cls, resolvedDistanceKm, Boolean(cod_required), Number(cod_amount_kes || 0))
  );

  res.json({
    distance_km: Number(resolvedDistanceKm.toFixed(1)),
    distance_source: distanceSource,
    quotes,
  });
});

publicRouter.get('/cms', (_req, res) => {
  const pages = db
    .prepare("SELECT slug, title, meta_description, hero_headline, hero_subheadline, body_json, updated_at FROM cms_pages WHERE status = 'PUBLISHED'")
    .all();
  res.json({ pages });
});

publicRouter.get('/cms/:slug', (req, res) => {
  const page = db
    .prepare("SELECT slug, title, meta_description, hero_headline, hero_subheadline, body_json, updated_at FROM cms_pages WHERE slug = ? AND status = 'PUBLISHED'")
    .get(req.params.slug);
  if (!page) {
    res.status(404).json({ error: 'Published page not found.' });
    return;
  }
  res.json({ page });
});

publicRouter.post('/merchant-application', (req, res) => {
  const parsed = merchantApplicationSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: 'Invalid application details.', issues: parsed.error.issues });
    return;
  }
  const d = parsed.data;
  const leadRef = `NFC-LEAD-${Date.now().toString(36).toUpperCase()}-${Math.floor(100 + Math.random() * 900)}`;

  // Auto-assign to active Merchant Account Manager, Operations Manager, or Admin
  const assignee = db
    .prepare(
      `SELECT id FROM users
       WHERE role IN ('MERCHANT_ACCOUNT_MANAGER', 'OPERATIONS_MANAGER', 'COMPANY_ADMIN', 'SUPER_ADMIN')
         AND is_active = 1
       ORDER BY CASE role
         WHEN 'MERCHANT_ACCOUNT_MANAGER' THEN 1
         WHEN 'OPERATIONS_MANAGER' THEN 2
         WHEN 'COMPANY_ADMIN' THEN 3
         ELSE 4
       END, id ASC
       LIMIT 1`
    )
    .get() as { id: number } | undefined;

  const normalizedSource = `${d.lead_type}:${d.source}`.slice(0, 80);
  const campaignSummary = d.campaign
    ? d.campaign.slice(0, 240)
    : `landing:${d.landing_page || '/'}`.slice(0, 240);

  const result = db
    .prepare(
      `INSERT INTO crm_leads (
        lead_ref, country, business_name, trading_name, website, contact_person, email, phone,
        product_categories, estimated_monthly_orders, current_stock_location, expected_inventory_shipment,
        sku_count, storage_requirements, delivery_requirements, cod_required, preferred_currency,
        preferred_settlement_method, additional_info, source, campaign, pipeline_stage, assigned_manager_id
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'New Lead', ?)`
    )
    .run(
      leadRef,
      d.country,
      d.business_name,
      d.trading_name,
      d.website,
      d.contact_person,
      d.email,
      d.phone,
      d.product_categories,
      d.estimated_monthly_orders,
      d.current_stock_location,
      d.expected_inventory_shipment,
      d.sku_count,
      d.storage_requirements,
      d.delivery_requirements,
      d.cod_required ? 1 : 0,
      d.preferred_currency,
      d.preferred_settlement_method,
      d.additional_info,
      normalizedSource,
      campaignSummary,
      assignee?.id ?? null
    );

  recordAudit(null, 'PUBLIC_LEAD_CREATED', 'crm_leads', result.lastInsertRowid as number, {
    lead_ref: leadRef,
    lead_type: d.lead_type,
    source: normalizedSource,
    landing_page: d.landing_page,
    campaign: campaignSummary,
    assigned_manager_id: assignee?.id ?? null,
    country: d.country,
    business_name: d.business_name,
  });

  res.status(201).json({
    lead_ref: leadRef,
    assigned: Boolean(assignee?.id),
    message:
      d.lead_type === 'SWITCH_PROVIDER'
        ? 'Your switching assessment has been logged in our CRM. Our Nairobi migration team will schedule your stock assessment before you make any changes with your current provider.'
        : 'Your merchant application has been registered in our CRM. An NFC Onboarding Manager will respond with KYC & quotation details.',
  });
});

publicRouter.post('/courier-booking', (req, res) => {
  const parsed = courierBookingSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: 'Invalid courier booking details.', issues: parsed.error.issues });
    return;
  }
  const d = parsed.data;

  const vehicleClass = db
    .prepare('SELECT * FROM vehicle_classes WHERE class_code = ? AND is_active = 1')
    .get(d.vehicle_class) as any;

  if (!vehicleClass) {
    res.status(400).json({ error: 'Selected vehicle class is not active or configured.' });
    return;
  }

  let resolvedDistanceKm = d.distance_km;
  if (!resolvedDistanceKm || resolvedDistanceKm <= 0) {
    if (d.pickup_lat != null && d.pickup_lng != null && d.dropoff_lat != null && d.dropoff_lng != null) {
      resolvedDistanceKm = haversineRoadKm(d.pickup_lat, d.pickup_lng, d.dropoff_lat, d.dropoff_lng);
    } else {
      resolvedDistanceKm = 5;
    }
  }

  const quote = computeVehicleClassQuote(
    vehicleClass,
    resolvedDistanceKm,
    d.cod_required,
    d.cod_required ? d.cod_amount_kes : 0
  );

  const bookingRef = `NFC-CB-${Date.now().toString(36).toUpperCase().slice(-6)}${Math.floor(10 + Math.random() * 89)}`;
  const trackingNumber = `NFCTRK${Date.now().toString().slice(-7)}${Math.floor(10 + Math.random() * 89)}`;

  db.prepare(
    `INSERT INTO courier_bookings (
      booking_ref, tracking_number, sender_name, sender_phone, pickup_location,
      pickup_lat, pickup_lng, recipient_name, recipient_phone, destination,
      dropoff_lat, dropoff_lng, delivery_zone, vehicle_class, distance_km,
      pickup_mode, scheduled_at, parcel_description, quantity, weight_kg,
      dimensions_cm, urgency, cod_required, cod_amount_kes, quoted_fee_kes, special_instructions, status
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'BOOKED')`
  ).run(
    bookingRef,
    trackingNumber,
    d.sender_name,
    d.sender_phone,
    d.pickup_location,
    d.pickup_lat ?? null,
    d.pickup_lng ?? null,
    d.recipient_name,
    d.recipient_phone,
    d.destination,
    d.dropoff_lat ?? null,
    d.dropoff_lng ?? null,
    d.delivery_zone,
    d.vehicle_class,
    quote.distance_km,
    d.pickup_mode,
    d.scheduled_at || null,
    d.parcel_description,
    d.quantity,
    d.weight_kg,
    d.dimensions_cm,
    d.urgency,
    d.cod_required ? 1 : 0,
    d.cod_required ? d.cod_amount_kes : 0,
    quote.total_fee_kes,
    d.special_instructions
  );

  res.status(201).json({
    booking_ref: bookingRef,
    tracking_number: trackingNumber,
    vehicle_class: d.vehicle_class,
    vehicle_name: vehicleClass.category_name,
    distance_km: quote.distance_km,
    quoted_fee_kes: quote.total_fee_kes,
    quote_breakdown: quote,
    pickup_mode: d.pickup_mode,
    scheduled_at: d.scheduled_at || null,
    sla_window: d.pickup_mode === 'PICKUP_NOW' ? 'Immediate Nairobi Dispatch Queue' : `Scheduled (${d.scheduled_at || 'Requested slot'})`,
    status: 'BOOKED',
  });
});

publicRouter.get('/track', (req, res) => {
  const code = String(req.query.code || '').trim().toUpperCase();
  const phoneLast4 = String(req.query.phoneLast4 || '').trim();

  if (!code || code.length < 4) {
    res.status(400).json({ error: 'Enter a valid tracking number or order reference.' });
    return;
  }

  // Strictly select ONLY public-safe fields — never merchant identity, SKUs, prices, warehouse bins, or financial balances.
  const order = db
    .prepare(
      `SELECT id, order_ref, tracking_number, delivery_zone, county, status, customer_phone, delivered_at, created_at, updated_at
       FROM orders
       WHERE UPPER(tracking_number) = ? OR UPPER(order_ref) = ?`
    )
    .get(code, code) as
    | {
        id: number;
        order_ref: string;
        tracking_number: string;
        delivery_zone: string;
        county: string;
        status: string;
        customer_phone: string;
        delivered_at: string | null;
        created_at: string;
        updated_at: string;
      }
    | undefined;

  if (order) {
    if (phoneLast4 && !order.customer_phone.replace(/\D/g, '').endsWith(phoneLast4)) {
      res.status(403).json({ error: 'Recipient phone verification did not match our shipment record.' });
      return;
    }

    const timeline = db
      .prepare('SELECT status, public_note, created_at FROM order_timeline WHERE order_id = ? ORDER BY id ASC')
      .all(order.id);

    res.json({
      shipment: {
        type: 'FULFILMENT_ORDER',
        tracking_number: order.tracking_number,
        reference: order.order_ref,
        destination_zone: order.delivery_zone,
        county: order.county,
        current_status: order.status,
        delivered_at: order.delivered_at,
        created_at: order.created_at,
        updated_at: order.updated_at,
        timeline,
      },
    });
    return;
  }

  const booking = db
    .prepare(
      `SELECT booking_ref, tracking_number, delivery_zone, vehicle_class, distance_km, pickup_mode, urgency, status, recipient_phone, delivered_at, created_at
       FROM courier_bookings
       WHERE UPPER(tracking_number) = ? OR UPPER(booking_ref) = ?`
    )
    .get(code, code) as
    | {
        booking_ref: string;
        tracking_number: string;
        delivery_zone: string;
        vehicle_class: string;
        distance_km: number;
        pickup_mode: string;
        urgency: string;
        status: string;
        recipient_phone: string;
        delivered_at: string | null;
        created_at: string;
      }
    | undefined;

  if (booking) {
    if (phoneLast4 && !booking.recipient_phone.replace(/\D/g, '').endsWith(phoneLast4)) {
      res.status(403).json({ error: 'Recipient phone verification did not match our shipment record.' });
      return;
    }

    res.json({
      shipment: {
        type: 'COURIER_PARCEL',
        tracking_number: booking.tracking_number,
        reference: booking.booking_ref,
        destination_zone: booking.delivery_zone,
        county: `${booking.vehicle_class || 'MOTORBIKE'} · ${booking.distance_km || 5} km`,
        current_status: booking.status,
        delivered_at: booking.delivered_at,
        created_at: booking.created_at,
        updated_at: booking.delivered_at || booking.created_at,
        timeline: [
          {
            status: booking.status,
            public_note: `On-demand ${booking.vehicle_class || 'MOTORBIKE'} courier booking registered (${booking.distance_km || 5} km · ${booking.pickup_mode === 'SCHEDULED' ? 'Scheduled' : 'Pickup Now'}).`,
            created_at: booking.created_at,
          },
        ],
      },
    });
    return;
  }

  res.status(404).json({ error: 'No shipment found matching that tracking number or reference.' });
});
