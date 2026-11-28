import { KNOWLEDGE_ARTICLES } from '../data/knowledgeArticles';
import { INTERNATIONAL_CORRIDORS } from '../pages/InternationalCorridorPage';

export interface RouteFaqItem {
  q: string;
  a: string;
}

export interface RouteArticleMeta {
  headline: string;
  description: string;
  datePublished: string;
  dateModified: string;
  section: string;
}

export interface RouteSeoEntry {
  key: string;
  path: string;
  title: string;
  description: string;
  ogImage: string;
  ogImageAlt: string;
  breadcrumbName: string;
  parentBreadcrumb?: { name: string; path: string };
  serviceType?: string;
  keywords: string[];
  faqs?: RouteFaqItem[];
  articleMeta?: RouteArticleMeta;
  noindex?: boolean;
}

export const SITE_NAME = 'Nairobi Fulfilment Center (NFC)';
export const DEFAULT_SITE_ORIGIN = 'https://nfc.co.ke';
export const DEFAULT_OG_IMAGE = '/assets/aistudio/Hero_828462ca.png';

export const VEHICLE_TARIFF_SUMMARY = [
  {
    code: 'MOTORBIKE',
    name: 'Express Motorbike Rider',
    baseRateKes: 400,
    baseKm: 5,
    extraPerKmKes: 45,
    maxKg: 35,
  },
  {
    code: 'VAN',
    name: 'Delivery Van',
    baseRateKes: 2500,
    baseKm: 20,
    extraPerKmKes: 65,
    maxKg: 1000,
  },
  {
    code: 'TRUCK_3T',
    name: '3-Tonne Box Truck',
    baseRateKes: 5500,
    baseKm: 20,
    extraPerKmKes: 80,
    maxKg: 3000,
  },
  {
    code: 'TRUCK_5T',
    name: '5-Tonne Commercial Truck',
    baseRateKes: 8500,
    baseKm: 20,
    extraPerKmKes: 95,
    maxKg: 5000,
  },
  {
    code: 'TRUCK_10T',
    name: '10-Tonne Heavy Freight Truck',
    baseRateKes: 12000,
    baseKm: 20,
    extraPerKmKes: 105,
    maxKg: 10000,
  },
];

export const HOME_FAQS: RouteFaqItem[] = [
  {
    q: 'We already sell in Kenya with another 3PL or courier provider—how do we switch to NFC?',
    a: 'Visit our Switch-to-NFC migration page or select Switch Provider on our onboarding form. Our Nairobi team runs a zero-downtime parallel transition: we assess existing inventory, inspect and barcode stock upon arrival with an official Goods Received Note (GRN), reconnect your storefront or API feed, and activate confirmation-gated dispatch plus M-Pesa/bank settlements.',
  },
  {
    q: 'What makes Nairobi Fulfilment Center different from other Kenyan fulfilment providers and couriers?',
    a: 'NFC unifies six capabilities under one Nairobi hub: six-level bin-tracked warehousing (Zone-Aisle-Rack-Shelf-Bin), a dedicated Nairobi COD confirmation call centre before dispatch, double-entry segregated merchant payable ledgers with KES M-Pesa and international SWIFT settlements, quarantined returns grading, and an instant GPS-calculated 5-tier courier fleet from KSh 400 motorbikes up to 10-tonne trucks.',
  },
  {
    q: 'How much do NFC on-demand courier deliveries cost in Nairobi and across Kenya?',
    a: 'NFC publishes transparent distance-based rates: Motorbike starts at KSh 400 for the first 5 km (+ KSh 45/km), Delivery Van starts at KSh 2,500 for the first 20 km (+ KSh 65/km), 3-Tonne Truck starts at KSh 5,500 (+ KSh 80/km), 5-Tonne Truck starts at KSh 8,500 (+ KSh 95/km), and 10-Tonne Truck starts at KSh 12,000 (+ KSh 105/km).',
  },
  {
    q: 'How does an international business start selling in Kenya through NFC?',
    a: 'Submit an international merchant application with your origin country, product categories, and monthly order expectations. Following commercial review, KYC/KYB verification, and agreement signature, you ship cleared inventory to our Nairobi receiving facility where we issue a Goods Received Note (GRN) and allocate stock to your merchant portal.',
  },
  {
    q: 'Does NFC have warehouses or offices in China, Nigeria, the US, or Europe?',
    a: 'No. Nairobi Fulfilment Center operates its warehousing, call centre, and fulfilment infrastructure in Nairobi, Kenya. International merchants from China, Nigeria, Ghana, USA, UK, UAE, Europe, and Asia manage their stores remotely while NFC executes physical operations inside Kenya.',
  },
  {
    q: 'Do international merchants handle their own customs clearance and Kenyan regulatory approvals?',
    a: 'Yes. International freight, commercial invoices, customs clearance, applicable import duties/VAT, and product regulatory compliance remain the responsibility of the merchant or their licensed customs broker under Kenyan law.',
  },
  {
    q: 'How are Cash on Delivery (COD) collections reconciled and settled locally or internationally?',
    a: 'Drivers record M-Pesa or cash collections upon Proof of Delivery, complete end-of-day handover, and NFC Finance verifies every transaction before posting to your individual merchant ledger. Approved balances are settled locally via M-Pesa Business or Kenyan bank transfer, or remitted internationally with recorded FX rates and verifiable transfer references.',
  },
  {
    q: 'Can we use NFC courier services without using warehouse fulfilment?',
    a: 'Yes. NFC operates an independent courier and last-mile delivery division supporting same-day Nairobi dispatch, next-day metro delivery, corporate B2B courier, and nationwide 47-county intercity parcels via our online courier booking portal.',
  },
  {
    q: 'What happens when a Kenyan customer declines a COD order or requests a return?',
    a: 'Failed deliveries are followed up by our Nairobi call centre for rescheduling or return authorization. Returned parcels are received back into our quarantine bay, inspected, graded, and only returned to sellable inventory after explicit inspection approval.',
  },
];

