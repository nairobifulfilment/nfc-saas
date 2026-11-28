import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, CheckCircle2, ChevronRight } from 'lucide-react';
import { ResilientImage } from '../components/BrandMark';
import { SeoHead } from '../components/SeoHead';
import { RouteFaqItem } from '../seo/routeMeta';
import { captureLeadAttribution } from '../utils/leadAttribution';

export type CorporatePageKey =
  | 'enter-kenya'
  | 'ecommerce-fulfilment'
  | '3pl-fulfilment-kenya'
  | 'order-fulfilment-nairobi'
  | 'warehousing'
  | 'inventory-management'
  | 'courier-services'
  | 'same-day-courier-nairobi'
  | 'nationwide-delivery-kenya'
  | 'shopify-fulfilment-kenya'
  | 'woocommerce-fulfilment-kenya'
  | 'cod-settlements'
  | 'industries'
  | 'about'
  | 'contact';

interface CorporatePageProps {
  pageKey: CorporatePageKey;
}

const PAGE_DATA: Record<
  Exclude<CorporatePageKey, 'contact'>,
  {
    title: string;
    kicker: string;
    headline: string;
    lead: string;
    points: Array<{ heading: string; body: string }>;
    ctaLabel: string;
    ctaTo: string;
  }
> = {
  'enter-kenya': {
    title: 'Enter the Kenyan E-Commerce Market | NFC',
    kicker: 'Market Entry Logistics · Kenya',
    headline: 'Serve Kenyan Consumers Without Building Local Infrastructure.',
    lead: 'Kenya combines high mobile-money adoption with strong Cash on Delivery demand. Nairobi Fulfilment Center equips overseas sellers with local stock storage, call-centre order confirmation, and nationwide delivery from Nairobi.',
    points: [
      {
        heading: '01. Local Inventory Presence in Nairobi',
        body: 'Eliminate 10–21 day international parcel wait times for buyers by holding pre-cleared inventory inside NFC’s Nairobi facility for same-day or next-day local dispatch.',
      },
      {
        heading: '02. Call-Centre Confirmation Reduces RTO',
        body: 'Kenyan COD orders require telephone verification of delivery landmarks and availability prior to dispatch. Our confirmation desk verifies orders before stock leaves the warehouse.',
      },
      {
        heading: '03. Clear Regulatory Boundaries',
        body: 'Merchants retain ownership of stock and manage freight, customs clearance, duties, and product compliance with licensed brokers according to Kenyan law.',
      },
      {
        heading: '04. Segregated COD & Global Remittance',
        body: 'Every collected shilling is verified by Finance, reconciled against agreed fees in a dedicated merchant ledger, and remitted via approved banking or payout channels.',
      },
    ],
    ctaLabel: 'Start Selling in Kenya',
    ctaTo: '/international-ecommerce-fulfilment/',
  },
  'ecommerce-fulfilment': {
    title: 'E-Commerce Fulfilment Nairobi | NFC',
    kicker: 'End-to-End Fulfilment Operations',
    headline: 'From Storefront Order to Verified Kenyan Doorstep Delivery.',
    lead: 'Whether launching into Kenya or switching from an existing Kenyan 3PL, NFC connects order intake, call-centre confirmation, barcode picking, quality-controlled packing, dispatch manifests, and Proof of Delivery into one auditable workflow.',
    points: [
      {
        heading: '01. Idempotent Order Ingestion',
        body: 'Import orders from Shopify, WooCommerce, Google Sheets, CSV/Excel, or REST APIs with automatic duplicate detection and SKU ownership validation.',
      },
      {
        heading: '02. Dedicated Confirmation Desk',
        body: 'Every COD order passes through structured telephone confirmation, landmark verification, and delivery rescheduling before stock reservation.',
      },
      {
        heading: '03. Single, Batch & Wave Picking',
        body: 'Pickers follow exact Warehouse → Zone → Aisle → Rack → Shelf → Bin instructions with barcode verification and zero negative-stock risk.',
      },
      {
        heading: '04. Packing QC & Multi-Parcel Labels',
        body: 'Packers verify item counts, select right-sized packaging, record parcel weight, print shipping labels, and hand over to assigned drivers.',
      },
    ],
    ctaLabel: 'Switch or Get a Quote',
    ctaTo: '/switch-to-nfc/',
  },
  '3pl-fulfilment-kenya': {
    title: '3PL Fulfilment Kenya | Nairobi Fulfilment Center',
    kicker: 'Third-Party Logistics · Kenya',
    headline: 'Accountable 3PL Fulfilment Built for Kenyan & Global Commerce.',
    lead: 'Nairobi Fulfilment Center provides full-stack third-party logistics in Kenya: GRN-verified warehousing, six-level bin inventory, call-centre COD order verification, barcode pick-and-pack, nationwide delivery, and double-entry merchant payouts.',
    points: [
      {
        heading: '01. Dedicated Nairobi Central Hub',
        body: 'Consolidate safety stock inside one Industrial Area facility serving Nairobi same-day routes and intercity corridors to all 47 Kenyan counties without cross-warehouse duplication.',
      },
      {
        heading: '02. Confirmation-Gated COD Control',
        body: 'Our Nairobi call centre verifies addresses, delivery landmarks, and payment readiness before stock leaves pick bins, reducing unnecessary return-to-origin freight.',
      },
      {
        heading: '03. Segregated Financial Custody',
        body: 'Merchant COD proceeds post to isolated payable accounts with Finance reconciliation before payout via M-Pesa Business, Kenyan bank, or SWIFT wire.',
      },
      {
        heading: '04. Smooth 3PL Provider Migration',
        body: 'Already operating in Kenya? Transition from fragmented couriers or legacy 3PLs via a structured zero-downtime switching assessment.',
      },
    ],
    ctaLabel: 'Switch or Apply for 3PL',
    ctaTo: '/switch-to-nfc/',
  },
  'order-fulfilment-nairobi': {
    title: 'Order Fulfilment Nairobi | Confirmation, Pick & Pack | NFC',
    kicker: 'Nairobi Order Operations',
    headline: 'Precision Order Fulfilment in Nairobi From Checkout to POD.',
    lead: 'Every storefront or batch order flows into idempotent validation, telephone confirmation, barcode picking across Zone → Aisle → Rack → Shelf → Bin, QC packing, and verified OTP/signature handover.',
    points: [
      {
        heading: '01. Single, Batch & Wave Picking',
        body: 'Warehouse pickers work structured digital picklists tied strictly to reserved SKU locations with zero negative-stock risk.',
      },
      {
        heading: '02. Weight & Label Quality Control',
        body: 'Packers scan every item, verify unit quantity against order lines, weigh parcels, and print waybills prior to driver handover.',
      },
      {
        heading: '03. Local English & Swahili Confirmation',
        body: 'Nairobi agents clarify estate names, gate codes, and callback schedules so riders arrive prepared.',
      },
      {
        heading: '04. Isolated Reverse Logistics',
        body: 'Undelivered returns pass through physical quarantine inspection before re-entering sellable bin stock.',
      },
    ],
    ctaLabel: 'Explore NFC Platform Demo',
    ctaTo: '/technology',
  },
  warehousing: {
    title: 'Warehousing & 3PL Nairobi | NFC',
    kicker: 'Nairobi 3PL Infrastructure',
    headline: 'Structured Nairobi Warehousing for Local Switchers & Global Brands.',
    lead: 'Transfer existing Nairobi stock from a previous provider or send cleared commercial cargo into NFC, and track every pallet, carton, and individual unit from ASN/handover through official Goods Received Note (GRN) issuance.',
    points: [
      {
        heading: '01. Inbound Receiving & 3PL Stock Migration',
        body: 'Schedule overseas ASNs or local Kenyan warehouse transfers with clear SKU manifests before cargo arrives at our receiving bay.',
      },
      {
        heading: '02. Inspection, Discrepancy & GRN Control',
        body: 'Receiving officers inspect cartons, log damaged or short-shipped units, attach barcodes, and issue a verifiable GRN directly to your merchant portal.',
      },
      {
        heading: '03. Six-Level Storage Hierarchy',
        body: 'Every SKU maps cleanly to Warehouse → Zone → Aisle → Rack → Shelf → Bin with strict cross-merchant segregation.',
      },
      {
        heading: '04. Quarantine & Returns Bay',
        body: 'Dedicated quarantine zones keep returned or damaged goods completely isolated from sellable stock pending formal inspection approval.',
      },
    ],
    ctaLabel: 'Switch Stock or Register Inbound',
    ctaTo: '/international-ecommerce-fulfilment/?type=switch',
  },
  'inventory-management': {
    title: 'Inventory Management System Kenya | NFC',
    kicker: 'Real-Time Stock Control',
    headline: 'Every Stock Movement Recorded in an Immutable Ledger.',
    lead: 'Monitor available, reserved, picked, damaged, quarantined, returned, and in-transit inventory across your Kenyan SKUs in real time.',
    points: [
      {
        heading: '01. Strict Merchant Ownership Isolation',
        body: 'Each merchant maintains an isolated SKU catalogue. Cross-merchant stock allocation is blocked at both database and API levels.',
      },
      {
        heading: '02. Zero Negative-Stock Policy',
        body: 'Transactional reservations verify available stock before confirmation and reject oversold allocations automatically.',
      },
      {
        heading: '03. Authorized Adjustments Only',
        body: 'Cycle counts, write-offs, and stock adjustments require authorized warehouse/inventory controller privileges and a mandatory audit reason.',
      },
      {
        heading: '04. Batch, Variant & Low-Stock Alerts',
        body: 'Track variants, weights, batch numbers, expiry dates where applicable, and automated replenishment thresholds.',
      },
    ],
    ctaLabel: 'Access Merchant Portal',
    ctaTo: '/login',
  },
  'courier-services': {
    title: 'Courier Services Kenya | NFC',
    kicker: 'Independent Courier & Last-Mile Division',
    headline: 'Reliable Nairobi & Nationwide Parcel Delivery—With or Without Warehousing.',
    lead: 'Book same-day Nairobi courier runs, next-day metro deliveries, corporate B2B dispatches, or intercity parcels through our standalone courier booking desk.',
    points: [
      {
        heading: '01. Nairobi Same-Day & Next-Day',
        body: 'Serviceable Nairobi zones (CBD, Upper Hill, Westlands, Kilimani, Industrial Area) support same-day dispatch alongside next-day metro coverage.',
      },
      {
        heading: '02. Intercity Kenyan Corridors',
        body: 'Scheduled linehaul and delivery coverage across Mombasa, Kisumu, Nakuru, Eldoret, and major regional hubs.',
      },
      {
        heading: '03. Verified Proof of Delivery',
        body: 'Drivers capture recipient OTP confirmation, signature name, timestamp, and delivery notes inside the NFC Driver App.',
      },
      {
        heading: '04. Transparent COD Courier Option',
        body: 'Standalone courier bookings can include Cash on Delivery collection with structured driver handover and settlement.',
      },
    ],
    ctaLabel: 'Book a Courier Now',
    ctaTo: '/book-courier',
  },
  'same-day-courier-nairobi': {
    title: 'Same-Day Courier Nairobi | Motorbike & Van Dispatch | NFC',
    kicker: 'Urban Express · Nairobi County',
    headline: 'Same-Day Courier Delivery Across Nairobi From KSh 400.',
    lead: 'Dispatch urgent parcels, retail orders, and commercial cartons across Nairobi CBD, Upper Hill, Westlands, Kilimani, Lavington, Industrial Area, Embakasi, and Greater Metro with instant distance fares.',
    points: [
      {
        heading: '01. Transparent Distance Tariffs',
        body: 'Express Motorbikes start at KSh 400 for the first 5 km (+ KSh 45/km additional), and Delivery Vans start at KSh 2,500 for the first 20 km (+ KSh 65/km).',
      },
      {
        heading: '02. Immediate or Scheduled Pickup',
        body: 'Choose instant pickup queues or schedule exact dispatch windows online without calling multiple riders.',
      },
      {
        heading: '03. Optional Cash on Delivery Collection',
        body: 'Collect M-Pesa or cash from recipients at delivery with structured driver handover reconciliation.',
      },
      {
        heading: '04. Live Public Waybill Tracking',
        body: 'Share clean public tracking links hiding private sender financials while showing milestone updates.',
      },
    ],
    ctaLabel: 'Book Same-Day Nairobi Rider',
    ctaTo: '/book-courier?vehicle=MOTORBIKE',
  },
  'nationwide-delivery-kenya': {
    title: 'Nationwide Delivery Kenya | 47 Counties From Nairobi | NFC',
    kicker: 'All 47 Kenyan Counties · Intercity Freight & Parcels',
    headline: 'Nationwide Parcel & Truck Delivery Across All 47 Counties From Nairobi.',
    lead: 'Operating from our central Nairobi hub, NFC connects e-commerce brands and corporate shippers with Mombasa, Kisumu, Nakuru, Eldoret, Nyeri, Meru, Machakos, and upcountry retail hubs via multi-tier fleet corridors.',
    points: [
      {
        heading: '01. Nairobi Metro, Coast, Rift Valley & Western Corridors',
        body: 'Coordinated dispatch lanes cover Greater Nairobi same-day/next-day alongside Mombasa, Kilifi, Malindi, Nakuru, Eldoret, Kisumu, Kakamega, and Kisii.',
      },
      {
        heading: '02. Heavy Commercial Fleet up to 10 Tonnes',
        body: 'Book 3T Box Trucks (from KSh 5,500), 5T Commercial Trucks (from KSh 8,500), and 10T Heavy Freight Trucks (from KSh 12,000) for intercity B2B stock moves.',
      },
      {
        heading: '03. Upcountry COD Confirmation Gate',
        body: 'Before upcountry parcels depart Nairobi, call-centre agents verify recipient availability and collection towns to minimize failed linehaul costs.',
      },
      {
        heading: '04. Centralized Inventory Pooling',
        body: 'Hold inventory in one accurate Nairobi facility rather than splitting limited stock across disconnected regional rooms.',
      },
    ],
    ctaLabel: 'Calculate Upcountry Route Fare',
    ctaTo: '/book-courier',
  },
  'shopify-fulfilment-kenya': {
    title: 'Shopify Fulfilment Kenya | Nairobi Inventory & COD Sync | NFC',
    kicker: 'Shopify Storefront Integration · Kenya',
    headline: 'Automated Shopify Fulfilment in Kenya With Local COD Confirmation.',
    lead: 'Connect your Shopify store to NFC Nairobi so paid and Cash on Delivery checkout orders flow cleanly into call confirmation, barcode picking, nationwide shipping, and live inventory updates.',
    points: [
      {
        heading: '01. SKU Mapping & Zero Negative-Stock Guardrails',
        body: 'Link every Shopify SKU one-to-one with physical NFC bin stock so oversold variants never leave unfulfilled.',
      },
      {
        heading: '02. Duplicate-Safe Order Sync',
        body: 'Idempotent order checks prevent repeated Shopify webhooks from generating duplicate warehouse picks.',
      },
      {
        heading: '03. Built-In Nairobi Call Confirmation',
        body: 'Shopify COD orders pause at Confirmation Pending until NFC agents verify buyer delivery landmarks in Kenya.',
      },
      {
        heading: '04. CSV & REST API Companion Channels',
        body: 'Combine automated Shopify checkout syncing with WhatsApp/Instagram batch CSV imports inside one dashboard.',
      },
    ],
    ctaLabel: 'Explore NFC Integration Directory',
    ctaTo: '/integrations',
  },
  'woocommerce-fulfilment-kenya': {
    title: 'WooCommerce Fulfilment Kenya | WordPress 3PL Sync | NFC',
    kicker: 'WooCommerce Integration · Kenya',
    headline: 'Connect Your WooCommerce Store Directly to NFC Nairobi.',
    lead: 'Eliminate manual order copy-pasting between WordPress and WhatsApp rider groups. Sync WooCommerce orders into NFC’s confirmation desk, Nairobi warehouse bins, nationwide dispatch fleet, and KES settlement ledger.',
    points: [
      {
        heading: '01. Webhook Order Ingestion',
        body: 'Push verified WooCommerce checkout orders cleanly via scoped REST API keys and webhook retry logs.',
      },
      {
        heading: '02. Live COD vs. Prepaid Routing',
        body: 'Separate prepaid M-Pesa/card orders from Cash on Delivery orders needing pre-dispatch Kenyan phone confirmation.',
      },
      {
        heading: '03. Real-Time Inventory Visibility',
        body: 'Keep physical Nairobi warehouse bin stock synchronized across WooCommerce, physical pickups, and wholesale moves.',
      },
      {
        heading: '04. Isolated Tenant Security',
        body: 'Store tokens stay encrypted server-side and merchant data remains strictly isolated from peer WooCommerce brands.',
      },
    ],
    ctaLabel: 'Connect WooCommerce via Onboarding',
    ctaTo: '/switch-to-nfc/',
  },
  'cod-settlements': {
    title: 'COD & Merchant Settlements Kenya | NFC',
    kicker: 'Cash on Delivery, M-Pesa & Global Remittance',
    headline: 'Collect Every Shilling Locally. Settle in Kenya or Internationally.',
    lead: 'Whether settling into Kenyan M-Pesa/bank accounts or remitting abroad, NFC segregates merchant sales proceeds from operating fees in an auditable double-entry ledger.',
    points: [
      {
        heading: '01. Driver Collection & End-of-Day Handover',
        body: 'Drivers record M-Pesa references or cash collected on delivery and cannot edit expected COD fees or delete records.',
      },
      {
        heading: '02. Finance Verification Before Ledger Credit',
        body: 'Collections only credit your withdrawable merchant payable balance once NFC Finance verifies cash handover or M-Pesa confirmation.',
      },
      {
        heading: '03. Multi-Channel Payout Framework',
        body: 'Supports International Bank Wire (SWIFT/IBAN), Kenyan Bank Transfer, and M-Pesa, with Eversend, Alipay, Western Union, and Binance Pay strictly gated by provider approval and legal compliance.',
      },
      {
        heading: '04. Evidence-Backed Remittances',
        body: 'Every settlement records original KES gross proceeds, itemized fee deductions, applied FX rate, transfer fee, and verifiable provider transfer reference.',
      },
    ],
    ctaLabel: 'Apply for Merchant Onboarding',
    ctaTo: '/international-ecommerce-fulfilment/',
  },
  industries: {
    title: 'Industries Served | Nairobi Fulfilment Center',
    kicker: 'Compliant Product Verticals',
    headline: 'Tailored Nairobi Fulfilment Across Ten Core E-Commerce Verticals.',
    lead: 'NFC accommodates lawful retail and B2B merchandise categories that comply with Kenyan import, KEBS, and warehouse safety regulations.',
    points: [
      {
        heading: '01. Fashion, Apparel & Accessories',
        body: 'SKU variant storage by size and colour, garment-safe packaging, and structured return inspection grading.',
      },
      {
        heading: '02. Beauty, Cosmetics & Personal Care',
        body: 'Batch and expiry tracking, protective cushioning, and quarantine isolation for damaged or opened returns.',
      },
      {
        heading: '03. Consumer Electronics & Mobile Tech',
        body: 'High-value secured Zone C racking, serial/barcode verification, and OTP-verified recipient handover.',
      },
      {
        heading: '04. Health, Wellness, Home, Books & FMCG',
        body: 'Dedicated shelving for packaged wellness products, home goods, stationery, wholesale cartons, and retail replenishment.',
      },
    ],
    ctaLabel: 'Submit Product Catalogue',
    ctaTo: '/international-ecommerce-fulfilment/',
  },
  about: {
    title: 'About Nairobi Fulfilment Center (NFC)',
    kicker: 'Corporate Identity · Nairobi, Kenya',
    headline: 'Dedicated Local E-Commerce Infrastructure in Nairobi.',
    lead: 'Nairobi Fulfilment Center (NFC) operates under the mandate STORE • FULFIL • DELIVER—connecting global e-commerce brands and Kenyan merchants switching providers to buyers across all 47 counties through disciplined warehouse, courier, and financial operations.',
    points: [
      {
        heading: '01. Nairobi Operational Origin',
        body: 'All warehousing, confirmation calls, picking, packing, dispatch, and returns inspections are executed by NFC operations in Nairobi, Kenya.',
      },
      {
        heading: '02. Financial Integrity & Segregation',
        body: 'Merchant COD proceeds are accounted for separately from NFC service revenue in an immutable, double-entry ledger.',
      },
      {
        heading: '03. Role-Based Governance',
        body: 'Twenty-one granular operational, warehouse, call-centre, driver, finance, merchant, and audit roles enforce least-privilege control.',
      },
      {
        heading: '04. Kenyan Data Protection Alignment',
        body: 'Tenant isolation ensures merchants never view peer data, and public shipment tracking hides sensitive merchant and financial details.',
      },
    ],
    ctaLabel: 'Contact NFC Leadership',
    ctaTo: '/contact',
  },
};

