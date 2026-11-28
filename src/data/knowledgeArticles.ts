export interface KnowledgeArticle {
  slug: string;
  title: string;
  category:
    | 'Market Entry'
    | '3PL Switching'
    | 'Warehousing & WMS'
    | 'COD & Finance'
    | 'Storefront Tech'
    | 'Courier & Last-Mile';
  readMinutes: number;
  publishedAt: string;
  updatedAt: string;
  summary: string;
  heroEyebrow: string;
  relatedServicePath: string;
  relatedServiceLabel: string;
  sections: Array<{
    heading: string;
    paragraphs: string[];
    bullets?: string[];
  }>;
  checklist: string[];
  faqs: Array<{ q: string; a: string }>;
}

export const KNOWLEDGE_ARTICLES: KnowledgeArticle[] = [
  {
    slug: 'how-ecommerce-fulfilment-works-in-kenya',
    title: 'How E-Commerce Fulfilment Works in Kenya: End-to-End Blueprint',
    category: 'Market Entry',
    readMinutes: 8,
    publishedAt: '2026-10-15',
    updatedAt: '2026-11-28',
    summary:
      'A complete operational guide explaining how Nairobi warehousing, confirmation call centres, barcode pick-and-pack, M-Pesa/cash COD delivery, and merchant settlements operate in Kenya.',
    heroEyebrow: 'Kenya 3PL Architecture',
    relatedServicePath: '/ecommerce-fulfilment',
    relatedServiceLabel: 'Explore NFC E-Commerce Fulfilment',
    sections: [
      {
        heading: '1. Why Fulfilment in Kenya Differs From Prepaid Western Markets',
        paragraphs: [
          'In Nairobi and across Kenya’s 47 counties, a high proportion of online shoppers inspect products at the doorstep and pay via Cash on Delivery (COD) or Safaricom M-Pesa upon arrival. Shipping directly from overseas depots leaves buyers waiting weeks and causes high abandonment rates.',
          'Operating from a central Nairobi fulfilment facility removes cross-border transit delays at checkout while inserting essential local checkpoints—especially pre-dispatch telephone confirmation and verified rider cash/M-Pesa reconciliation.',
        ],
      },
      {
        heading: '2. Inbound Stock Receiving and Bin Allocation in Nairobi',
        paragraphs: [
          'Before merchandise enters storage, either through an international air/sea freight shipment or a local Nairobi supplier drop-off, the merchant logs an Advance Shipment Notice (ASN). Warehouse receiving teams verify carton integrity, inspect counts, apply SKU barcodes, and generate an official Goods Received Note (GRN).',
          'Approved stock moves into a structured six-level address hierarchy (Warehouse → Zone → Aisle → Rack → Shelf → Bin) so inventory balances appear accurately inside the merchant portal immediately.',
        ],
        bullets: [
          'ASN pre-alert captures carton count, weights, and expiry/batch data before arrival',
          'GRN highlights any discrepancies or transit damage prior to sellable allocation',
          'Tenant isolation ensures one merchant’s SKUs can never be reserved by another store',
        ],
      },
      {
        heading: '3. Order Confirmation, Picking, Packing, and Last-Mile POD',
        paragraphs: [
          'Orders flow from Shopify, WooCommerce, REST APIs, or batch spreadsheets into the Order Management System (OMS) with idempotent duplicate blocking. Before any stock leaves a shelf, NFC’s Nairobi Call Centre confirms the buyer’s street landmarks, availability window, and COD readiness.',
          'Confirmed orders enter barcode-verified picking and packing, receive route assignment (Nairobi same-day motorbike, Greater Metro van, or intercity Kenya trunking), and require OTP or digital signature Proof of Delivery (POD) on completion.',
        ],
      },
    ],
    checklist: [
      'Maintain scannable SKU barcodes on every sellable unit before Nairobi receiving',
      'Pass Kenyan recipient phone numbers in +254 format for rapid confirmation calls',
      'Require confirmation-gated dispatch on COD orders to curb Return-to-Origin (RTO)',
      'Audit Finance settlement statements against delivered orders and agreed fee tariffs',
    ],
    faqs: [
      {
        q: 'Do I need to build my own warehouse to fulfil e-commerce orders in Kenya?',
        a: 'No. Partnering with Nairobi Fulfilment Center allows both Kenyan sellers and international brands to store inventory in Nairobi and manage fulfilment remotely.',
      },
      {
        q: 'What Proof of Delivery is captured on Kenyan orders?',
        a: 'Drivers record recipient OTP verification, signature name, delivery timestamp, and M-Pesa or cash collection figures at handover.',
      },
    ],
  },
  {
    slug: 'how-international-businesses-can-sell-in-kenya',
    title: 'How International Businesses Can Sell in Kenya Without Local Overhead',
    category: 'Market Entry',
    readMinutes: 9,
    publishedAt: '2026-10-18',
    updatedAt: '2026-11-28',
    summary:
      'Step-by-step framework for brands in China, Nigeria, Ghana, USA, UK, UAE, and Europe to ship cleared inventory to Nairobi, manage COD buyers remotely, and receive cross-border remittances.',
    heroEyebrow: 'International Expansion · Kenya',
    relatedServicePath: '/international-ecommerce-fulfilment/',
    relatedServiceLabel: 'Start International Onboarding',
    sections: [
      {
        heading: '1. Local Stock Holding Beats International Dropshipping',
        paragraphs: [
          'International D2C brands marketing into Kenya face steep cart abandonment when delivery takes 14–25 days or requires upfront customs payments by the consumer. Holding pre-cleared commercial stock inside NFC Nairobi unlocks same-day and next-day delivery across Kenya.',
          'Nairobi serves as East Africa’s primary commercial gateway, connecting JKIA air freight and Mombasa seaport corridors directly to urban buyers in Nairobi, Mombasa, Kisumu, Nakuru, and Eldoret.',
        ],
      },
      {
        heading: '2. Freight & Customs Clearance vs. NFC Local Fulfilment Responsibilities',
        paragraphs: [
          'Clear operational boundaries protect both merchant and fulfilment operator. International sellers retain ownership of inventory and coordinate air/sea freight, commercial invoices, packing lists, customs duties, VAT, and KEBS or product-specific regulatory compliance through their licensed customs broker or freight partner.',
          'Once goods are lawfully cleared into Kenya and delivered to NFC’s Nairobi facility, NFC assumes warehousing, inventory control, Kenyan buyer telephone confirmation, pick and pack, last-mile courier dispatch, COD collection, and reconciled payout execution.',
        ],
        bullets: [
          'Merchant Responsibility: Export docs, freight into Kenya, customs clearance & lawful product permits',
          'NFC Responsibility: GRN receiving, Nairobi bin storage, confirmation calls, delivery & COD settlement',
          'Mutual Control: KYC/KYB beneficiary compliance before cross-border remittance disbursement',
        ],
      },
      {
        heading: '3. Local Collection & Approved International Remittance',
        paragraphs: [
          'Kenyan buyers pay in Kenya Shillings (KES) via M-Pesa or cash upon delivery. NFC’s double-entry ledger isolates merchant proceeds from logistics fees and produces itemized settlement statements showing gross KES collected, agreed deductions, FX conversion details, and transfer references.',
        ],
      },
    ],
    checklist: [
      'Validate KEBS / Kenyan regulatory permissibility for your product category before shipping',
      'Prepare detailed commercial invoice, packing list, and HS codes for your customs broker',
      'Complete merchant KYC/KYB and beneficiary account review during onboarding',
      'Align storefront pricing in KES with clear delivery expectations across Kenyan zones',
    ],
    faqs: [
      {
        q: 'Does NFC operate overseas warehouses in China, Nigeria, the US, or Europe?',
        a: 'No. NFC operates physically in Nairobi, Kenya. International merchants ship cleared stock into Nairobi while managing their stores remotely.',
      },
      {
        q: 'Does NFC act as customs broker for all incoming shipments?',
        a: 'Customs clearance and duties remain the merchant’s responsibility unless separately arranged through licensed broker partnerships.',
      },
    ],
  },
  {
    slug: 'how-to-choose-a-3pl-provider-in-kenya',
    title: 'How to Choose a 3PL Provider in Kenya: 12 Due-Diligence Criteria',
    category: 'Market Entry',
    readMinutes: 7,
    publishedAt: '2026-10-20',
    updatedAt: '2026-11-28',
    summary:
      'An objective commercial checklist comparing Kenyan third-party logistics partners across bin-level WMS tracking, call-centre COD gates, double-entry financial custody, and fleet scalability.',
    heroEyebrow: '3PL Buyer Guide · Kenya',
    relatedServicePath: '/3pl-fulfilment-kenya',
    relatedServiceLabel: 'Review NFC 3PL Capabilities',
    sections: [
      {
        heading: '1. Look Beyond Rider Count to True Fulfilment Controls',
        paragraphs: [
          'Many Kenyan courier companies advertise order fulfilment while lacking proper Goods Received Notes (GRNs), rack/bin addresses, or quarantine bays for returned stock. Without warehouse discipline, shrinkage and SKU mix-ups quickly erode margin.',
          'Evaluate any prospective Kenyan 3PL on inventory auditability first, dispatch speed second, and financial custody transparency third.',
        ],
      },
      {
        heading: '2. Critical Audit Questions for Kenyan Fulfilment Providers',
        paragraphs: [
          'Before transferring inventory or signing a warehousing SLA in Nairobi, verify whether the operator isolates merchant stock in dedicated ledgers, enforces pre-dispatch buyer calls for COD, and separates collected merchant money from company operating accounts.',
        ],
        bullets: [
          'Does the warehouse issue discrepancy-checked GRNs upon every inbound arrival?',
          'Are stock levels tracked by Zone, Aisle, Rack, Shelf, and Bin with movement history?',
          'Does a local call centre verify customer addresses before picking COD parcels?',
          'Are failed deliveries held in quarantine rather than tossed back into sellable shelves?',
          'Is there an itemized double-entry settlement statement linking every shilling to a waybill?',
        ],
      },
    ],
    checklist: [
      'Inspect GRN and negative-stock lock safeguards in the merchant portal',
      'Confirm published courier tariffs across light motorbikes and heavy commercial vehicles',
      'Verify multi-role access control so staff and finance actions remain auditable',
      'Test live shipment tracking privacy to verify buyer financials stay hidden',
    ],
    faqs: [
      {
        q: 'What separates a courier company from a full 3PL fulfilment centre in Kenya?',
        a: 'A courier only transports sealed parcels between A and B. A 3PL fulfilment centre stores inventory, reconciles SKU counts, confirms orders by phone, picks and packs items, collects COD, grades returns, and manages merchant financial settlements.',
      },
    ],
  },
  {
    slug: 'how-to-switch-fulfilment-providers-in-kenya',
    title: 'How to Switch Fulfilment Providers in Kenya Without Downtime',
    category: '3PL Switching',
    readMinutes: 8,
    publishedAt: '2026-10-22',
    updatedAt: '2026-11-28',
    summary:
      'A structured, risk-controlled playbook for active Kenyan e-commerce sellers migrating inventory, SKUs, Shopify/WooCommerce order feeds, and COD workflows to NFC.',
    heroEyebrow: '3PL Migration Playbook',
    relatedServicePath: '/switch-to-nfc/',
    relatedServiceLabel: 'Open Switch-to-NFC Assessment',
    sections: [
      {
        heading: '1. Never Cancel Your Current Provider Before Assessment Completes',
        paragraphs: [
          'Switching 3PL or courier partners abruptly creates stockouts, stalled orders, and unsettled COD balances. A disciplined migration begins with a parallel assessment: mapping your active SKU count, daily dispatch volume, open COD receivables, and current bottlenecks.',
          'While remaining orders finish clearing with your outgoing provider, NFC opens your isolated merchant tenant, imports your SKU catalogue, and schedules a physical stock count and transfer window.',
        ],
      },
      {
        heading: '2. Parallel Inventory Handover and Reconciliation',
        paragraphs: [
          'You can arrange transport directly or book NFC vans and 3T–10T commercial trucks to move pallets and cartons into our Nairobi hub. Every unit undergoes blind counting, damaged-stock separation, barcode labelling, and official GRN confirmation.',
          'Once sellable balances match inside your NFC Merchant Portal, your storefront webhook, CSV schedule, or REST API cuts over cleanly for new orders—while returns from legacy dispatches settle separately with zero accounting overlap.',
        ],
        bullets: [
          'Phase 1: Switching assessment, SKU manifest validation & KYC approval',
          'Phase 2: Sandbox/store integration test while existing stock sells through',
          'Phase 3: Scheduled Nairobi physical stock handover & GRN verification',
          'Phase 4: Live cutover to NFC call-centre confirmation, dispatch & COD ledger',
        ],
      },
    ],
    checklist: [
      'Export active SKU codes, variants, weights, and opening balances before stock pickup',
      'Keep legacy open COD orders isolated until previous provider settles final balances',
      'Book an NFC van or truck only after bin capacity and ASN slot are confirmed',
      'Run 5–10 test orders through Nairobi call confirmation on Day 1 of cutover',
    ],
    faqs: [
      {
        q: 'Do I have to stop taking customer orders while switching to NFC?',
        a: 'No. NFC schedules a parallel stock handover and storefront cutover plan so your marketing and checkout remain continuously online.',
      },
      {
        q: 'Can NFC transport my existing stock from my old warehouse in Nairobi?',
        a: 'Yes. Once your switching assessment is approved, NFC can dispatch vans or 3T/5T/10T trucks to move your inventory into our Nairobi hub.',
      },
    ],
  },
  {
    slug: 'warehouse-management-for-ecommerce-kenya',
    title: 'Warehouse Management for E-Commerce in Kenya: Bins, GRNs & Quarantine',
    category: 'Warehousing & WMS',
    readMinutes: 7,
    publishedAt: '2026-10-25',
    updatedAt: '2026-11-28',
    summary:
      'Inside modern e-commerce warehouse design in Nairobi: six-level bin addressing, discrepancy-checked receiving, wave picking, and returns quarantine control.',
    heroEyebrow: 'Nairobi WMS Architecture',
    relatedServicePath: '/warehousing',
    relatedServiceLabel: 'Explore NFC Warehousing & 3PL',
    sections: [
      {
        heading: '1. Why Six-Level Bin Architecture Eliminates Lost Inventory',
        paragraphs: [
          'High-velocity e-commerce fulfilment fails when boxes sit in unlabelled floor piles. Mapping every unit to Warehouse → Zone → Aisle → Rack → Shelf → Bin means pickers walk directly to the exact shelf without guesswork.',
          'NFC segments Nairobi storage zones by handling profile: high-turnover fast-pick shelves, bulky carton bays, and access-restricted Zone C locations for electronics or high-value cosmetics.',
        ],
      },
      {
        heading: '2. Discrepancy-Checked Receiving & Dedicated Quarantine Bays',
        paragraphs: [
          'Accuracy starts at the receiving dock. An ASN mismatch—whether short-shipped cartons or crushed outer boxes—is documented immediately on the Goods Received Note before inventory goes live for sale.',
          'Equally critical is reverse logistics: returned parcels never go straight back into active pick bins. They enter an isolated Quarantine Bay for physical inspection and grading first.',
        ],
      },
    ],
    checklist: [
      'Assign unique scannable SKU barcodes rather than relying on carton text descriptions',
      'Isolate merchant inventory logically and physically to avoid cross-tenant picking errors',
      'Enforce mandatory inspection grades (RESTOCK, REPAIR, WRITE_OFF) on all returns',
    ],
    faqs: [
      {
        q: 'How are high-value items such as electronics stored safely in Nairobi?',
        a: 'NFC assigns high-value goods to restricted-access warehouse zones with serialized barcode control, strict role permissions, and OTP-verified dispatch handovers.',
      },
    ],
  },
  {
    slug: 'inventory-control-and-stock-reconciliation',
    title: 'Inventory Control & Stock Reconciliation for Kenyan Online Retailers',
    category: 'Warehousing & WMS',
    readMinutes: 6,
    publishedAt: '2026-10-27',
    updatedAt: '2026-11-28',
    summary:
      'How real-time reservation states, zero negative-stock guarantees, and append-only movement ledgers prevent overselling and unexplained shrinkage.',
    heroEyebrow: 'Inventory Ledger Governance',
    relatedServicePath: '/inventory-management',
    relatedServiceLabel: 'Inspect NFC Inventory Controls',
    sections: [
      {
        heading: '1. Understanding Multi-Bucket SKU States',
        paragraphs: [
          'Tracking a single "in-stock" integer hides critical warehouse reality. Healthy e-commerce operations separate Available, Reserved (pending call-centre confirmation/picking), Picked, In-Transit, Damaged, Quarantined, and Returned quantities.',
          'When a buyer places an order, stock moves transactionally from Available to Reserved—preventing simultaneous channels (Shopify + WhatsApp + manual sheets) from selling the last unit twice.',
        ],
      },
      {
        heading: '2. Immutable Audit Trails and Cycle Counting',
        paragraphs: [
          'Every unit movement—inbound GRN put-away, order reservation, dispatch deduction, return restock, or cycle-count adjustment—appends a timestamped ledger row recording balance-before, quantity delta, balance-after, operator ID, and mandatory reason code.',
        ],
      },
    ],
    checklist: [
      'Separate sellable available quantity from damaged, quarantined, and in-transit units',
      'Configure low-stock alert thresholds matching inbound air or sea lead times to Nairobi',
      'Review movement audit logs monthly against GRN receipts and delivered orders',
    ],
    faqs: [
      {
        q: 'How does NFC prevent negative stock or oversold SKUs?',
        a: 'Database-level transactions check available stock before reserving any order line and automatically block or flag under-stocked orders.',
      },
    ],
  },
  {
    slug: 'cash-on-delivery-in-kenya',
    title: 'Cash on Delivery (COD) in Kenya: Boosting Delivery Success Without Risk',
    category: 'COD & Finance',
    readMinutes: 8,
    publishedAt: '2026-10-30',
    updatedAt: '2026-11-28',
    summary:
      'Practical strategies to reduce COD failed deliveries in Kenya using pre-dispatch Nairobi call confirmation, landmark capture, M-Pesa at delivery, and driver handover controls.',
    heroEyebrow: 'COD Operations · Kenya',
    relatedServicePath: '/cod-settlements',
    relatedServiceLabel: 'See NFC COD & Settlement Model',
    sections: [
      {
        heading: '1. Why Unverified COD Orders Hurt Fulfilment Margins',
        paragraphs: [
          'Sending a rider out on an impulse social-media order without first verifying the customer’s phone availability, exact Estate/Building landmark, and cash or M-Pesa readiness wastes dispatch costs and ties up inventory for days.',
          'Kenya addresses frequently rely on landmarks ("opposite Shell Petrol Station, Kilimani") rather than standardized street numbers. Telephone confirmation captures accurate directions before picking begins.',
        ],
      },
      {
        heading: '2. Confirmation-Gated Dispatch + M-Pesa / Cash Controls',
        paragraphs: [
          'NFC runs a dedicated Nairobi confirmation desk that calls buyers, handles rescheduling callbacks, updates delivery instructions cleanly, and releases only confirmed orders to picking.',
          'At the doorstep, drivers accept verified M-Pesa or cash, cannot alter expected COD figures in the Driver App, and must submit collected proceeds to NFC Finance at end-of-day close.',
        ],
      },
    ],
    checklist: [
      'Call every new COD buyer prior to warehouse picking to verify landmarks and time window',
      'Capture callback preferences cleanly rather than forcing immediate dispatch',
      'Support both cash and M-Pesa payment capture at delivery with reference logging',
    ],
    faqs: [
      {
        q: 'Can NFC riders collect payments via M-Pesa as well as cash at delivery?',
        a: 'Yes. Drivers record either M-Pesa transaction references or physical cash collections at Proof of Delivery, both of which undergo Finance verification.',
      },
    ],
  },
  {
    slug: 'cod-reconciliation-and-merchant-settlements',
    title: 'COD Reconciliation & Merchant Settlements: Why Double-Entry Accounting Matters',
    category: 'COD & Finance',
    readMinutes: 7,
    publishedAt: '2026-11-02',
    updatedAt: '2026-11-28',
    summary:
      'How NFC’s segregated merchant payable ledger protects merchant cash flow from co-mingling, verifies rider handovers, and settles via M-Pesa, Kenyan banks, and international wires.',
    heroEyebrow: 'Financial Integrity & Settlements',
    relatedServicePath: '/cod-settlements',
    relatedServiceLabel: 'Review COD Custody Architecture',
    sections: [
      {
        heading: '1. Separating Merchant Proceeds From 3PL Operating Revenue',
        paragraphs: [
          'One of the biggest risks merchants face with informal courier operators is co-mingled cash: rider collections get mixed into daily fuel or payroll float, delaying merchant payouts indefinitely.',
          'NFC solves this structurally through an append-only, double-entry ledger. Collected COD monies credit a segregated Merchant Payable account—never NFC operating revenue—while agreed fulfilment, delivery, and COD handling fees post as transparent, itemized entries.',
        ],
      },
      {
        heading: '2. Local KES Payouts & Approved International Remittances',
        paragraphs: [
          'Once NFC Finance verifies driver handover, balances unlock for scheduled payout. Domestic Kenyan sellers settle into M-Pesa Business tills/paybills or local Kenyan bank accounts. International merchants receive approved cross-border remittances via SWIFT/IBAN or compliant corridor partners with recorded FX rates and verifiable transfer references.',
        ],
      },
    ],
    checklist: [
      'Confirm that COD proceeds sit in segregated merchant payable ledgers',
      'Match every remittance statement back to individual delivered tracking numbers',
      'Complete beneficiary KYC/KYB verification early to avoid settlement delays',
    ],
    faqs: [
      {
        q: 'How do merchants verify fee deductions on their COD payouts?',
        a: 'Every settlement statement inside the NFC Merchant Portal breaks down gross KES collected, agreed fulfilment/courier/COD charges, applied FX rate (for international wires), and net payout reference.',
      },
    ],
  },
  {
    slug: 'last-mile-delivery-challenges-in-kenya',
    title: 'Last-Mile Delivery Challenges in Kenya & How NFC Solves Them',
    category: 'Courier & Last-Mile',
    readMinutes: 7,
    publishedAt: '2026-11-05',
    updatedAt: '2026-11-28',
    summary:
      'Solving Nairobi traffic bottlenecks, landmark-based addressing, intercity upcountry freight to 47 counties, and doorstep POD verification.',
    heroEyebrow: 'Kenya Last-Mile Logistics',
    relatedServicePath: '/nationwide-delivery-kenya',
    relatedServiceLabel: 'Explore Nationwide Delivery Kenya',
    sections: [
      {
        heading: '1. Right-Sizing the Fleet From Motorbikes to 10-Tonne Trucks',
        paragraphs: [
          'Relying exclusively on motorbikes leaves merchants stuck when moving retail cartons, wholesale pallets, or multi-stop metro runs. Conversely, dispatching vans for single cosmetic parcels inflates unit costs.',
          'NFC deploys five distance-priced tiers out of Nairobi: Motorbikes (from KSh 400 / 5 km) for agile urban parcels, Delivery Vans (from KSh 2,500 / 20 km) for multi-carton city routes, and 3T, 5T, and 10T commercial trucks for retail distribution and intercity corridors.',
        ],
      },
      {
        heading: '2. Landmark Precision & Verified Handover Controls',
        paragraphs: [
          'Before routes leave Nairobi, confirmed landmark notes and GPS coordinates ensure riders locate estates across Westlands, Kilimani, Embakasi, Thika, Syokimau, Mombasa, Kisumu, Nakuru, and Eldoret reliably—capturing recipient OTP/signature Proof of Delivery at handover.',
        ],
      },
    ],
    checklist: [
      'Match parcel payload weight and dimensions to the most cost-effective vehicle tier',
      'Capture estate, gate/apartment details, and secondary buyer contacts before dispatch',
      'Use OTP or signature POD on every high-value delivery',
    ],
    faqs: [
      {
        q: 'Does NFC deliver beyond Nairobi County?',
        a: 'Yes. Operating from Nairobi, NFC dispatches same-day within Nairobi, next-day across Greater Metro and major urban hubs (Mombasa, Kisumu, Nakuru, Eldoret), and scheduled intercity routes serving all 47 counties.',
      },
    ],
  },
  {
    slug: 'shopify-fulfilment-in-kenya',
    title: 'Shopify Fulfilment in Kenya: Automating Store Orders, COD & Inventory',
    category: 'Storefront Tech',
    readMinutes: 6,
    publishedAt: '2026-11-08',
    updatedAt: '2026-11-28',
    summary:
      'Connecting your Shopify store to NFC Nairobi for idempotent order syncing, phone-verified COD confirmation, live inventory reservations, and tracking status updates.',
    heroEyebrow: 'Shopify + NFC Kenya',
    relatedServicePath: '/shopify-fulfilment-kenya',
    relatedServiceLabel: 'View Shopify Fulfilment Setup',
    sections: [
      {
        heading: '1. Why Shopify Brands Scaling in Kenya Need Local Sync',
        paragraphs: [
          'Manually copying Shopify orders into WhatsApp rider groups creates duplicate dispatches, missed phone numbers, and outdated stock levels. Mapping your Shopify SKUs one-to-one with physical NFC Nairobi inventory creates reliable automation.',
          'Inside NFC, SKU ownership checks and idempotency keys block duplicate order imports even when webhooks retry during traffic spikes.',
        ],
      },
      {
        heading: '2. Handling Shopify Cash-on-Delivery Orders Safely',
        paragraphs: [
          'Shopify COD checkouts flow into NFC’s Confirmation Pending queue rather than directly to riders. Once NFC’s Nairobi call centre confirms the buyer, inventory reserves cleanly, picking/packing completes, and tracking numbers sync back cleanly.',
        ],
      },
    ],
    checklist: [
      'Standardize Shopify SKU codes to match barcode labels received into NFC Nairobi',
      'Enable mandatory Kenyan phone validation (+254...) on your Shopify checkout',
      'Verify Shopify integration credentials cleanly inside your NFC Merchant Portal',
    ],
    faqs: [
      {
        q: 'How is Shopify integrated inside NFC?',
        a: 'Shopify is available for configuration inside your NFC Merchant Portal once store API credentials and SKU mappings are connected, alongside immediate built-in REST API and CSV/Excel batch ingestion.',
      },
    ],
  },
  {
    slug: 'woocommerce-fulfilment-in-kenya',
    title: 'WooCommerce Fulfilment in Kenya: Connecting WordPress Stores to Nairobi 3PL',
    category: 'Storefront Tech',
    readMinutes: 6,
    publishedAt: '2026-11-10',
    updatedAt: '2026-11-28',
    summary:
      'How Kenyan and global WooCommerce stores integrate inventory balances, webhook order pushes, COD confirmation, and nationwide delivery from NFC Nairobi.',
    heroEyebrow: 'WooCommerce + NFC Kenya',
    relatedServicePath: '/woocommerce-fulfilment-kenya',
    relatedServiceLabel: 'View WooCommerce Fulfilment Setup',
    sections: [
      {
        heading: '1. Clean Webhook & REST Integration From WordPress/WooCommerce',
        paragraphs: [
          'WooCommerce powers thousands of fast-growing Kenyan retail storefronts selling electronics, fashion, cosmetics, and wellness products. Connecting WooCommerce directly to NFC eliminates spreadsheet bottlenecks and synchronizes SKU balances with physical warehouse bins.',
        ],
      },
      {
        heading: '2. Eliminating Retry Duplicates and Unconfirmed Dispatch Waste',
        paragraphs: [
          'WooCommerce webhooks can fire multiple times on payment or status edits. NFC’s idempotent order ingestion locks against external_order_id + merchant_id so a single customer order never triggers two warehouse picks.',
        ],
      },
    ],
    checklist: [
      'Generate scoped WooCommerce REST keys once merchant onboarding activates',
      'Map payment method tags (M-Pesa Prepaid vs. Cash on Delivery) accurately',
      'Monitor retryable webhook logs inside your NFC portal during initial launch',
    ],
    faqs: [
      {
        q: 'Can I still upload manual or WhatsApp orders alongside WooCommerce?',
        a: 'Yes. WooCommerce feeds run side-by-side with CSV/Excel uploads and manual portal orders inside one unified merchant inventory ledger.',
      },
    ],
  },
  {
    slug: 'international-merchant-onboarding-kenya',
    title: 'International Merchant Onboarding Checklist: Application to Live Dispatch',
    category: 'Market Entry',
    readMinutes: 7,
    publishedAt: '2026-11-14',
    updatedAt: '2026-11-28',
    summary:
      'Understand every step of onboarding onto NFC: CRM assessment, KYC/KYB verification, quotation, agreement execution, ASN booking, and first payout configuration.',
    heroEyebrow: 'Merchant Onboarding Guide',
    relatedServicePath: '/international-ecommerce-fulfilment/',
    relatedServiceLabel: 'Complete Onboarding Application',
    sections: [
      {
        heading: '1. Commercial Review, KYC/KYB & Sanctions Screening',
        paragraphs: [
          'Responsible financial settlement begins during onboarding. Before NFC opens a merchant payable account or issues cross-border payout authorizations, every business submits company registration documents, beneficial ownership identification, product category disclosures, and verified bank or settlement details.',
        ],
      },
      {
        heading: '2. Setting Agreed Rates, Inbound ASNs & Sandbox Tests',
        paragraphs: [
          'After SLA agreement signature, NFC provisions your isolated Merchant Portal login with agreed KES fulfilment, storage, courier, and COD tariffs. You schedule your first inbound ASN, run a test order feed, and go live immediately upon GRN issuance.',
        ],
      },
    ],
    checklist: [
      'Gather certificate of incorporation, director ID, and verified beneficiary bank info',
      'Prepare an accurate SKU list with weights, dimensions, and retail values',
      'Confirm whether orders arrive via API, Shopify, WooCommerce, or CSV batch',
    ],
    faqs: [
      {
        q: 'Why does NFC require KYC/KYB before enabling COD payouts?',
        a: 'Strict KYC/KYB and AML controls protect both merchants and NFC’s banking/remittance partners and ensure verified payouts reach the rightful beneficiary.',
      },
    ],
  },
  {
    slug: 'nairobi-as-an-ecommerce-distribution-hub',
    title: 'Why Nairobi Is Kenya’s Central E-Commerce Distribution Hub',
    category: 'Courier & Last-Mile',
    readMinutes: 6,
    publishedAt: '2026-11-18',
    updatedAt: '2026-11-28',
    summary:
      'Why operating from one high-accuracy Nairobi fulfilment facility beats scattered multi-warehouse fragmentation when serving all 47 Kenyan counties.',
    heroEyebrow: 'Nairobi Logistics Geography',
    relatedServicePath: '/order-fulfilment-nairobi',
    relatedServiceLabel: 'Explore Order Fulfilment Nairobi',
    sections: [
      {
        heading: '1. Concentration of Buyer Demand + Intercity Trunk Connectivity',
        paragraphs: [
          'Nairobi represents Kenya’s highest density of e-commerce purchasing power while anchoring highway, expressway, rail, and JKIA air cargo links to every other county. Splitting limited SKU stock across five tiny regional rooms creates fragmented stockouts.',
          'Centralizing stock inside NFC Nairobi maximizes inventory availability while connecting same-day Nairobi courier bikes/vans alongside next-day linehaul to Mombasa, Kisumu, Nakuru, Eldoret, Nyeri, Meru, and nationwide.',
        ],
      },
      {
        heading: '2. Centralized Confirmation & QC Quality',
        paragraphs: [
          'Keeping receiving, QC packing, call-centre verification, and returns quarantine under one Nairobi roof maintains consistent accuracy across every order—whether going 4 km to Westlands or 480 km to Mombasa.',
        ],
      },
    ],
    checklist: [
      'Pool safety stock inside one central Nairobi hub instead of splitting thin buffers',
      'Use same-day dispatch within Nairobi zones and next-day intercity trunking upcountry',
    ],
    faqs: [
      {
        q: 'Can one Nairobi warehouse serve customers in Mombasa, Kisumu, and Eldoret quickly?',
        a: 'Yes. Centralizing inventory in Nairobi avoids cross-branch stock transfers and dispatches intercity orders cleanly along Kenya’s primary transport corridors.',
      },
    ],
  },
  {
    slug: 'how-to-manage-failed-deliveries-and-returns',
    title: 'How to Manage Failed Deliveries & E-Commerce Returns in Kenya',
    category: 'Warehousing & WMS',
    readMinutes: 7,
    publishedAt: '2026-11-22',
    updatedAt: '2026-11-28',
    summary:
      'Reduce inventory loss and customer friction with structured call-centre rescheduling, driver exception reason codes, quarantine grading, and clean ledger reversals.',
    heroEyebrow: 'Reverse Logistics · Kenya',
    relatedServicePath: '/ecommerce-fulfilment',
    relatedServiceLabel: 'See NFC Reverse Logistics Workflow',
    sections: [
      {
        heading: '1. Rescheduling Before Triggering Costly Returns',
        paragraphs: [
          'Many failed Kenyan deliveries occur because a recipient stepped into a meeting or requested delivery the next morning. Instead of blindly marking orders cancelled, drivers record standardized exception reasons and NFC’s call centre attempts structured rescheduling before authorizing a return.',
        ],
      },
      {
        heading: '2. Quarantine Grading Before Restocking',
        paragraphs: [
          'Every physically returned item enters NFC’s Quarantine Bay where an inspector checks seals, packaging integrity, and unit count. Only graded RESTOCK units re-enter sellable Available stock; damaged units move to Damaged/Write-off with photographic/audit notes.',
        ],
      },
    ],
    checklist: [
      'Track failed-delivery root causes (Unreachable, Rescheduled, Refused, Wrong Address)',
      'Quarantine 100% of returned packages before returning units to sellable inventory',
      'Audit reversal ledger entries cleanly so merchants never get over-credited or mischarged',
    ],
    faqs: [
      {
        q: 'Can returned items be resold to the next customer automatically?',
        a: 'Only after our Nairobi inspection bay grades the item as intact and approved for restocking—protecting future buyers from damaged packaging.',
      },
    ],
  },
  {
    slug: 'courier-vs-full-service-ecommerce-fulfilment',
    title: 'Standalone Courier vs. Full-Service E-Commerce Fulfilment in Kenya',
    category: '3PL Switching',
    readMinutes: 6,
    publishedAt: '2026-11-26',
    updatedAt: '2026-11-28',
    summary:
      'Comparing when a Kenyan business only needs NFC’s on-demand courier fleet versus when full-service Nairobi 3PL warehousing, call confirmation, and COD settlement pays off.',
    heroEyebrow: 'Operating Model Comparison',
    relatedServicePath: '/book-courier',
    relatedServiceLabel: 'Book On-Demand Courier or Compare 3PL',
    sections: [
      {
        heading: '1. When Standalone On-Demand Courier Delivery Fits Best',
        paragraphs: [
          'Businesses holding physical retail showrooms, pharmacies, or B2B offices that pack parcels internally and simply need reliable point-to-point transport benefit most from standalone courier dispatch.',
          'With NFC’s instant GPS booking desk, senders choose exact vehicle sizes—from KSh 400 Motorbikes up to Delivery Vans, 3T, 5T, and 10T trucks—with optional COD handling and live tracking.',
        ],
      },
      {
        heading: '2. When Full-Service 3PL E-Commerce Fulfilment Wins',
        paragraphs: [
          'Once daily order volume passes 10–20 orders a day, or when international brands enter Kenya without local premises, self-packing consumes team hours and causes stock errors. Moving inventory into NFC 3PL automates confirmation calls, barcode picking, packing, nationwide dispatch, returns grading, and consolidated financial settlements.',
        ],
      },
    ],
    checklist: [
      'Use Standalone Courier for B2B transfers, office parcels, and retail shop dispatches',
      'Upgrade to Full 3PL Fulfilment to outsource storage, confirmation calls, packing & COD accounting',
    ],
    faqs: [
      {
        q: 'Can a merchant use NFC’s on-demand courier first and later upgrade to 3PL warehousing?',
        a: 'Yes. Many Kenyan merchants begin by booking on-demand NFC riders and vans and seamlessly transition into full warehousing and confirmation-gated fulfilment as order volume grows.',
      },
    ],
  },
];

export function getKnowledgeArticleBySlug(slug: string): KnowledgeArticle | undefined {
  return KNOWLEDGE_ARTICLES.find((a) => a.slug === slug);
}