const CORE_ROUTES: Record<string, RouteSeoEntry> = {
  home: {
    key: 'home',
    path: '/',
    title: 'Nairobi Fulfilment Center | Best 3PL & Courier Across Kenya',
    description:
      'Nairobi’s premier e-commerce fulfilment company serving all 47 counties in Kenya. 3PL warehousing, COD call-centre confirmation, M-Pesa payouts & 5-tier courier.',
    ogImage: '/assets/aistudio/Hero_828462ca.png',
    ogImageAlt: 'Nairobi Fulfilment Center team scanning and packing e-commerce orders in Nairobi',
    breadcrumbName: 'Home',
    serviceType: 'E-Commerce Fulfilment, 3PL Warehousing & Nationwide Kenya Courier Delivery',
    keywords: [
      'best fulfilment company in Nairobi',
      'Nairobi Fulfilment Center',
      'fulfilment center serving all Kenya',
      'Kenya 3PL warehousing',
      'e-commerce fulfillment Kenya',
      'Cash on Delivery fulfillment Nairobi',
      'switch 3PL provider Kenya',
      'on-demand courier Nairobi',
    ],
    faqs: HOME_FAQS,
  },
  international: {
    key: 'international',
    path: '/international-ecommerce-fulfilment/',
    title: 'Sell in Kenya From Abroad | Nairobi Fulfilment Center',
    description:
      'Your gateway to Kenyan e-commerce. Hold stock in Nairobi, confirm COD orders by call centre, deliver across 47 counties & receive verified remittances.',
    ogImage: '/assets/aistudio/Hero_828462ca.png',
    ogImageAlt: 'Nairobi Fulfilment Center barcode quality control and order packing station',
    breadcrumbName: 'International Fulfilment',
    serviceType: 'International E-Commerce Fulfilment & Kenya Market Entry',
    keywords: [
      'international ecommerce fulfillment Kenya',
      'sell in Kenya from China Nigeria USA UK UAE',
      'Kenya COD fulfillment for overseas brands',
      'Nairobi 3PL market entry',
    ],
    faqs: [
      {
        q: 'How does an overseas brand start fulfilling orders in Kenya with NFC?',
        a: 'Complete the onboarding application, pass KYC/KYB verification, ship cleared inventory via freight forwarder into Nairobi, receive an official GRN and bin allocation, connect orders, and let NFC confirm buyers and settle proceeds.',
      },
      {
        q: 'Which currencies and payout channels does NFC support?',
        a: 'NFC settles Kenyan merchants via KES M-Pesa Business and Kenyan banks, and supports approved international SWIFT/IBAN remittances in USD, GBP, EUR, CNY, AED, and NGN subject to KYC/KYB compliance.',
      },
    ],
  },
  'switch-to-nfc': {
    key: 'switch-to-nfc',
    path: '/switch-to-nfc/',
    title: 'Switch 3PL & Courier Provider in Kenya | Zero Downtime | NFC',
    description:
      'Already selling in Kenya? Switch your warehouse, fulfilment & courier provider to Nairobi Fulfilment Center with parallel handover, GRN counting & verified COD payouts.',
    ogImage: '/assets/aistudio/WhatsApp_Image_2026-11-28_at_10.22.03_PM_b4f90400.jpeg',
    ogImageAlt: 'NFC Operations supervisor migrating merchant SKUs in Nairobi',
    breadcrumbName: 'Switch to NFC',
    serviceType: '3PL Provider Switching & Stock Migration in Kenya',
    keywords: [
      'switch 3PL provider Kenya',
      'change courier partner Nairobi',
      'migrate fulfilment warehouse Kenya',
      'zero downtime 3PL migration Nairobi',
    ],
    faqs: [
      {
        q: 'Do we have to stop selling while switching from our current Kenyan 3PL to NFC?',
        a: 'No. NFC coordinates a parallel transition: existing orders finish cleanly with your current provider while NFC inspects, barcodes, and maps incoming stock tranches to your portal bins.',
      },
      {
        q: 'Can NFC collect our existing boxed or palletized inventory in Nairobi?',
        a: 'Yes. Subject to schedule review, NFC deploys an on-demand van or 3T/5T commercial truck to relocate stock directly from your current Nairobi facility into NFC.',
      },
    ],
  },
  technology: {
    key: 'technology',
    path: '/technology',
    title: 'Fulfilment & Courier Technology Platform | Nairobi Fulfilment',
    description:
      'Explore NFC’s isolated Merchant Portal, 6-level WMS, Nairobi Call Centre confirmation queue, driver POD workflows, and double-entry COD ledger.',
    ogImage: '/assets/aistudio/WhatsApp_Image_2026-11-28_at_10.22.03_PM_b4f90400.jpeg',
    ogImageAlt: 'Nairobi Fulfilment Center live operations technology platform',
    breadcrumbName: 'Technology Platform',
    serviceType: 'Cloud 3PL WMS, OMS, COD Finance & Courier Dispatch Software',
    keywords: [
      'fulfillment technology platform Kenya',
      'Nairobi WMS OMS system',
      'merchant portal Kenya 3PL',
      'COD reconciliation software',
    ],
  },
  'enter-kenya': {
    key: 'enter-kenya',
    path: '/enter-kenya',
    title: 'Enter the Kenyan Market | Nairobi Fulfilment Guide',
    description:
      'Launch in Kenya without local warehouse overhead. Local Nairobi stock holding, call-centre COD confirmation, and compliant cross-border settlements.',
    ogImage: '/assets/aistudio/WhatsApp_Image_2026-11-28_at_10.22.04_PM_87764a5f.jpeg',
    ogImageAlt: 'Nairobi Fulfilment Center order confirmation call centre specialists',
    breadcrumbName: 'Enter Kenya Guide',
    serviceType: 'Kenya Market-Entry Fulfilment Infrastructure',
    keywords: ['enter Kenyan ecommerce market', 'sell in Kenya from abroad', 'Nairobi 3PL market entry'],
  },
  'ecommerce-fulfilment': {
    key: 'ecommerce-fulfilment',
    path: '/ecommerce-fulfilment',
    title: 'E-Commerce Fulfilment Nairobi | Same-Day Pick & Pack',
    description:
      'Confirmation-gated e-commerce fulfilment in Nairobi: store API sync, call-centre COD checks, barcode picking, QC packing & verified POD delivery.',
    ogImage: '/assets/aistudio/Hero_828462ca.png',
    ogImageAlt: 'NFC Nairobi fulfilment floor barcode scanning and carton packing',
    breadcrumbName: 'E-Commerce Fulfilment',
    serviceType: 'Pick, Pack & Confirmation-Gated Order Fulfilment',
    keywords: ['ecommerce fulfillment Nairobi', 'pick and pack Kenya', 'COD order confirmation call centre'],
  },
  '3pl-fulfilment-kenya': {
    key: '3pl-fulfilment-kenya',
    path: '/3pl-fulfilment-kenya',
    title: '3PL Fulfilment Kenya | End-to-End Nairobi Warehousing & COD',
    description:
      'Complete third-party logistics (3PL) in Kenya: Nairobi storage, ASN/GRN intake, order verification, nationwide courier dispatch & double-entry COD ledger.',
    ogImage: '/assets/aistudio/Hero_828462ca.png',
    ogImageAlt: 'NFC third-party logistics fulfilment facility in Nairobi',
    breadcrumbName: '3PL Fulfilment Kenya',
    serviceType: 'Third-Party Logistics (3PL) in Kenya',
    keywords: ['3PL fulfilment Kenya', 'third party logistics Nairobi', 'best 3PL company Kenya'],
  },
  'order-fulfilment-nairobi': {
    key: 'order-fulfilment-nairobi',
    path: '/order-fulfilment-nairobi',
    title: 'Order Fulfilment Nairobi | Confirmation-Gated Pick & Pack | NFC',
    description:
      'Fast, accurate order fulfilment in Nairobi: same-day dispatch cutoffs, call-centre COD confirmation, barcode QC scanning, and graded returns.',
    ogImage: '/assets/aistudio/Hero_828462ca.png',
    ogImageAlt: 'Order fulfilment picking and packing station in Nairobi',
    breadcrumbName: 'Order Fulfilment Nairobi',
    serviceType: 'Order Fulfilment & Pick-and-Pack in Nairobi',
    keywords: ['order fulfilment Nairobi', 'same day order processing Nairobi', 'COD call confirmation Nairobi'],
  },
  warehousing: {
    key: 'warehousing',
    path: '/warehousing',
    title: 'Warehousing & 3PL Nairobi | Bin-Tracked Storage | NFC',
    description:
      'Six-level Nairobi 3PL warehousing (Zone-Aisle-Rack-Shelf-Bin), ASN/GRN receiving, quarantine returns bays, and seamless local stock transfers.',
    ogImage: '/assets/aistudio/Hero_828462ca.png',
    ogImageAlt: 'Nairobi Fulfilment Center pallet racking and storage operations',
    breadcrumbName: 'Warehousing & 3PL',
    serviceType: 'Commercial E-Commerce Warehousing & 3PL',
    keywords: ['warehousing Nairobi', '3PL warehouse Kenya', 'GRN ASN receiving Nairobi'],
  },
  'inventory-management': {
    key: 'inventory-management',
    path: '/inventory-management',
    title: 'Inventory Management System Kenya | Live SKU Ledger',
    description:
      'Real-time Kenya inventory visibility with strict merchant tenant isolation, zero negative-stock guarantees, cycle counts & low-stock alerts.',
    ogImage: '/assets/aistudio/WhatsApp_Image_2026-11-28_at_10.22.03_PM_b4f90400.jpeg',
    ogImageAlt: 'NFC Operations Dashboard tracking live SKU stock and order volume',
    breadcrumbName: 'Inventory Management',
    serviceType: 'Real-Time Warehouse Inventory Management',
    keywords: ['inventory management Kenya', 'WMS Nairobi', 'real-time SKU tracking 3PL'],
  },
  'courier-services': {
    key: 'courier-services',
    path: '/courier-services',
    title: 'Courier Services Kenya | Same-Day Nairobi & Freight',
    description:
      'Book same-day Nairobi motorbike parcels (from KSh 400), vans, and 3T-10T commercial trucks nationwide with OTP Proof of Delivery and optional COD.',
    ogImage: '/assets/aistudio/Hero_828462ca.png',
    ogImageAlt: 'Nairobi Fulfilment Center dispatch and courier delivery fleet',
    breadcrumbName: 'Courier Services',
    serviceType: 'On-Demand & Intercity Courier Delivery',
    keywords: ['courier service Nairobi', 'same day parcel delivery Kenya', '3T 5T 10T truck hire Kenya'],
  },
  'same-day-courier-nairobi': {
    key: 'same-day-courier-nairobi',
    path: '/same-day-courier-nairobi',
    title: 'Same-Day Courier Nairobi | Motorbike & Van Dispatch | NFC',
    description:
      'Instant same-day Nairobi courier delivery across CBD, Westlands, Kilimani, JKIA & metro hubs from KSh 400 with Google Maps GPS distance pricing.',
    ogImage: '/assets/aistudio/Hero_828462ca.png',
    ogImageAlt: 'Same-day courier parcel dispatch from Nairobi Fulfilment Center',
    breadcrumbName: 'Same-Day Courier Nairobi',
    serviceType: 'Same-Day Courier Delivery in Nairobi',
    keywords: ['same day courier Nairobi', 'express motorbike delivery Nairobi', 'instant parcel delivery CBD Westlands'],
  },
  'nationwide-delivery-kenya': {
    key: 'nationwide-delivery-kenya',
    path: '/nationwide-delivery-kenya',
    title: 'Nationwide Delivery Across All 47 Counties in Kenya | NFC',
    description:
      'Intercity parcel and pallet delivery from Nairobi to Mombasa, Kisumu, Nakuru, Eldoret, Nyeri & all 47 counties with OTP Proof of Delivery & COD.',
    ogImage: '/assets/aistudio/Hero_828462ca.png',
    ogImageAlt: 'Nationwide Kenyan parcel sorting and regional dispatch in Nairobi',
    breadcrumbName: 'Nationwide Delivery Kenya',
    serviceType: 'Nationwide Intercity Delivery Across Kenya',
    keywords: ['nationwide delivery Kenya', 'Nairobi to Mombasa courier', '47 counties parcel delivery Kenya'],
  },
  'shopify-fulfilment-kenya': {
    key: 'shopify-fulfilment-kenya',
    path: '/shopify-fulfilment-kenya',
    title: 'Shopify Fulfilment Kenya | Nairobi COD & 3PL Sync | NFC',
    description:
      'Connect your Shopify store to NFC Nairobi for automated Kenyan order processing, call-centre COD verification, pick & pack, and M-Pesa/SWIFT payouts.',
    ogImage: '/assets/aistudio/WhatsApp_Image_2026-11-28_at_10.22.03_PM_b4f90400.jpeg',
    ogImageAlt: 'Shopify Kenya order fulfilment dashboard at NFC Nairobi',
    breadcrumbName: 'Shopify Fulfilment Kenya',
    serviceType: 'Shopify Order Fulfilment & COD Sync in Kenya',
    keywords: ['Shopify fulfilment Kenya', 'Shopify 3PL Nairobi', 'Shopify Cash on Delivery Kenya'],
  },
  'woocommerce-fulfilment-kenya': {
    key: 'woocommerce-fulfilment-kenya',
    path: '/woocommerce-fulfilment-kenya',
    title: 'WooCommerce Fulfilment Kenya | WordPress 3PL & Courier | NFC',
    description:
      'Integrate WooCommerce with Nairobi Fulfilment Center for inventory control, pre-dispatch COD verification, and nationwide Kenya parcel delivery.',
    ogImage: '/assets/aistudio/WhatsApp_Image_2026-11-28_at_10.22.03_PM_b4f90400.jpeg',
    ogImageAlt: 'WooCommerce Kenya fulfilment workflow inside NFC',
    breadcrumbName: 'WooCommerce Fulfilment Kenya',
    serviceType: 'WooCommerce Order Fulfilment in Kenya',
    keywords: ['WooCommerce fulfilment Kenya', 'WordPress 3PL Nairobi', 'WooCommerce COD Kenya'],
  },
  'cod-settlements': {
    key: 'cod-settlements',
    path: '/cod-settlements',
    title: 'COD & Merchant Settlements Kenya | M-Pesa & Wire',
    description:
      'Auditable double-entry Cash on Delivery reconciliation in Kenya with Finance verification, KES M-Pesa payouts, and global wire remittances.',
    ogImage: '/assets/aistudio/WhatsApp_Image_2026-11-28_at_10.22.04_PM_87764a5f.jpeg',
    ogImageAlt: 'NFC Nairobi finance verification and confirmation operations team',
    breadcrumbName: 'COD & Settlements',
    serviceType: 'Cash on Delivery Reconciliation & Remittance',
    keywords: ['COD fulfillment Kenya', 'M-Pesa COD settlement', 'double-entry merchant ledger Nairobi'],
  },
  industries: {
    key: 'industries',
    path: '/industries',
    title: 'Industries Served | Nairobi Fulfilment Center',
    description:
      'Compliant Nairobi 3PL fulfilment for fashion, cosmetics, consumer electronics, health & wellness, FMCG, books, and B2B wholesale distribution.',
    ogImage: '/assets/aistudio/WhatsApp_Image_2026-11-28_at_10.22.03_PM_b4f90400.jpeg',
    ogImageAlt: 'Multi-vertical order fulfilment inside Nairobi Fulfilment Center',
    breadcrumbName: 'Industries',
    serviceType: 'Vertical-Specific Kenyan 3PL Fulfilment',
    keywords: ['fashion fulfillment Kenya', 'electronics 3PL Nairobi', 'cosmetics warehousing Kenya'],
  },
  integrations: {
    key: 'integrations',
    path: '/integrations',
    title: 'E-Commerce Integrations & API Status Directory | NFC',
    description:
      'Verified NFC connector directory: LIVE REST APIs, CSV/Sheets ingestion & Google Maps routing alongside configurable Shopify, WooCommerce & M-Pesa adapters.',
    ogImage: '/assets/aistudio/WhatsApp_Image_2026-11-28_at_10.22.03_PM_b4f90400.jpeg',
    ogImageAlt: 'NFC Operations Dashboard connected to storefront order feeds',
    breadcrumbName: 'Integrations & API',
    serviceType: 'E-Commerce Storefront & Webhook Integration',
    keywords: ['Shopify fulfillment Kenya', 'WooCommerce 3PL Nairobi', 'Kenya fulfillment REST API'],
  },
  about: {
    key: 'about',
    path: '/about',
    title: 'About Nairobi Fulfilment Center | Store, Fulfil, Deliver',
    description:
      'Learn how Nairobi Fulfilment Center (NFC) delivers accountable Kenyan warehousing, call-centre confirmation, courier dispatch, and segregated COD accounting.',
    ogImage: '/assets/aistudio/WhatsApp_Image_2026-11-28_at_10.22.04_PM_87764a5f.jpeg',
    ogImageAlt: 'Nairobi Fulfilment Center operations and customer support team',
    breadcrumbName: 'About NFC',
    serviceType: 'Kenyan 3PL & Logistics Operator',
    keywords: ['about Nairobi Fulfilment Center', 'NFC Kenya logistics', 'Nairobi 3PL company'],
  },
  resources: {
    key: 'resources',
    path: '/resources',
    title: 'Kenya Fulfilment Knowledge Centre & 15 Guides | NFC',
    description:
      '15 comprehensive Kenya e-commerce logistics, COD, warehousing, 3PL switching, and customs boundary playbooks written by NFC Nairobi specialists.',
    ogImage: '/assets/aistudio/WhatsApp_Image_2026-11-28_at_10.22.03_PM_b4f90400.jpeg',
    ogImageAlt: 'NFC Nairobi fulfilment compliance and operational readiness team',
    breadcrumbName: 'Knowledge Centre',
    serviceType: '3PL Compliance & Onboarding Documentation',
    keywords: ['Kenya ecommerce fulfilment guide', 'Kenya COD best practices', 'switch 3PL Kenya checklist'],
  },
  contact: {
    key: 'contact',
    path: '/contact',
    title: 'Contact NFC & Request Fulfilment Quote | Nairobi',
    description:
      'Request a tailored Kenya warehousing, 3PL migration, or courier proposal from Nairobi Fulfilment Center. Direct CRM intake in Nairobi, Kenya.',
    ogImage: '/assets/aistudio/WhatsApp_Image_2026-11-28_at_10.22.04_PM_87764a5f.jpeg',
    ogImageAlt: 'Nairobi Fulfilment Center merchant onboarding desk',
    breadcrumbName: 'Contact & Quote',
    serviceType: 'Fulfilment & Courier Quotation',
    keywords: ['Nairobi 3PL quote', 'contact NFC Kenya', 'fulfillment pricing Kenya'],
  },
  track: {
    key: 'track',
    path: '/track',
    title: 'Track a Parcel & Waybill Status | Nairobi Fulfilment',
    description:
      'Check live Nairobi Fulfilment Center parcel status, dispatch milestones, and Proof of Delivery progress using your NFC tracking number.',
    ogImage: '/assets/aistudio/Hero_828462ca.png',
    ogImageAlt: 'NFC parcel barcode scanning for live shipment tracking',
    breadcrumbName: 'Track Shipment',
    serviceType: 'Parcel & Waybill Tracking',
    keywords: ['track NFC parcel', 'Nairobi Fulfilment tracking', 'Kenya courier waybill lookup'],
  },
  'book-courier': {
    key: 'book-courier',
    path: '/book-courier',
    title: 'Book On-Demand Courier Nairobi | Motorbike to 10T Truck',
    description:
      'Calculate instant distance-based courier rates on Google Maps and book a Motorbike (from KSh 400), Van, 3T, 5T, or 10T truck across Kenya.',
    ogImage: '/assets/aistudio/Hero_828462ca.png',
    ogImageAlt: 'NFC on-demand courier parcel preparation in Nairobi',
    breadcrumbName: 'Book Courier',
    serviceType: 'Instant GPS-Quoted Courier Dispatch',
    keywords: [
      'book courier Nairobi',
      'on-demand delivery Kenya',
      'motorbike courier KSh 400 Nairobi',
      'van and truck delivery Kenya',
    ],
  },
  login: {
    key: 'login',
    path: '/login',
    title: 'Merchant, Driver & Admin Portal Login | NFC',
    description:
      'Sign in to your isolated Nairobi Fulfilment Center merchant, operations, finance, or rider portal.',
    ogImage: '/assets/aistudio/Hero_828462ca.png',
    ogImageAlt: 'Nairobi Fulfilment Center Operations Portal',
    breadcrumbName: 'Portal Login',
    keywords: ['NFC merchant login', 'Nairobi Fulfilment Center portal'],
    noindex: true,
  },
  'privacy-policy': {
    key: 'privacy-policy',
    path: '/privacy-policy',
    title: 'Privacy Policy & Kenya DPA Compliance | NFC',
    description:
      'How Nairobi Fulfilment Center protects merchant, buyer, and courier data across Kenya in alignment with the Kenya Data Protection Act, 2019.',
    ogImage: '/assets/aistudio/Hero_828462ca.png',
    ogImageAlt: 'Nairobi Fulfilment Center Privacy & Data Protection Policy',
    breadcrumbName: 'Privacy Policy',
    keywords: ['NFC privacy policy', 'Kenya Data Protection Act 3PL'],
  },
  'terms-of-service': {
    key: 'terms-of-service',
    path: '/terms-of-service',
    title: 'Commercial Terms of Service | Nairobi Fulfilment Center',
    description:
      'Warehousing, courier dispatch, prohibited items, COD ledger custody, and settlement terms for Nairobi Fulfilment Center in Kenya.',
    ogImage: '/assets/aistudio/Hero_828462ca.png',
    ogImageAlt: 'Nairobi Fulfilment Center Commercial Terms of Service',
    breadcrumbName: 'Terms of Service',
    keywords: ['NFC terms of service', 'Kenya 3PL warehousing terms'],
  },
  'not-found': {
    key: 'not-found',
    path: '/404',
    title: 'Page Not Found | Nairobi Fulfilment Center',
    description: 'The requested page could not be found on Nairobi Fulfilment Center.',
    ogImage: '/assets/aistudio/Hero_828462ca.png',
    ogImageAlt: 'Nairobi Fulfilment Center',
    breadcrumbName: '404',
    keywords: ['Nairobi Fulfilment Center'],
    noindex: true,
  },
};