const PAGE_EXTRA: Record<
  Exclude<CorporatePageKey, 'contact'>,
  {
    breadcrumb: string;
    benchmarks: Array<{ label: string; value: string }>;
    faqs: RouteFaqItem[];
  }
> = {
  'enter-kenya': {
    breadcrumb: 'Enter Kenya Guide',
    benchmarks: [
      { label: 'Confirmation Gate', value: 'Nairobi Call Centre Pre-Dispatch Verification' },
      { label: 'Settlement Channels', value: 'KES M-Pesa, Local Bank & SWIFT Wire' },
      { label: 'Stock Ownership', value: 'Merchant-Owned With GRN Audit Trail' },
    ],
    faqs: [
      {
        q: 'Can overseas brands test demand in Kenya without opening a local warehouse?',
        a: 'Yes. Ship cleared commercial stock directly to NFC Nairobi, where we receive cartons via ASN/GRN, confirm Kenyan COD shoppers by phone, and remit verified proceeds internationally.',
      },
      {
        q: 'What if we already have stock in Nairobi with another provider?',
        a: 'Use our Switch-to-NFC flow to relocate existing Kenyan inventory directly into NFC bins without halting storefront orders.',
      },
    ],
  },
  'ecommerce-fulfilment': {
    breadcrumb: 'E-Commerce Fulfilment',
    benchmarks: [
      { label: 'Picking Architecture', value: 'Warehouse → Zone → Aisle → Rack → Shelf → Bin' },
      { label: 'Order Integrity', value: 'Idempotent API & Store Ingestion' },
      { label: 'Dispatch Control', value: 'Barcode QC + OTP / Signature POD' },
    ],
    faqs: [
      {
        q: 'How does NFC reduce Cash on Delivery (COD) failed deliveries in Kenya?',
        a: 'Every COD order passes through our Nairobi call centre to verify the recipient landmark, availability window, and payment readiness prior to picking and dispatch.',
      },
      {
        q: 'Does NFC support same-day fulfilment in Nairobi?',
        a: 'Yes. Confirmed orders queued before dispatch cutoffs are picked, packed with QC, and dispatched via NFC motorbikes or vans across serviceable Nairobi zones.',
      },
    ],
  },
  '3pl-fulfilment-kenya': {
    breadcrumb: '3PL Fulfilment Kenya',
    benchmarks: [
      { label: 'Central Hub', value: 'Nairobi Serving All 47 Kenyan Counties' },
      { label: 'Inventory Security', value: 'Isolated Tenant Ledgers + Blind GRNs' },
      { label: 'Payout Governance', value: 'Double-Entry COD Reconciliation' },
    ],
    faqs: [
      {
        q: 'Can both Kenyan stores and overseas brands use NFC 3PL?',
        a: 'Yes. Kenyan stores switch seamlessly via our Switch-to-NFC assessment, while international brands ship cleared inventory into Nairobi for remote fulfilment.',
      },
    ],
  },
  'order-fulfilment-nairobi': {
    breadcrumb: 'Order Fulfilment Nairobi',
    benchmarks: [
      { label: 'Confirmation Desk', value: 'English & Swahili Landmark Verification' },
      { label: 'Pick Accuracy', value: 'Barcode-Verified Bin Allocation' },
      { label: 'Dispatch SLA', value: 'Same-Day Nairobi & Next-Day Intercity' },
    ],
    faqs: [
      {
        q: 'How quickly are confirmed Nairobi orders picked and packed?',
        a: 'Confirmed orders release immediately into picking queues with barcode verification, parcel weighing, and waybill labelling before rider handover.',
      },
    ],
  },
  warehousing: {
    breadcrumb: 'Warehousing & 3PL',
    benchmarks: [
      { label: 'Storage Hierarchy', value: '6-Level Bin-Level Location Tracking' },
      { label: 'Returns Safety', value: 'Dedicated Quarantine & Inspection Bay' },
      { label: 'Inbound Control', value: 'ASN Pre-Booking & Discrepancy-Checked GRNs' },
    ],
    faqs: [
      {
        q: 'Can Kenyan merchants transfer stock directly from a previous 3PL warehouse?',
        a: 'Yes. NFC coordinates parallel stock handovers from existing Nairobi 3PLs or self-managed stores, counting and barcoding units into assigned bins on arrival.',
      },
      {
        q: 'How are damaged returns separated from sellable stock?',
        a: 'Returned items enter a separate quarantine bay and cannot return to sellable inventory until an inspector grades and approves them.',
      },
    ],
  },
  'inventory-management': {
    breadcrumb: 'Inventory Management',
    benchmarks: [
      { label: 'Stock Policy', value: 'Zero Negative-Stock Transactional Locks' },
      { label: 'Tenant Security', value: 'Strict Single-Merchant SKU Isolation' },
      { label: 'Movement Ledger', value: 'Immutable Audit Trail Per Unit' },
    ],
    faqs: [
      {
        q: 'Can another merchant ever view or reserve my inventory?',
        a: 'No. Database and API isolation guarantees zero cross-merchant visibility or stock allocation.',
      },
      {
        q: 'How do stock adjustments and cycle counts work?',
        a: 'Only authorized inventory controllers can post cycle-count adjustments, each requiring a documented audit reason.',
      },
    ],
  },
  'courier-services': {
    breadcrumb: 'Courier Services',
    benchmarks: [
      { label: 'Fleet Classes', value: 'Motorbike · Van · 3T · 5T · 10T Trucks' },
      { label: 'Entry Rate', value: 'From KSh 400 (First 5 km) + KSh 45/km' },
      { label: 'POD Proof', value: 'Recipient OTP & Digital Signature' },
    ],
    faqs: [
      {
        q: 'What are NFC courier rates in Nairobi and upcountry Kenya?',
        a: 'Motorbikes start at KSh 400 (first 5 km + KSh 45/km), Delivery Vans at KSh 2,500 (first 20 km + KSh 65/km), 3T Trucks at KSh 5,500 (+ KSh 80/km), 5T Trucks at KSh 8,500 (+ KSh 95/km), and 10T Trucks at KSh 12,000 (+ KSh 105/km).',
      },
      {
        q: 'Can businesses book standalone courier trips without warehousing?',
        a: 'Yes. Any Kenyan business or shipper can calculate instant route fares and request pickup immediately or scheduled via the NFC Book Courier portal.',
      },
    ],
  },
  'same-day-courier-nairobi': {
    breadcrumb: 'Same-Day Courier Nairobi',
    benchmarks: [
      { label: 'Motorbike Entry', value: 'KSh 400 Base (5 km) + KSh 45/km' },
      { label: 'Commercial Van', value: 'KSh 2,500 Base (20 km) + KSh 65/km' },
      { label: 'Pickup Modes', value: 'Immediate Queue or Scheduled Window' },
    ],
    faqs: [
      {
        q: 'Which Nairobi areas qualify for same-day courier dispatch?',
        a: 'CBD, Upper Hill, Westlands, Kilimani, Lavington, Industrial Area, Embakasi, JKIA, and Greater Nairobi metro routes including Thika, Ruiru, Kiambu, Syokimau, and Ngong.',
      },
    ],
  },
  'nationwide-delivery-kenya': {
    breadcrumb: 'Nationwide Delivery Kenya',
    benchmarks: [
      { label: 'National Coverage', value: 'All 47 Counties Dispatched From Nairobi' },
      { label: 'Heavy Freight', value: '3T (5,500) · 5T (8,500) · 10T (12,000)' },
      { label: 'Optional COD', value: 'Available With Verified Handover' },
    ],
    faqs: [
      {
        q: 'Does NFC deliver parcels and B2B freight outside Nairobi?',
        a: 'Yes. NFC operates regular intercity corridors from Nairobi to Mombasa, Coast, Nakuru, Eldoret, Kisumu, Western Kenya, Central, and Eastern counties.',
      },
    ],
  },
  'shopify-fulfilment-kenya': {
    breadcrumb: 'Shopify Fulfilment Kenya',
    benchmarks: [
      { label: 'Sync Status', value: 'Available for Configuration' },
      { label: 'Duplicate Guard', value: 'Idempotent Order Keys' },
      { label: 'COD Gate', value: 'Nairobi Phone Confirmation Before Pick' },
    ],
    faqs: [
      {
        q: 'How does NFC integrate with Shopify stores serving Kenya?',
        a: 'Shopify credentials connect inside your NFC Merchant Portal to route checkout orders into call confirmation, Nairobi pick-and-pack, and tracking updates.',
      },
    ],
  },
  'woocommerce-fulfilment-kenya': {
    breadcrumb: 'WooCommerce Fulfilment Kenya',
    benchmarks: [
      { label: 'Integration Path', value: 'WooCommerce REST Keys & Webhooks' },
      { label: 'Inventory Sync', value: 'Real-Time SKU Bin Balances' },
      { label: 'Settlement', value: 'KES M-Pesa, Local Bank & International Wire' },
    ],
    faqs: [
      {
        q: 'Can WooCommerce stores switch to NFC without halting live WordPress orders?',
        a: 'Yes. Run SKU mapping and webhook verification inside NFC during a parallel switching window before directing live checkouts to our Nairobi hub.',
      },
    ],
  },
  'cod-settlements': {
    breadcrumb: 'COD & Settlements',
    benchmarks: [
      { label: 'Accounting Model', value: 'Append-Only Double-Entry Payable Ledger' },
      { label: 'Handover Gate', value: 'Driver Collection → Finance Verification' },
      { label: 'Payout Channels', value: 'M-Pesa · Kenyan Bank · SWIFT Wire' },
    ],
    faqs: [
      {
        q: 'Are merchant COD funds separated from NFC operating revenue?',
        a: 'Yes. NFC maintains segregated merchant payable ledgers and only credits withdrawable balances after Finance verifies rider cash or M-Pesa handovers.',
      },
      {
        q: 'Can Kenyan merchants receive payouts directly to M-Pesa Business or local bank?',
        a: 'Yes. Domestic Kenyan merchants receive verified KES payouts to M-Pesa Business or local Kenyan bank accounts, while international merchants receive approved cross-border remittances.',
      },
    ],
  },
  industries: {
    breadcrumb: 'Industries',
    benchmarks: [
      { label: 'High-Value Security', value: 'Serial & Barcode Zone C Controls' },
      { label: 'Cosmetics & FMCG', value: 'Batch & Expiry Date Tracking' },
      { label: 'Apparel Handling', value: 'Size/Colour Variants & Return Grading' },
    ],
    faqs: [
      {
        q: 'What merchandise categories does NFC fulfil in Nairobi?',
        a: 'Fashion, beauty and cosmetics, consumer electronics, mobile accessories, wellness, home goods, packaged FMCG, books, and B2B retail replenishment.',
      },
    ],
  },
  about: {
    breadcrumb: 'About NFC',
    benchmarks: [
      { label: 'Operational Hub', value: 'Enterprise Road, Industrial Area, Nairobi' },
      { label: 'Access Control', value: 'Role-Based Governance & Audit Logs' },
      { label: 'Compliance', value: 'Kenyan Data Protection & AML Aligned' },
    ],
    faqs: [
      {
        q: 'Where does Nairobi Fulfilment Center physically operate?',
        a: 'NFC’s warehousing, confirmation call centre, finance reconciliation, and courier dispatch operations are headquartered on Enterprise Road, Industrial Area, Nairobi, serving local Kenyan merchants and international brands across all 47 counties.',
      },
    ],
  },
};