const CORRIDOR_ROUTES: Record<string, RouteSeoEntry> = Object.fromEntries(
  INTERNATIONAL_CORRIDORS.map((c) => [
    `corridor:${c.slug}`,
    {
      key: `corridor:${c.slug}`,
      path: `/sell-in-kenya/${c.slug}`,
      title: `${c.originName} to Kenya E-Commerce Fulfilment | NFC Nairobi`,
      description: c.subheadline,
      ogImage: '/assets/aistudio/Hero_828462ca.png',
      ogImageAlt: `${c.originName} to Kenya fulfilment via Nairobi Fulfilment Center`,
      breadcrumbName: `${c.originName} → Kenya`,
      parentBreadcrumb: {
        name: 'International Fulfilment',
        path: '/international-ecommerce-fulfilment/',
      },
      serviceType: `${c.originName} to Kenya E-Commerce 3PL Fulfilment`,
      keywords: [
        `${c.originName} to Kenya fulfilment`,
        `sell in Kenya from ${c.originName}`,
        `${c.originName} Kenya COD logistics`,
      ],
      faqs: c.faqs,
    },
  ])
);

const ARTICLE_ROUTES: Record<string, RouteSeoEntry> = Object.fromEntries(
  KNOWLEDGE_ARTICLES.map((a) => [
    `resource:${a.slug}`,
    {
      key: `resource:${a.slug}`,
      path: `/resources/${a.slug}`,
      title: `${a.title} | NFC Knowledge Centre`,
      description: a.summary,
      ogImage: '/assets/aistudio/WhatsApp_Image_2026-11-28_at_10.22.03_PM_b4f90400.jpeg',
      ogImageAlt: a.title,
      breadcrumbName: a.title,
      parentBreadcrumb: {
        name: 'Knowledge Centre',
        path: '/resources',
      },
      keywords: [a.category, 'Kenya fulfilment guide', 'Nairobi Fulfilment Center', a.title],
      faqs: a.faqs,
      articleMeta: {
        headline: a.title,
        description: a.summary,
        datePublished: a.publishedAt,
        dateModified: a.updatedAt,
        section: a.category,
      },
    },
  ])
);

export const ROUTE_SEO_META: Record<string, RouteSeoEntry> = {
  ...CORE_ROUTES,
  ...CORRIDOR_ROUTES,
  ...ARTICLE_ROUTES,
};

export function resolveRouteKeyFromPath(pathname: string): string {
  const clean = pathname.replace(/\/+$/, '') || '/';
  if (clean === '/') return 'home';
  if (clean === '/international-ecommerce-fulfilment') return 'international';
  if (clean === '/switch-to-nfc') return 'switch-to-nfc';
  if (clean.startsWith('/sell-in-kenya/')) {
    const slug = clean.slice('/sell-in-kenya/'.length);
    const key = `corridor:${slug}`;
    return ROUTE_SEO_META[key] ? key : 'not-found';
  }
  if (clean.startsWith('/resources/')) {
    const slug = clean.slice('/resources/'.length);
    const key = `resource:${slug}`;
    return ROUTE_SEO_META[key] ? key : 'not-found';
  }
  const slug = clean.slice(1);
  if (ROUTE_SEO_META[slug]) return slug;
  return 'not-found';
}

export function buildStructuredGraph(entry: RouteSeoEntry, origin: string = DEFAULT_SITE_ORIGIN) {
  const canonicalUrl = `${origin}${entry.path}`;
  const ogImageUrl = `${origin}${entry.ogImage}`;

  const graph: any[] = [
    {
      '@type': 'Organization',
      '@id': `${origin}/#organization`,
      name: SITE_NAME,
      alternateName: 'NFC Kenya',
      url: origin,
      logo: `${origin}/assets/aistudio/NFC-Logo_d2c4d8d3.png`,
      image: ogImageUrl,
      slogan: 'STORE · FULFIL · DELIVER',
      telephone: '+254728639230',
      email: 'hello@nfc.co.ke',
      address: {
        '@type': 'PostalAddress',
        streetAddress: 'Enterprise Road, Industrial Area',
        addressLocality: 'Nairobi',
        addressRegion: 'Nairobi County',
        addressCountry: 'KE',
      },
      areaServed: {
        '@type': 'Country',
        name: 'Kenya',
      },
      contactPoint: [
        {
          '@type': 'ContactPoint',
          telephone: '+254728639230',
          email: 'hello@nfc.co.ke',
          contactType: 'customer service',
          areaServed: 'KE',
          availableLanguage: ['English', 'Swahili'],
        },
      ],
    },
    {
      '@type': ['LocalBusiness', 'CourierService'],
      '@id': `${origin}/#localbusiness`,
      name: SITE_NAME,
      url: origin,
      image: ogImageUrl,
      telephone: '+254728639230',
      email: 'hello@nfc.co.ke',
      priceRange: 'KES 400 - KES 12,000+',
      address: {
        '@type': 'PostalAddress',
        streetAddress: 'Enterprise Road, Industrial Area',
        addressLocality: 'Nairobi',
        addressRegion: 'Nairobi County',
        addressCountry: 'KE',
      },
      areaServed: {
        '@type': 'Country',
        name: 'Kenya',
      },
      hasOfferCatalog: {
        '@type': 'OfferCatalog',
        name: 'NFC Kenya 3PL & On-Demand Courier Services',
        itemListElement: VEHICLE_TARIFF_SUMMARY.map((v) => ({
          '@type': 'Offer',
          name: `${v.name} (First ${v.baseKm} km)`,
          description: `KSh ${v.baseRateKes.toLocaleString()} base rate for first ${v.baseKm} km, plus KSh ${v.extraPerKmKes}/km additional. Up to ${v.maxKg.toLocaleString()} kg payload.`,
          price: String(v.baseRateKes),
          priceCurrency: 'KES',
        })),
      },
    },
    {
      '@type': 'WebSite',
      '@id': `${origin}/#website`,
      url: origin,
      name: SITE_NAME,
      publisher: { '@id': `${origin}/#organization` },
      potentialAction: {
        '@type': 'SearchAction',
        target: `${origin}/track?code={search_term_string}`,
        'query-input': 'required name=search_term_string',
      },
    },
    {
      '@type': 'WebPage',
      '@id': `${canonicalUrl}#webpage`,
      url: canonicalUrl,
      name: entry.title,
      description: entry.description,
      isPartOf: { '@id': `${origin}/#website` },
      primaryImageOfPage: {
        '@type': 'ImageObject',
        url: ogImageUrl,
      },
    },
  ];

  if (entry.key !== 'home' && !entry.noindex) {
    const listItems: any[] = [
      {
        '@type': 'ListItem',
        position: 1,
        name: 'Home',
        item: `${origin}/`,
      },
    ];
    if (entry.parentBreadcrumb) {
      listItems.push({
        '@type': 'ListItem',
        position: 2,
        name: entry.parentBreadcrumb.name,
        item: `${origin}${entry.parentBreadcrumb.path}`,
      });
    }
    listItems.push({
      '@type': 'ListItem',
      position: listItems.length + 1,
      name: entry.breadcrumbName,
      item: canonicalUrl,
    });
    graph.push({
      '@type': 'BreadcrumbList',
      itemListElement: listItems,
    });
  }

  if (entry.serviceType) {
    graph.push({
      '@type': 'Service',
      serviceType: entry.serviceType,
      provider: { '@id': `${origin}/#organization` },
      areaServed: { '@type': 'Country', name: 'Kenya' },
      description: entry.description,
    });
  }

  if (entry.articleMeta) {
    graph.push({
      '@type': 'Article',
      headline: entry.articleMeta.headline,
      description: entry.articleMeta.description,
      articleSection: entry.articleMeta.section,
      datePublished: entry.articleMeta.datePublished,
      dateModified: entry.articleMeta.dateModified,
      image: [ogImageUrl],
      author: { '@id': `${origin}/#organization` },
      publisher: { '@id': `${origin}/#organization` },
      mainEntityOfPage: { '@id': `${canonicalUrl}#webpage` },
    });
  }

  if (entry.faqs && entry.faqs.length > 0) {
    graph.push({
      '@type': 'FAQPage',
      mainEntity: entry.faqs.map((faq) => ({
        '@type': 'Question',
        name: faq.q,
        acceptedAnswer: {
          '@type': 'Answer',
          text: faq.a,
        },
      })),
    });
  }

  return {
    '@context': 'https://schema.org',
    '@graph': graph,
  };
}