export const CorporatePage: React.FC<CorporatePageProps> = ({ pageKey }) => {
  const [contactForm, setContactForm] = useState({
    country: '',
    business_name: '',
    contact_person: '',
    email: '',
    phone: '',
    product_categories: '',
    estimated_monthly_orders: '100',
    additional_info: '',
  });
  const [submitting, setSubmitting] = useState(false);
  const [leadRef, setLeadRef] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pageKey]);

  if (pageKey === 'contact') {
    const submitQuote = async (e: React.FormEvent) => {
      e.preventDefault();
      setSubmitting(true);
      setError(null);
      try {
        const attr = captureLeadAttribution('CONTACT_QUOTE_PAGE');
        const res = await fetch('/api/public/merchant-application', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            ...contactForm,
            estimated_monthly_orders: Number(contactForm.estimated_monthly_orders || 0),
            lead_type: 'GENERAL_QUOTE',
            source: attr.source,
            landing_page: attr.landing_page,
            campaign: attr.campaign,
          }),
        });
        const json = await res.json();
        if (!res.ok) throw new Error(json.error || 'Failed to send enquiry');
        setLeadRef(json.lead_ref);
      } catch (err: any) {
        setError(err.message);
      } finally {
        setSubmitting(false);
      }
    };

    return (
      <div className="bg-white py-16">
        <SeoHead routeKey="contact" />
        <div className="max-w-5xl mx-auto px-4 sm:px-6 grid grid-cols-1 lg:grid-cols-12 gap-12">
          <div className="lg:col-span-5 space-y-5">
            <p className="text-xs font-semibold uppercase tracking-wider text-[#A85F00]">Contact &amp; Fulfilment Quotation</p>
            <h1 className="font-display font-bold text-3xl sm:text-4xl tracking-tight">
              Request a Fulfilment, Migration, or Courier Proposal.
            </h1>
            <p className="text-sm text-neutral-600 leading-relaxed">
              Every commercial enquiry creates a tracked CRM record for our Nairobi onboarding team. Share whether you
              are switching from an existing Kenyan provider or entering Kenya from abroad, along with monthly order
              volume and storage needs.
            </p>
            <div className="border-t border-neutral-200 pt-5 space-y-2 text-sm text-neutral-700">
              <p><span className="font-semibold text-[#101010]">Operational Hub:</span> Nairobi, Kenya</p>
              <p><span className="font-semibold text-[#101010]">Official Domain:</span> https://nfc.co.ke</p>
              <p><span className="font-semibold text-[#101010]">Services:</span> 3PL Warehousing · Fulfilment · Courier · COD</p>
            </div>
            <div className="rounded-lg overflow-hidden border border-neutral-200 shadow-sm aspect-[16/10]">
              <ResilientImage
                src="/assets/aistudio/WhatsApp_Image_2026-11-28_at_10.22.04_PM_87764a5f.jpeg"
                alt="Nairobi Fulfilment Center customer confirmation and merchant onboarding desk"
                className="w-full h-full object-cover object-top"
                fallbackTitle="Nairobi Merchant Onboarding Desk"
              />
            </div>
          </div>

          <div className="lg:col-span-7">
            {leadRef ? (
              <div className="p-8 bg-[#F5F5F5] border border-neutral-200 rounded-lg space-y-3">
                <div className="flex items-center gap-2 text-[#16A34A]">
                  <CheckCircle2 className="w-5 h-5" />
                  <h2 className="font-display font-bold text-lg text-[#101010]">Quote Enquiry Registered</h2>
                </div>
                <p className="text-sm text-neutral-700">
                  Reference <span className="font-mono font-semibold text-[#101010]">{leadRef}</span> has been logged in
                  our CRM. An account manager will respond with tailored Kenyan fulfilment pricing.
                </p>
              </div>
            ) : (
              <form onSubmit={submitQuote} className="space-y-4 border border-neutral-200 rounded-lg p-6 bg-white">
                {error && <div className="p-3 text-sm text-[#C9232C] bg-red-50 border border-red-200 rounded">{error}</div>}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-neutral-700 mb-1">Country *</label>
                    <input
                      required
                      value={contactForm.country}
                      onChange={(e) => setContactForm({ ...contactForm, country: e.target.value })}
                      className="w-full px-3 py-2 text-sm border border-neutral-300 rounded-md"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-neutral-700 mb-1">Business Name *</label>
                    <input
                      required
                      value={contactForm.business_name}
                      onChange={(e) => setContactForm({ ...contactForm, business_name: e.target.value })}
                      className="w-full px-3 py-2 text-sm border border-neutral-300 rounded-md"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-neutral-700 mb-1">Contact Name *</label>
                    <input
                      required
                      value={contactForm.contact_person}
                      onChange={(e) => setContactForm({ ...contactForm, contact_person: e.target.value })}
                      className="w-full px-3 py-2 text-sm border border-neutral-300 rounded-md"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-neutral-700 mb-1">Email *</label>
                    <input
                      required
                      type="email"
                      value={contactForm.email}
                      onChange={(e) => setContactForm({ ...contactForm, email: e.target.value })}
                      className="w-full px-3 py-2 text-sm border border-neutral-300 rounded-md"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-neutral-700 mb-1">Phone (with Country Code) *</label>
                    <input
                      required
                      value={contactForm.phone}
                      onChange={(e) => setContactForm({ ...contactForm, phone: e.target.value })}
                      className="w-full px-3 py-2 text-sm border border-neutral-300 rounded-md"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-neutral-700 mb-1">Est. Monthly Orders</label>
                    <input
                      type="number"
                      min={0}
                      value={contactForm.estimated_monthly_orders}
                      onChange={(e) => setContactForm({ ...contactForm, estimated_monthly_orders: e.target.value })}
                      className="w-full px-3 py-2 text-sm border border-neutral-300 rounded-md font-mono tabular-nums"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-neutral-700 mb-1">Product Categories *</label>
                  <input
                    required
                    value={contactForm.product_categories}
                    onChange={(e) => setContactForm({ ...contactForm, product_categories: e.target.value })}
                    className="w-full px-3 py-2 text-sm border border-neutral-300 rounded-md"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-neutral-700 mb-1">Message / Requirements</label>
                  <textarea
                    rows={3}
                    value={contactForm.additional_info}
                    onChange={(e) => setContactForm({ ...contactForm, additional_info: e.target.value })}
                    className="w-full px-3 py-2 text-sm border border-neutral-300 rounded-md"
                  />
                </div>
                <button
                  type="submit"
                  disabled={submitting}
                  className="px-5 py-2.5 text-sm font-semibold bg-[#101010] text-white rounded-md hover:bg-[#D58002] transition-colors"
                >
                  {submitting ? 'Sending...' : 'Request Fulfilment Quote'}
                </button>
              </form>
            )}
          </div>
        </div>
      </div>
    );
  }

  const content = PAGE_DATA[pageKey];
  const extra = PAGE_EXTRA[pageKey];
  const heroMediaMap: Record<string, { src: string; alt: string; title: string }> = {
    'ecommerce-fulfilment': {
      src: '/assets/aistudio/Hero_828462ca.png',
      alt: 'Nairobi Fulfilment Center warehouse barcode scanning and order preparation',
      title: 'Nairobi Fulfilment Operations',
    },
    '3pl-fulfilment-kenya': {
      src: '/assets/aistudio/Hero_828462ca.png',
      alt: 'Nairobi Fulfilment Center 3PL warehousing and parcel dispatch bay',
      title: 'Kenya 3PL Fulfilment Hub',
    },
    'order-fulfilment-nairobi': {
      src: '/assets/aistudio/Hero_828462ca.png',
      alt: 'NFC Nairobi pick and pack team scanning outbound parcels',
      title: 'Nairobi Order Fulfilment',
    },
    warehousing: {
      src: '/assets/aistudio/Hero_828462ca.png',
      alt: 'Nairobi Fulfilment Center storage racking and parcel preparation bay',
      title: 'Nairobi 3PL Warehousing',
    },
    'courier-services': {
      src: '/assets/aistudio/Hero_828462ca.png',
      alt: 'Nairobi Fulfilment Center parcel scanning and last-mile courier dispatch',
      title: 'NFC Kenya Courier Dispatch',
    },
    'same-day-courier-nairobi': {
      src: '/assets/aistudio/Hero_828462ca.png',
      alt: 'Express same-day Nairobi courier parcel dispatch preparation',
      title: 'Same-Day Nairobi Courier',
    },
    'nationwide-delivery-kenya': {
      src: '/assets/aistudio/Hero_828462ca.png',
      alt: 'Nationwide Kenya parcel and commercial freight preparation in Nairobi',
      title: '47-County Nationwide Kenya Delivery',
    },
    'inventory-management': {
      src: '/assets/aistudio/WhatsApp_Image_2026-11-28_at_10.22.03_PM_b4f90400.jpeg',
      alt: 'NFC supervisor tracking live warehouse inventory and fulfilment orders on dashboard',
      title: 'Real-Time Inventory Control',
    },
    'shopify-fulfilment-kenya': {
      src: '/assets/aistudio/WhatsApp_Image_2026-11-28_at_10.22.03_PM_b4f90400.jpeg',
      alt: 'NFC Operations Dashboard syncing Shopify e-commerce orders in Nairobi',
      title: 'Shopify Fulfilment Kenya',
    },
    'woocommerce-fulfilment-kenya': {
      src: '/assets/aistudio/WhatsApp_Image_2026-11-28_at_10.22.03_PM_b4f90400.jpeg',
      alt: 'NFC Operations Dashboard managing WooCommerce checkout orders in Nairobi',
      title: 'WooCommerce Fulfilment Kenya',
    },
    industries: {
      src: '/assets/aistudio/WhatsApp_Image_2026-11-28_at_10.22.03_PM_b4f90400.jpeg',
      alt: 'Multi-category e-commerce order processing inside Nairobi Fulfilment Center',
      title: 'Multi-Vertical Operations',
    },
    'enter-kenya': {
      src: '/assets/aistudio/WhatsApp_Image_2026-11-28_at_10.22.04_PM_87764a5f.jpeg',
      alt: 'Nairobi Fulfilment Center customer confirmation team verifying Kenyan orders',
      title: 'Kenyan Customer Confirmation Desk',
    },
    'cod-settlements': {
      src: '/assets/aistudio/WhatsApp_Image_2026-11-28_at_10.22.04_PM_87764a5f.jpeg',
      alt: 'Nairobi order confirmation and COD verification team at work',
      title: 'COD Verification & Support',
    },
    about: {
      src: '/assets/aistudio/WhatsApp_Image_2026-11-28_at_10.22.04_PM_87764a5f.jpeg',
      alt: 'Nairobi Fulfilment Center customer service and operations specialists',
      title: 'Our Nairobi Operations Team',
    },
  };
  const heroMedia = heroMediaMap[pageKey];

  return (
    <div>
      <SeoHead routeKey={pageKey} customFaqs={extra.faqs} />
      <section className="bg-[#181818] text-white py-16 border-b border-neutral-800">
        <div
          className={`max-w-7xl mx-auto px-4 sm:px-6 ${
            heroMedia ? 'grid grid-cols-1 lg:grid-cols-12 gap-10 items-center' : 'max-w-5xl'
          }`}
        >
          <div className={heroMedia ? 'lg:col-span-7 space-y-5' : 'space-y-5'}>
            <nav aria-label="Breadcrumb" className="flex items-center gap-1.5 text-xs text-neutral-400">
              <Link to="/" className="hover:text-[#FCC002] transition-colors">
                Home
              </Link>
              <ChevronRight className="w-3.5 h-3.5" />
              <span className="text-[#FCC002] font-medium">{extra.breadcrumb}</span>
            </nav>
            <p className="text-xs font-mono uppercase tracking-wider text-[#FCC002]">{content.kicker}</p>
            <h1 className="font-display font-bold text-3xl sm:text-5xl tracking-tight text-balance">
              {content.headline}
            </h1>
            <p className="text-base text-neutral-200 leading-relaxed max-w-3xl">{content.lead}</p>
            <div className="pt-2 flex flex-wrap items-center gap-3">
              <Link
                to={content.ctaTo}
                className="inline-flex items-center gap-2 px-5 py-3 text-sm font-semibold bg-[#D58002] text-white rounded-md hover:bg-[#FCC002] hover:text-[#101010] transition-colors"
              >
                {content.ctaLabel}
                <ArrowRight className="w-4 h-4" />
              </Link>
              <Link
                to="/book-courier"
                className="inline-flex items-center gap-2 px-5 py-3 text-sm font-semibold border border-neutral-600 text-white rounded-md hover:border-[#FCC002] hover:text-[#FCC002] transition-colors"
              >
                Book On-Demand Courier
              </Link>
            </div>
          </div>

          {heroMedia && (
            <div className="lg:col-span-5 aspect-[16/10] rounded-lg overflow-hidden border border-neutral-700 shadow-lg">
              <ResilientImage
                src={heroMedia.src}
                alt={heroMedia.alt}
                className="w-full h-full object-cover object-top"
                fallbackTitle={heroMedia.title}
              />
            </div>
          )}
        </div>
      </section>

      {/* Architectural Standards Bar */}
      <section className="bg-[#F5F5F5] border-b border-neutral-200 py-6">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 grid grid-cols-1 md:grid-cols-3 gap-4">
          {extra.benchmarks.map((bm) => (
            <div key={bm.label} className="bg-white border border-neutral-200 rounded-md px-4 py-3">
              <p className="text-[11px] font-mono uppercase tracking-wider text-[#A85F00]">{bm.label}</p>
              <p className="text-sm font-semibold text-[#101010] mt-0.5">{bm.value}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="py-16 bg-white border-b border-neutral-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 grid grid-cols-1 md:grid-cols-2 gap-6">
          {content.points.map((pt) => (
            <article key={pt.heading} className="p-6 border border-neutral-200 rounded-lg space-y-2">
              <h2 className="font-display font-bold text-lg text-[#101010]">{pt.heading}</h2>
              <p className="text-sm text-neutral-600 leading-relaxed">{pt.body}</p>
            </article>
          ))}
        </div>
      </section>

      {/* Page-Specific FAQ & Related Infrastructure Links */}
      <section className="py-14 bg-[#F5F5F5]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 grid grid-cols-1 lg:grid-cols-12 gap-10">
          <div className="lg:col-span-7 space-y-4">
            <h2 className="font-display font-bold text-2xl text-[#101010]">Key Questions Answered</h2>
            <div className="space-y-3">
              {extra.faqs.map((faq) => (
                <div key={faq.q} className="bg-white border border-neutral-200 rounded-lg p-5 space-y-1.5">
                  <h3 className="font-display font-semibold text-base text-[#101010]">{faq.q}</h3>
                  <p className="text-sm text-neutral-600 leading-relaxed">{faq.a}</p>
                </div>
              ))}
            </div>
          </div>

          <div className="lg:col-span-5 bg-white border border-neutral-200 rounded-lg p-6 space-y-4 h-fit">
            <p className="text-xs font-mono font-semibold uppercase tracking-wider text-[#A85F00]">
              Connected NFC Solutions
            </p>
            <h2 className="font-display font-bold text-lg text-[#101010]">Explore More Nairobi 3PL &amp; Courier Tools</h2>
            <ul className="space-y-2.5 text-sm">
              <li>
                <Link to="/international-ecommerce-fulfilment/?type=switch" className="font-semibold text-[#A85F00] hover:text-[#101010] inline-flex items-center gap-1.5">
                  <span>Switch Existing Kenya Provider to NFC</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </li>
              <li>
                <Link to="/book-courier" className="text-neutral-800 hover:text-[#A85F00] inline-flex items-center gap-1.5">
                  <span>Instant GPS Courier Quote (Motorbike to 10T Truck)</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </li>
              <li>
                <Link to="/cod-settlements" className="text-neutral-800 hover:text-[#A85F00] inline-flex items-center gap-1.5">
                  <span>COD Reconciliation, M-Pesa &amp; Settlements</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </li>
              <li>
                <Link to="/warehousing" className="text-neutral-800 hover:text-[#A85F00] inline-flex items-center gap-1.5">
                  <span>Six-Level Nairobi 3PL Warehousing</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </li>
              <li>
                <Link to="/track" className="text-neutral-800 hover:text-[#A85F00] inline-flex items-center gap-1.5">
                  <span>Track an NFC Parcel or Order</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </li>
            </ul>
          </div>
        </div>
      </section>
    </div>
  );
};