export function buildLlmsTxt(origin: string = DEFAULT_SITE_ORIGIN): string {
  const corridorLines = INTERNATIONAL_CORRIDORS.map(
    (c) => `- ${c.originName} to Kenya E-Commerce Fulfilment: ${origin}/sell-in-kenya/${c.slug}`
  ).join('\n');
  const articleLines = KNOWLEDGE_ARTICLES.map(
    (a) => `- ${a.title} (${a.category}): ${origin}/resources/${a.slug}`
  ).join('\n');

  return `# Nairobi Fulfilment Center (NFC)
> Store · Fulfil · Deliver — Nairobi's Premier E-Commerce Fulfilment Company Serving All 47 Counties Across Kenya. Central Nairobi 3PL Warehousing, Call-Centre Order Confirmation, On-Demand Courier Dispatch & Double-Entry COD Reconciliation.

- Official Domain: ${origin}
- Operational Hub: Enterprise Road, Industrial Area, Nairobi, Kenya (Delivering Across All 47 Kenyan Counties)
- Contact: +254 728 639 230 | hello@nfc.co.ke
- Full Technical & Guide Context: ${origin}/llms-full.txt

## Who NFC Serves
1. International E-Commerce Brands Entering Kenya: Merchants in China, Nigeria, Ghana, USA, UK, Russia, Ukraine, Tunisia, Morocco, Senegal, Benin, UAE, Europe & Asia shipping cleared inventory into Nairobi while NFC runs local receiving, GRN, storage, confirmation calls, pick & pack, delivery, COD collection & international remittances. (Merchants/brokers arrange freight, customs & duties separately.)
2. Existing Kenyan Merchants Switching Providers (/switch-to-nfc/): Kenyan e-commerce sellers migrating seamlessly from legacy 3PLs or unreliable couriers into NFC with parallel cutover, blind GRN unit counting, and verified M-Pesa/bank COD settlements.
3. On-Demand Courier Shippers in Kenya: B2B and B2C shippers booking instant Google Maps distance-calculated trips across 5 vehicle tiers.

## Core Operational Facts
- Six-Level Warehouse Addressing: Warehouse -> Zone -> Aisle -> Rack -> Shelf -> Bin with strict single-merchant tenant isolation.
- Confirmation-Gated Dispatch: Nairobi Call Centre verifies Kenyan buyer addresses, landmarks, and COD availability before stock leaves the warehouse.
- Double-Entry Segregated COD Ledger: Merchant funds are separated from NFC revenue; driver cash and M-Pesa handovers require Finance verification prior to settlement.
- Published On-Demand Courier Fleet Rates:
  - Motorbike: KSh 400 base (first 5 km) + KSh 45/km additional (up to 35 kg)
  - Delivery Van: KSh 2,500 base (first 20 km) + KSh 65/km additional (up to 1,000 kg)
  - 3-Tonne Truck: KSh 5,500 base (first 20 km) + KSh 80/km additional (up to 3,000 kg)
  - 5-Tonne Truck: KSh 8,500 base (first 20 km) + KSh 95/km additional (up to 5,000 kg)
  - 10-Tonne Truck: KSh 12,000 base (first 20 km) + KSh 105/km additional (up to 10,000 kg)

## Primary Acquisition & Service Pages
- Home & Benchmark Overview: ${origin}/
- International E-Commerce Fulfilment: ${origin}/international-ecommerce-fulfilment/
- Switch 3PL & Courier Provider in Kenya: ${origin}/switch-to-nfc/
- NFC Technology Platform: ${origin}/technology
- Integrations Directory (Honest Connector Statuses): ${origin}/integrations
- Book On-Demand Courier: ${origin}/book-courier
- Track Shipment: ${origin}/track
- 3PL Fulfilment Kenya: ${origin}/3pl-fulfilment-kenya
- Order Fulfilment Nairobi: ${origin}/order-fulfilment-nairobi
- Same-Day Courier Nairobi: ${origin}/same-day-courier-nairobi
- Nationwide Delivery Kenya (47 Counties): ${origin}/nationwide-delivery-kenya
- Shopify Fulfilment Kenya: ${origin}/shopify-fulfilment-kenya
- WooCommerce Fulfilment Kenya: ${origin}/woocommerce-fulfilment-kenya
- Warehousing & 3PL: ${origin}/warehousing
- Inventory Management: ${origin}/inventory-management
- COD & Merchant Settlements: ${origin}/cod-settlements
- Courier Services & Rates: ${origin}/courier-services
- Contact & Quote Intake: ${origin}/contact

## Country Corridor Guides
${corridorLines}

## Logistics Knowledge Centre (15 Playbooks)
- Knowledge Centre Index: ${origin}/resources
${articleLines}
`;
}

export function buildLlmsFullTxt(origin: string = DEFAULT_SITE_ORIGIN): string {
  const faqBlock = HOME_FAQS.map((f) => `### Q: ${f.q}\n${f.a}`).join('\n\n');
  return `${buildLlmsTxt(origin)}

## End-to-End 13-Stage Operational Chain
1. International inventory shipment (arranged by merchant / forwarder) OR parallel local stock transfer for switching Kenyan merchants
2. Cleared stock arrival at NFC Nairobi facility
3. Physical inspection & discrepancy logging
4. Official Goods Received Note (GRN) issuance
5. Barcode labelling & bin storage (Warehouse -> Zone -> Aisle -> Rack -> Shelf -> Bin)
6. Order ingestion via Idempotent REST API, CSV/Excel/Sheets, Shopify or WooCommerce
7. Nairobi Call Centre customer confirmation & landmark verification
8. Barcode Pick, Pack & Quality Control
9. Nairobi or 47-county intercity route dispatch
10. Last-mile delivery with OTP / signature Proof of Delivery (POD)
11. Cash & Safaricom M-Pesa COD collection & driver handover
12. Double-entry Finance verification & merchant fee accounting
13. Approved KES local payout or compliant international remittance

## Honest Integration Readiness Classifications
- LIVE: NFC Idempotent REST Order Ingestion API, CSV/Excel/Sheets Batch Import, Google Maps Route Distance & Geocoding, Segregated Double-Entry Finance Ledger.
- AVAILABLE FOR CONFIGURATION: Shopify Fulfilment Webhook Sync, WooCommerce REST Order & Inventory Sync, Google Sheets Automated Bridge, Bank Transfer / SWIFT Settlement Workflows.
- AWAITING CREDENTIALS: Safaricom M-Pesa Daraja STK/B2C Live Keys, Africa's Talking SMS Gateway, Meta WhatsApp Business Cloud API, SMTP Transactional Email.

## Frequently Asked Questions
${faqBlock}
`;
}
