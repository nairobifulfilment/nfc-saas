import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  BookOpen,
  Boxes,
  Check,
  ChevronDown,
  ChevronUp,
  Code2,
  Globe2,
  Headset,
  PackageCheck,
  RefreshCw,
  ShieldCheck,
  Truck,
  Wallet,
  Warehouse,
} from 'lucide-react';
import { ResilientImage } from '../components/BrandMark';
import { UberCourierHeroWidget, VehicleIcon } from '../components/CourierBookingComponents';
import { SeoHead } from '../components/SeoHead';
import { HOME_FAQS } from '../seo/routeMeta';
import { KNOWLEDGE_ARTICLES } from '../data/knowledgeArticles';

const PROCESS_STEPS = [
  'International Shipment or Kenya Stock Handover',
  'Nairobi Warehouse Receiving',
  'Carton & Unit Inspection',
  'Official Goods Received Note (GRN)',
  'Storage (Zone · Aisle · Rack · Shelf · Bin)',
  'Order Integration (API / Store / Batch)',
  'Customer Confirmation Call Centre',
  'Barcode Pick, Pack & QC',
  'Nairobi & 47-County Dispatch',
  'Last-Mile Delivery & OTP POD',
  'Cash & M-Pesa COD Collection',
  'Double-Entry Financial Reconciliation',
  'Local Settlement or Intl. Remittance',
];

const BENCHMARK_ROWS = [
  {
    capability: 'Pre-Dispatch COD Call Confirmation',
    nfc: 'Dedicated Nairobi Call Centre verifies buyer address, landmarks & COD readiness before stock leaves the shelf',
    legacy: 'Often optional or self-managed, increasing return-to-origin (RTO)',
    courierOnly: 'Not included — riders attempt unverified addresses',
  },
  {
    capability: 'COD Custody & Double-Entry Ledger',
    nfc: 'Segregated merchant payable accounts + verifiable KES M-Pesa, local bank & international wire trail',
    legacy: 'Periodic batch spreadsheets with opaque deductions',
    courierOnly: 'Basic parcel remittance without SKU/fulfilment fee ledger',
  },
  {
    capability: 'Transparent Courier Rates & Multi-Tier Fleet',
    nfc: 'Published live GPS rates from Motorbike (KSh 400 / 5km) up to Van, 3T, 5T & 10T commercial trucks',
    legacy: 'Custom quote-only pricing with no instant fleet booking',
    courierOnly: 'Standard parcel bikes only; no heavy 3T–10T trucks or 3PL',
  },
  {
    capability: 'Existing Kenya Merchant 3PL Switching',
    nfc: 'Zero-downtime parallel stock handover, rapid GRN barcoding & optional NFC truck stock transfer',
    legacy: 'Slow manual intake with storefront downtime',
    courierOnly: 'No warehousing or bin-level SKU storage',
  },
  {
    capability: 'Warehouse Storage & Returns Quarantine',
    nfc: 'Six-level Zone-Aisle-Rack-Shelf-Bin WMS + isolated quarantine grading before restocking returns',
    legacy: 'Mixed shelving with manual counts & delayed restock',
    courierOnly: 'No storage or graded reverse-logistics bay',
  },
  {
    capability: 'Tenant Isolation & Public Tracking Privacy',
    nfc: 'Strict single-merchant data isolation + public waybill status hiding buyer & merchant financials',
    legacy: 'Shared spreadsheets or limited portal visibility',
    courierOnly: 'Basic SMS status link',
  },
];

const COUNTRY_CORRIDORS = [
  { slug: 'china-to-kenya', label: 'China → Kenya', sub: 'Shenzhen, Guangzhou & Yiwu brands' },
  { slug: 'nigeria-to-kenya', label: 'Nigeria → Kenya', sub: 'Lagos & Abuja D2C sellers' },
  { slug: 'ghana-to-kenya', label: 'Ghana → Kenya', sub: 'Accra & West African exporters' },
  { slug: 'usa-to-kenya', label: 'USA → Kenya', sub: 'North American brands scaling East Africa' },
  { slug: 'uk-to-kenya', label: 'UK → Kenya', sub: 'British retail & beauty labels' },
  { slug: 'uae-to-kenya', label: 'UAE → Kenya', sub: 'Dubai & MENA wholesale hubs' },
];

export const HomePage: React.FC = () => {
  const [openFaq, setOpenFaq] = useState<number | null>(0);
  const [vehicleClasses, setVehicleClasses] = useState<any[]>([]);

  useEffect(() => {
    fetch('/api/public/vehicle-classes')
      .then((r) => (r.ok ? r.json() : { vehicleClasses: [] }))
      .then((d) => setVehicleClasses(d.vehicleClasses || []))
      .catch(() => undefined);
  }, []);

  const featuredGuides = KNOWLEDGE_ARTICLES.slice(0, 6);

  return (
    <div>
      <SeoHead routeKey="home" />

      {/* SECTION 1: HERO WITH WAREHOUSE BACKDROP, CAPABILITY STRIP & UBER-STYLE COURIER REQUEST */}
      <section className="relative bg-[#181818] text-white border-b border-neutral-800 overflow-hidden">
        <div className="absolute inset-0 pointer-events-none">
          <ResilientImage
            src="/assets/aistudio/Hero_828462ca.png"
            alt="Nairobi Fulfilment Center team scanning and preparing e-commerce parcels for dispatch"
            className="w-full h-full object-cover object-[center_22%] opacity-100"
            fallbackTitle="Nairobi Fulfilment Operations Hub"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-[#101010]/78 via-[#101010]/48 to-[#101010]/20" />
          <div className="absolute inset-0 bg-gradient-to-t from-[#101010]/75 via-transparent to-black/15" />
        </div>

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 pt-12 pb-10 lg:pt-16 lg:pb-12 space-y-10">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
            <div className="lg:col-span-7 space-y-6">
              <div className="flex items-center gap-3">
                <span className="h-[2px] w-7 bg-[#FCC002]" />
                <p className="text-[11px] font-mono font-semibold tracking-[0.16em] uppercase text-[#FCC002]">
                  NAIROBI&apos;S PREMIER FULFILMENT COMPANY · SERVING ALL 47 COUNTIES IN KENYA
                </p>
              </div>

              <h1 className="font-display font-bold text-4xl sm:text-5xl lg:text-[3.5rem] leading-[1.06] tracking-tight text-balance">
                Nairobi&apos;s Premier
                <br />
                Fulfilment Center
                <br />
                <span className="text-[#FCC002]">For All of Kenya.</span>
              </h1>

              <p className="text-base text-neutral-200 leading-relaxed max-w-xl">
                Local Fulfilment. Global Merchants. One Connected Operation. Operating from our central Nairobi 3PL hub
                to serve all 47 counties, NFC unifies bin-tracked warehousing, call-centre COD confirmation, instant
                on-demand courier booking, and double-entry M-Pesa &amp; international settlements.
              </p>

              <div className="flex flex-wrap items-center gap-3 pt-1">
                <Link
                  to="/international-ecommerce-fulfilment/"
                  className="inline-flex items-center gap-2 px-5 py-3.5 text-sm font-semibold bg-[#D58002] text-white rounded-md hover:bg-[#FCC002] hover:text-[#101010] transition-colors whitespace-nowrap shrink-0"
                >
                  <span>Start Selling in Kenya</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>
                <Link
                  to="/switch-to-nfc/"
                  className="inline-flex items-center gap-2 px-5 py-3.5 text-sm font-semibold border border-neutral-400 bg-black/45 text-white rounded-md hover:border-[#FCC002] hover:text-[#FCC002] transition-colors whitespace-nowrap shrink-0"
                >
                  Switch Provider to NFC
                </Link>
                <Link
                  to="/contact"
                  className="inline-flex items-center gap-2 px-5 py-3.5 text-sm font-semibold border border-neutral-700 bg-neutral-900/75 text-[#FCC002] rounded-md hover:border-[#FCC002] transition-colors whitespace-nowrap shrink-0"
                >
                  Get a Fulfilment Quote
                </Link>
              </div>

              <div className="flex items-center gap-2 text-xs text-neutral-200 pt-1">
                <ShieldCheck className="w-4 h-4 text-[#FCC002] shrink-0" />
                <span>
                  Central Nairobi warehousing &amp; call centre delivering from CBD to Mombasa, Kisumu, Nakuru, Eldoret
                  &amp; every county in Kenya.
                </span>
              </div>
            </div>

            <div className="lg:col-span-5">
              <UberCourierHeroWidget />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 border border-white/15 bg-[#101010]/65 backdrop-blur-md rounded-lg divide-y sm:divide-y-0 sm:divide-x divide-white/15">
            {[
              {
                icon: Warehouse,
                title: 'WAREHOUSING & INVENTORY',
                desc: 'Six-level Nairobi bin storage and real-time merchant portal balances.',
              },
              {
                icon: Boxes,
                title: 'PICK, PACK & DISPATCH',
                desc: 'Call-centre confirmed order preparation and barcode-verified QC.',
              },
              {
                icon: Wallet,
                title: 'COD & RECONCILIATION',
                desc: 'Segregated M-Pesa & cash ledger with verified local/FX settlement.',
              },
              {
                icon: Truck,
                title: 'LAST-MILE & FLEET',
                desc: 'Motorbikes (from KSh 400), vans & 3T–10T trucks with instant fare quotes.',
              },
            ].map((cap) => {
              const Icon = cap.icon;
              return (
                <div key={cap.title} className="p-5 space-y-2">
                  <Icon className="w-4 h-4 text-[#FCC002]" />
                  <p className="text-[11px] font-mono font-semibold tracking-wider text-[#FCC002]">{cap.title}</p>
                  <p className="text-xs text-neutral-300 leading-relaxed">{cap.desc}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* SECTION 2: INTERNATIONAL MERCHANT ACQUISITION */}
      <section className="bg-white py-20 border-b border-neutral-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 space-y-10">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
            <div className="lg:col-span-6 space-y-4">
              <p className="text-xs font-mono font-semibold uppercase tracking-wider text-[#A85F00]">
                YOUR GATEWAY TO THE KENYAN E-COMMERCE MARKET.
              </p>
              <h2 className="font-display font-bold text-3xl sm:text-4xl tracking-tight text-balance">
                SELL IN KENYA WITHOUT BUILDING YOUR OWN LOCAL LOGISTICS INFRASTRUCTURE.
              </h2>
              <p className="text-base text-neutral-600 leading-relaxed">
                International e-commerce sellers in China, Nigeria, Ghana, USA, UK, Russia, Ukraine, Tunisia, Morocco,
                Senegal, Benin, UAE, Europe, and Asia ship cleared stock into Nairobi while NFC runs receiving, GRN,
                call-centre confirmation, 47-county dispatch, COD collection, and verified remittance.
              </p>
              <p className="text-xs text-neutral-500 border-l-2 border-[#D58002] pl-3">
                Clear Boundary: International freight forwarding, customs clearance, import duties, and KEBS approvals
                are arranged by the merchant or licensed broker. Once cleared goods arrive in Nairobi, NFC manages
                local warehousing, fulfilment, delivery, COD collection, and settlement.
              </p>
              <div className="flex flex-wrap gap-3 pt-2">
                <Link
                  to="/international-ecommerce-fulfilment/"
                  className="inline-flex items-center gap-2 px-5 py-3 text-sm font-semibold bg-[#101010] text-white rounded-md hover:bg-[#D58002] transition-colors"
                >
                  <span>Apply as an International Merchant</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>
                <Link
                  to="/enter-kenya"
                  className="inline-flex items-center gap-1.5 px-4 py-3 text-sm font-semibold text-[#101010] hover:text-[#A85F00] transition-colors"
                >
                  <span>Market-Entry Architecture</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>
              </div>
            </div>

            <div className="lg:col-span-6 grid grid-cols-1 sm:grid-cols-2 gap-4">
              {COUNTRY_CORRIDORS.map((corridor) => (
                <Link
                  key={corridor.slug}
                  to={`/sell-in-kenya/${corridor.slug}`}
                  className="p-4 bg-[#F5F5F5] border border-neutral-200 rounded-lg hover:border-[#D58002] transition-colors flex flex-col justify-between gap-2"
                >
                  <div className="flex items-center justify-between">
                    <span className="font-display font-bold text-base text-[#101010]">{corridor.label}</span>
                    <Globe2 className="w-4 h-4 text-[#D58002]" />
                  </div>
                  <p className="text-xs text-neutral-600">{corridor.sub}</p>
                </Link>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 3: EXISTING KENYAN MERCHANT SWITCHING */}
      <section className="bg-[#FFFDF7] py-20 border-b border-neutral-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-6 space-y-5">
            <div className="inline-flex items-center gap-2 text-xs font-mono font-semibold uppercase tracking-wider text-[#A85F00]">
              <RefreshCw className="w-4 h-4" />
              <span>ZERO-DOWNTIME 3PL &amp; COURIER MIGRATION IN KENYA</span>
            </div>
            <h2 className="font-display font-bold text-3xl sm:text-4xl tracking-tight text-balance">
              ALREADY SELLING IN KENYA? SWITCH TO NFC.
            </h2>
            <p className="text-base text-neutral-600 leading-relaxed">
              Growing Kenyan merchants leave slow couriers, missing stock counts, unverified COD handovers, and zero
              warehouse accountability behind—without prematurely disconnecting active customer orders. NFC runs a
              structured parallel handover directly into Nairobi.
            </p>
            <div className="flex flex-wrap gap-3 pt-1">
              <Link
                to="/switch-to-nfc/"
                className="inline-flex items-center gap-2 px-5 py-3 text-sm font-semibold bg-[#D58002] text-white rounded-md hover:bg-[#101010] transition-colors"
              >
                <span>Explore Switch-to-NFC Migration</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
              <Link
                to="/3pl-fulfilment-kenya"
                className="inline-flex items-center gap-1.5 px-4 py-3 text-sm font-semibold border border-neutral-300 bg-white text-[#101010] rounded-md hover:border-[#101010] transition-colors"
              >
                <span>Compare Kenya 3PL Architecture</span>
              </Link>
            </div>
          </div>

          <div className="lg:col-span-6 grid grid-cols-1 sm:grid-cols-2 gap-4">
            {[
              {
                title: 'Parallel Handover With Zero Downtime',
                desc: 'Keep current orders moving while NFC receives, inspects, and barcodes your next stock tranche.',
              },
              {
                title: 'Same-Day Stock Relocation Option',
                desc: 'Deploy an NFC van or 3T commercial truck to move palletized or boxed inventory across Nairobi.',
              },
              {
                title: 'Pre-Dispatch Buyer Call Confirmation',
                desc: 'Lift successful COD delivery completion and avoid wasting dispatch fees on unreachable addresses.',
              },
              {
                title: 'Verified M-Pesa & Bank Settlements',
                desc: 'Eliminate opaque deductions with double-entry ledger reconciliation per order and delivery fee.',
              },
            ].map((item) => (
              <div key={item.title} className="bg-white p-5 border border-neutral-200 rounded-lg space-y-2">
                <h3 className="font-display font-bold text-sm text-[#101010]">{item.title}</h3>
                <p className="text-xs text-neutral-600 leading-relaxed">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* SECTION 4: COMPLETE 13-STEP OPERATIONAL CHAIN */}
      <section className="bg-[#F5F5F5] py-20 border-b border-neutral-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 space-y-10">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-end">
            <div className="lg:col-span-7 space-y-3">
              <p className="text-xs font-semibold uppercase tracking-wider text-[#A85F00]">
                End-to-End Operational Chain
              </p>
              <h2 className="font-display font-bold text-3xl sm:text-4xl tracking-tight text-balance">
                Every Stage From Nairobi Receiving to Reconciled Settlement.
              </h2>
            </div>
            <div className="lg:col-span-5 text-sm text-neutral-600">
              Both overseas shipments and migrating Kenyan inventories execute through one auditable,
              confirmation-gated workflow inside NFC.
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {PROCESS_STEPS.map((step, index) => (
              <div
                key={step}
                className="p-4 border border-neutral-200 rounded-md bg-white flex flex-col justify-between gap-3"
              >
                <span className="font-mono text-xs font-semibold text-[#D58002] tabular-nums">
                  STEP {String(index + 1).padStart(2, '0')}
                </span>
                <p className="text-sm font-semibold text-[#101010] leading-snug">{step}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* SECTION 5: WAREHOUSING & SIX-LEVEL INVENTORY CONTROL */}
      <section className="bg-white py-20 border-b border-neutral-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          <div className="lg:col-span-6 space-y-5">
            <p className="text-xs font-semibold uppercase tracking-wider text-[#A85F00]">
              Warehousing &amp; Six-Level WMS
            </p>
            <h2 className="font-display font-bold text-3xl tracking-tight text-balance">
              Strict Bin-Level Inventory Control in Nairobi.
            </h2>
            <p className="text-sm sm:text-base text-neutral-600 leading-relaxed">
              Every SKU entering our Industrial Area hub follows an auditable path from Advance Shipment Notice (ASN) to
              Goods Received Note (GRN) and six-level storage addressing: Warehouse → Zone → Aisle → Rack → Shelf → Bin.
            </p>
            <div className="grid grid-cols-2 gap-3 text-sm">
              {[
                'Zero negative-stock guarantees',
                'Isolated single-merchant inventory',
                'Blind receiving discrepancy checks',
                'Quarantine bay for graded returns',
              ].map((pt) => (
                <div key={pt} className="flex items-start gap-2 text-neutral-800">
                  <Check className="w-4 h-4 text-[#D58002] shrink-0 mt-0.5" />
                  <span>{pt}</span>
                </div>
              ))}
            </div>
            <div className="flex flex-wrap gap-5 pt-2">
              <Link
                to="/warehousing"
                className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#101010] hover:text-[#A85F00]"
              >
                Warehousing &amp; 3PL <ArrowRight className="w-4 h-4" />
              </Link>
              <Link
                to="/inventory-management"
                className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#A85F00] hover:text-[#101010]"
              >
                Inventory Management System <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>

          <div className="lg:col-span-6 grid grid-cols-2 gap-4">
            <div className="p-6 bg-[#F5F5F5] border border-neutral-200 rounded-lg space-y-2">
              <PackageCheck className="w-5 h-5 text-[#D58002]" />
              <h3 className="font-display font-bold text-base">ASN &amp; GRN Receiving</h3>
              <p className="text-xs text-neutral-600 leading-relaxed">
                Pre-registered cartons inspected, weighed, barcoded, and logged before sellable stock release.
              </p>
            </div>
            <div className="p-6 bg-[#F5F5F5] border border-neutral-200 rounded-lg space-y-2">
              <Boxes className="w-5 h-5 text-[#D58002]" />
              <h3 className="font-display font-bold text-base">Barcode Pick &amp; Pack</h3>
              <p className="text-xs text-neutral-600 leading-relaxed">
                Wave, batch, or single-order picking verified via barcode scan prior to protective carton sealing.
              </p>
            </div>
            <div className="p-6 bg-[#F5F5F5] border border-neutral-200 rounded-lg space-y-2">
              <ShieldCheck className="w-5 h-5 text-[#D58002]" />
              <h3 className="font-display font-bold text-base">Tenant Data Isolation</h3>
              <p className="text-xs text-neutral-600 leading-relaxed">
                Every merchant tenant views only their own stock movements, reservations, and dispatch milestones.
              </p>
            </div>
            <div className="p-6 bg-[#F5F5F5] border border-neutral-200 rounded-lg space-y-2">
              <RefreshCw className="w-5 h-5 text-[#D58002]" />
              <h3 className="font-display font-bold text-base">Returns Quarantine</h3>
              <p className="text-xs text-neutral-600 leading-relaxed">
                Failed COD deliveries are inspected and graded before restock or damage quarantine disposition.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 6: KENYAN CUSTOMER CONFIRMATION CALL CENTRE */}
      <section className="bg-[#101010] text-white py-20 border-b border-neutral-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          <div className="lg:col-span-6 space-y-5">
            <div className="inline-flex items-center gap-2 text-xs font-mono uppercase tracking-wider text-[#FCC002]">
              <Headset className="w-4 h-4" />
              <span>Nairobi Customer Confirmation Desk</span>
            </div>
            <h2 className="font-display font-bold text-3xl sm:text-4xl tracking-tight text-balance">
              Confirmation-Gated Dispatch Stops Unverified COD Failures.
            </h2>
            <p className="text-sm sm:text-base text-neutral-300 leading-relaxed">
              In Kenya, unconfirmed Cash on Delivery orders drain merchant margins through wasted rider mileage and high
              return-to-origin rates. NFC&apos;s Nairobi call centre contacts buyers to verify delivery estates,
              landmarks, phone reachability, and M-Pesa or cash readiness before stock leaves the shelf.
            </p>
            <div className="flex flex-wrap gap-4 pt-1">
              <Link
                to="/ecommerce-fulfilment"
                className="inline-flex items-center gap-2 px-5 py-3 text-sm font-semibold bg-[#D58002] text-white rounded-md hover:bg-[#FCC002] hover:text-[#101010] transition-colors"
              >
                Explore E-Commerce Fulfilment <ArrowRight className="w-4 h-4" />
              </Link>
              <Link
                to="/order-fulfilment-nairobi"
                className="inline-flex items-center gap-2 px-5 py-3 text-sm font-semibold border border-neutral-600 text-white rounded-md hover:border-[#FCC002] hover:text-[#FCC002] transition-colors"
              >
                Order Fulfilment Nairobi
              </Link>
            </div>
          </div>

          <div className="lg:col-span-6">
            <div className="aspect-[16/10] rounded-lg overflow-hidden border border-neutral-700 shadow-lg">
              <ResilientImage
                src="/assets/aistudio/WhatsApp_Image_2026-11-28_at_10.22.04_PM_87764a5f.jpeg"
                alt="Nairobi Fulfilment Center customer confirmation call centre specialists verifying Kenyan orders"
                className="w-full h-full object-cover object-top"
                fallbackTitle="Nairobi Call Centre Confirmation Desk"
              />
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 7: ON-DEMAND COURIER FLEET TARIFFS & 47-COUNTY CORRIDORS */}
      <section className="bg-white py-20 border-b border-neutral-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 space-y-10">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div className="space-y-2">
              <p className="text-xs font-semibold uppercase tracking-wider text-[#A85F00]">Standalone Courier Division</p>
              <h2 className="font-display font-bold text-3xl tracking-tight">
                On-Demand Courier &amp; Nationwide 47-County Delivery
              </h2>
              <p className="text-sm text-neutral-600 max-w-2xl">
                Transparent distance-based courier pricing from urgent motorbike parcels up to 10-tonne commercial
                freight across Nairobi and all 47 Kenyan counties.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-3">
              <Link
                to="/book-courier"
                className="px-4 py-2.5 text-xs font-semibold bg-[#D58002] text-white rounded-md hover:bg-[#101010] transition-colors whitespace-nowrap"
              >
                Book a Courier
              </Link>
              <Link
                to="/same-day-courier-nairobi"
                className="px-4 py-2.5 text-xs font-semibold border border-neutral-300 text-[#101010] rounded-md hover:border-[#101010] transition-colors whitespace-nowrap"
              >
                Same-Day Nairobi
              </Link>
              <Link
                to="/nationwide-delivery-kenya"
                className="px-4 py-2.5 text-xs font-semibold border border-neutral-300 text-[#101010] rounded-md hover:border-[#101010] transition-colors whitespace-nowrap"
              >
                Nationwide Delivery
              </Link>
            </div>
          </div>

          {vehicleClasses.length > 0 && (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
              {vehicleClasses.map((vc) => (
                <div
                  key={vc.class_code}
                  className="bg-[#F5F5F5] border border-neutral-200 rounded-lg p-5 flex flex-col justify-between space-y-4 hover:border-[#D58002] transition-colors"
                >
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="font-mono text-[11px] font-semibold text-[#A85F00]">{vc.class_code}</span>
                      <VehicleIcon code={vc.class_code} className="w-5 h-5 text-[#101010]" />
                    </div>
                    <h3 className="font-display font-bold text-base text-[#101010]">{vc.category_name}</h3>
                    <p className="text-xs text-neutral-600 leading-snug">{vc.description}</p>
                  </div>

                  <div className="border-t border-neutral-200 pt-3 space-y-1.5">
                    <div className="flex items-baseline justify-between">
                      <span className="text-[11px] text-neutral-500">1st {vc.base_distance_km} km</span>
                      <span className="font-mono font-bold text-base text-[#101010] tabular-nums">
                        KSh {Number(vc.base_rate_kes).toLocaleString()}
                      </span>
                    </div>
                    <div className="flex items-baseline justify-between text-xs">
                      <span className="text-neutral-500">Additional</span>
                      <span className="font-mono font-semibold text-[#A85F00] tabular-nums">
                        + KSh {Number(vc.extra_per_km_kes).toLocaleString()} / km
                      </span>
                    </div>
                    <Link
                      to={`/book-courier?vehicle=${encodeURIComponent(vc.class_code)}`}
                      className="mt-2 w-full inline-flex items-center justify-center gap-1.5 py-2 px-3 text-xs font-semibold bg-[#101010] text-white rounded hover:bg-[#D58002] transition-colors"
                    >
                      <span>Select {vc.class_code === 'MOTORBIKE' ? 'Rider' : vc.class_code}</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          )}

          <div className="bg-[#101010] text-white rounded-xl p-6 sm:p-8 border border-neutral-800 space-y-5">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
              <div>
                <p className="text-[11px] font-mono font-semibold uppercase tracking-wider text-[#FCC002]">
                  Dispatched From Nairobi · Serving All 47 Counties
                </p>
                <h3 className="font-display font-bold text-xl text-white mt-1">
                  Nationwide Kenya Delivery Corridors From One Nairobi Hub
                </h3>
              </div>
              <Link
                to="/book-courier"
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#FCC002] hover:underline whitespace-nowrap"
              >
                Calculate Live Route Fare <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 text-xs">
              {[
                {
                  region: 'Nairobi & Greater Metro',
                  window: 'Same-Day Express',
                  towns: 'CBD, Westlands, Kilimani, Industrial Area, JKIA, Thika, Kiambu, Ruiru, Syokimau, Ngong',
                },
                {
                  region: 'Coast Region Corridor',
                  window: 'Next-Day / Intercity',
                  towns: 'Mombasa, Kilifi, Malindi, Diani, Kwale, Voi & coastal retail hubs',
                },
                {
                  region: 'Rift Valley Corridor',
                  window: 'Next-Day / Intercity',
                  towns: 'Nakuru, Naivasha, Eldoret, Kericho, Kitale, Narok & Bomet',
                },
                {
                  region: 'Nyanza & Western Kenya',
                  window: 'Next-Day / Intercity',
                  towns: 'Kisumu, Kakamega, Kisii, Bungoma, Busia & Homabay',
                },
                {
                  region: 'Central & Mt. Kenya',
                  window: 'Same-Day / Next-Day',
                  towns: 'Nyeri, Nanyuki, Murang’a, Kirinyaga, Karatina & Embu',
                },
                {
                  region: 'Eastern & Northern Kenya',
                  window: 'Scheduled Trunking',
                  towns: 'Machakos, Kitui, Meru, Isiolo, Garissa, Marsabit & nationwide 47-county coverage',
                },
              ].map((corridor) => (
                <div key={corridor.region} className="bg-neutral-900/80 border border-neutral-800 rounded-lg p-4 space-y-1.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-display font-bold text-sm text-white">{corridor.region}</span>
                    <span className="font-mono text-[10px] text-[#FCC002] shrink-0">{corridor.window}</span>
                  </div>
                  <p className="text-neutral-400 leading-relaxed">{corridor.towns}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 8: DOUBLE-ENTRY COD & MERCHANT SETTLEMENTS */}
      <section className="bg-[#F5F5F5] py-20 border-b border-neutral-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 space-y-10">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div className="max-w-3xl space-y-3">
              <p className="text-xs font-semibold uppercase tracking-wider text-[#A85F00]">COD &amp; Cross-Border Treasury</p>
              <h2 className="font-display font-bold text-3xl sm:text-4xl tracking-tight text-balance">
                Sell Locally. Collect Locally. Settle in KES or Internationally.
              </h2>
              <p className="text-base text-neutral-600 leading-relaxed">
                Merchant funds stay segregated from NFC operating revenue using an append-only, double-entry ledger.
                Every statement records gross collections, logistics fees, conversion rates, and verifiable transfer
                references.
              </p>
            </div>
            <Link
              to="/cod-settlements"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#A85F00] hover:text-[#101010] whitespace-nowrap"
            >
              View COD Accounting Model <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="bg-white p-6 border border-neutral-200 rounded-lg space-y-2">
              <p className="text-xs font-mono text-[#16A34A] font-semibold">VERIFIED CORE CHANNELS</p>
              <h3 className="font-display font-bold text-lg">M-Pesa, Local Bank &amp; SWIFT Wire</h3>
              <p className="text-sm text-neutral-600">
                Safaricom M-Pesa Business payouts, Kenyan local bank transfers, and international SWIFT/IBAN wires
                following Finance reconciliation and KYC/AML verification.
              </p>
            </div>
            <div className="bg-white p-6 border border-neutral-200 rounded-lg space-y-2">
              <p className="text-xs font-mono text-[#D58002] font-semibold">CORRIDOR-APPROVAL ADAPTERS</p>
              <h3 className="font-display font-bold text-lg">Eversend, Alipay &amp; Western Union</h3>
              <p className="text-sm text-neutral-600">
                Regional payout corridors enabled per merchant jurisdiction once onboarding review and partner API
                credentials are approved.
              </p>
            </div>
            <div className="bg-white p-6 border border-neutral-200 rounded-lg space-y-2">
              <p className="text-xs font-mono text-[#C9232C] font-semibold">COMPLIANCE-GATED TREASURY</p>
              <h3 className="font-display font-bold text-lg">Sanctions &amp; Ledger Controls</h3>
              <p className="text-sm text-neutral-600">
                Sanctions screening and beneficiary ownership checks apply to every merchant payout without exceptions.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 9: MERCHANT TECHNOLOGY & OPERATIONS PLATFORM */}
      <section className="bg-white py-20 border-b border-neutral-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          <div className="lg:col-span-6 aspect-[16/10] rounded-lg overflow-hidden border border-neutral-200 shadow-sm">
            <ResilientImage
              src="/assets/aistudio/WhatsApp_Image_2026-11-28_at_10.22.03_PM_b4f90400.jpeg"
              alt="Nairobi Fulfilment Center supervisor reviewing live Operations Dashboard and warehouse fulfilment orders"
              className="w-full h-full object-cover object-top"
              fallbackTitle="Live Operations Dashboard & Warehouse Control"
            />
          </div>

          <div className="lg:col-span-6 space-y-5">
            <p className="text-xs font-semibold uppercase tracking-wider text-[#A85F00]">NFC Enterprise Platform</p>
            <h2 className="font-display font-bold text-3xl tracking-tight text-balance">
              Remote Operational Control Over Every Unit and Shilling.
            </h2>
            <p className="text-sm sm:text-base text-neutral-600 leading-relaxed">
              Your isolated Merchant Portal connects directly to NFC&apos;s warehouse scanning, Nairobi confirmation
              desk, rider Proof of Delivery, and COD finance ledgers in real time:
            </p>
            <div className="grid grid-cols-2 gap-3 text-sm">
              {[
                'Incoming ASNs & issued GRNs',
                'Available, reserved & damaged stock',
                'Confirmation call attempt logs',
                'Pick, pack & dispatch milestones',
                'OTP & signature Proof of Delivery',
                'COD collected vs pending handover',
                'Quarantined returns inspection',
                'Approved settlement statements',
              ].map((cap) => (
                <div key={cap} className="flex items-start gap-2 text-neutral-800">
                  <Check className="w-4 h-4 text-[#D58002] shrink-0 mt-0.5" />
                  <span>{cap}</span>
                </div>
              ))}
            </div>
            <div className="pt-1">
              <Link
                to="/technology"
                className="inline-flex items-center gap-2 px-5 py-3 text-sm font-semibold bg-[#101010] text-white rounded-md hover:bg-[#D58002] transition-colors"
              >
                <span>Explore NFC Technology Platform</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 10: STOREFRONT INTEGRATIONS & API ECOSYSTEM */}
      <section className="bg-[#F5F5F5] py-16 border-b border-neutral-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 flex flex-col lg:flex-row lg:items-center justify-between gap-8">
          <div className="space-y-2 max-w-2xl">
            <div className="inline-flex items-center gap-2 text-xs font-mono uppercase tracking-wider text-[#A85F00]">
              <Code2 className="w-4 h-4" />
              <span>Integrations &amp; Honest Connector Status</span>
            </div>
            <h2 className="font-display font-bold text-2xl sm:text-3xl tracking-tight">
              Connect Shopify, WooCommerce, Google Sheets or REST APIs.
            </h2>
            <p className="text-sm text-neutral-600 leading-relaxed">
              Explore NFC&apos;s complete connector directory specifying live production ingestion APIs, CSV/Sheets batch
              uploads, configurable Shopify/WooCommerce sync, and SMS/WhatsApp provider states without exaggeration.
            </p>
          </div>
          <div className="flex flex-wrap gap-3 shrink-0">
            <Link
              to="/integrations"
              className="inline-flex items-center gap-2 px-5 py-3 text-sm font-semibold bg-[#D58002] text-white rounded-md hover:bg-[#101010] transition-colors"
            >
              <span>View Integrations Directory</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
            <Link
              to="/shopify-fulfilment-kenya"
              className="inline-flex items-center gap-1.5 px-4 py-3 text-sm font-semibold bg-white border border-neutral-300 rounded-md hover:border-[#101010]"
            >
              Shopify Kenya
            </Link>
            <Link
              to="/woocommerce-fulfilment-kenya"
              className="inline-flex items-center gap-1.5 px-4 py-3 text-sm font-semibold bg-white border border-neutral-300 rounded-md hover:border-[#101010]"
            >
              WooCommerce Kenya
            </Link>
          </div>
        </div>
      </section>

      {/* SECTION 11: INDUSTRIES SERVED */}
      <section className="bg-white py-20 border-b border-neutral-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 space-y-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div className="max-w-2xl space-y-2">
              <p className="text-xs font-semibold uppercase tracking-wider text-[#A85F00]">Supported Product Verticals</p>
              <h2 className="font-display font-bold text-3xl tracking-tight">
                Industries Served Under Compliant Operations
              </h2>
              <p className="text-sm text-neutral-600">
                NFC handles lawful merchandise categories meeting Kenyan import, safety, and warehouse storage controls.
              </p>
            </div>
            <Link
              to="/industries"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#A85F00] hover:text-[#101010] whitespace-nowrap"
            >
              See Sector Packaging Rules <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
            {[
              'Fashion & Apparel',
              'Beauty & Cosmetics',
              'Health & Wellness',
              'Consumer Electronics',
              'Mobile & Tech Accessories',
              'Home & Lifestyle',
              'Packaged FMCG',
              'Books & Stationery',
              'B2B Wholesale',
              'Retail Distribution',
            ].map((ind) => (
              <div key={ind} className="bg-[#F5F5F5] border border-neutral-200 rounded-md p-4 text-sm font-medium text-[#101010]">
                {ind}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* SECTION 12: VERIFIED OPERATIONAL BENCHMARK COMPARISON */}
      <section className="bg-[#F5F5F5] py-20 border-b border-neutral-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 space-y-8">
          <div className="max-w-3xl space-y-2">
            <p className="text-xs font-semibold uppercase tracking-wider text-[#A85F00]">
              Kenya Fulfilment &amp; Courier Benchmark
            </p>
            <h2 className="font-display font-bold text-3xl tracking-tight">
              Why Growing Kenyan &amp; Global Brands Upgrade to NFC Infrastructure
            </h2>
            <p className="text-sm text-neutral-600 leading-relaxed">
              Merchants comparing Nairobi fulfilment centres and couriers switch to NFC when they outgrow unverified
              rider handoffs, fragmented spreadsheets, and hidden COD deductions.
            </p>
          </div>

          <div className="bg-white border border-neutral-200 rounded-lg overflow-hidden shadow-xs overflow-x-auto">
            <table className="w-full text-left border-collapse text-sm">
              <thead>
                <tr className="bg-[#101010] text-white text-xs uppercase tracking-wider font-mono">
                  <th scope="col" className="py-3.5 px-5">Operational Capability</th>
                  <th scope="col" className="py-3.5 px-5 text-[#FCC002]">Nairobi Fulfilment Center (NFC)</th>
                  <th scope="col" className="py-3.5 px-5 text-neutral-300">Typical Fragmented 3PL</th>
                  <th scope="col" className="py-3.5 px-5 text-neutral-300">Courier-Only Dispatch</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-neutral-200">
                {BENCHMARK_ROWS.map((row) => (
                  <tr key={row.capability} className="align-top hover:bg-[#FFFDF7]">
                    <th scope="row" className="py-4 px-5 font-semibold text-[#101010] min-w-[200px]">
                      {row.capability}
                    </th>
                    <td className="py-4 px-5 text-neutral-800 bg-[#FFF8EB]/50 font-medium min-w-[260px]">
                      <div className="flex items-start gap-2">
                        <Check className="w-4 h-4 text-[#16A34A] shrink-0 mt-0.5" />
                        <span>{row.nfc}</span>
                      </div>
                    </td>
                    <td className="py-4 px-5 text-neutral-600 min-w-[210px]">{row.legacy}</td>
                    <td className="py-4 px-5 text-neutral-600 min-w-[210px]">{row.courierOnly}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      {/* SECTION 13: FEATURED KNOWLEDGE CENTRE GUIDES */}
      <section className="bg-white py-20 border-b border-neutral-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 space-y-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div className="space-y-2">
              <div className="inline-flex items-center gap-2 text-xs font-mono uppercase tracking-wider text-[#A85F00]">
                <BookOpen className="w-4 h-4" />
                <span>Kenya Logistics Knowledge Centre</span>
              </div>
              <h2 className="font-display font-bold text-3xl tracking-tight">
                Practical Guides for Kenyan &amp; International Merchants
              </h2>
            </div>
            <Link
              to="/resources"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#A85F00] hover:text-[#101010] whitespace-nowrap"
            >
              Browse All 15 Guides <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {featuredGuides.map((article) => (
              <Link
                key={article.slug}
                to={`/resources/${article.slug}`}
                className="bg-[#F5F5F5] border border-neutral-200 rounded-lg p-6 flex flex-col justify-between space-y-4 hover:border-[#D58002] transition-colors"
              >
                <div className="space-y-2">
                  <p className="text-[11px] font-mono font-semibold uppercase tracking-wider text-[#A85F00]">
                    {article.category} · {article.readMinutes} min read
                  </p>
                  <h3 className="font-display font-bold text-lg text-[#101010] leading-snug">{article.title}</h3>
                  <p className="text-xs text-neutral-600 leading-relaxed">{article.summary}</p>
                </div>
                <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#101010]">
                  Read Guide <ArrowRight className="w-3.5 h-3.5" />
                </span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* SECTION 14: FAQS */}
      <section className="bg-[#F5F5F5] py-20 border-b border-neutral-200">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 space-y-8">
          <div className="space-y-2">
            <p className="text-xs font-semibold uppercase tracking-wider text-[#A85F00]">Operational Questions</p>
            <h2 className="font-display font-bold text-3xl tracking-tight">Frequently Asked Questions</h2>
          </div>

          <div className="divide-y divide-neutral-200 border-y border-neutral-200 bg-white rounded-lg px-6">
            {HOME_FAQS.map((item, i) => {
              const isOpen = openFaq === i;
              return (
                <div key={item.q} className="py-4">
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    onClick={() => setOpenFaq(isOpen ? null : i)}
                    className="w-full flex items-center justify-between gap-4 text-left py-1"
                  >
                    <span className="font-display font-semibold text-base text-[#101010]">{item.q}</span>
                    {isOpen ? (
                      <ChevronUp className="w-4 h-4 text-neutral-500 shrink-0" />
                    ) : (
                      <ChevronDown className="w-4 h-4 text-neutral-500 shrink-0" />
                    )}
                  </button>
                  <p className={`mt-3 text-sm text-neutral-600 leading-relaxed ${isOpen ? 'block' : 'hidden'}`}>
                    {item.a}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* SECTION 15: FINAL CONVERSION */}
      <section className="bg-[#101010] text-white py-20">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 text-center space-y-6">
          <div className="inline-flex items-center gap-2 text-xs font-mono text-[#FCC002]">
            <ShieldCheck className="w-4 h-4" />
            NAIROBI FULFILMENT CENTER · STORE · FULFIL · DELIVER
          </div>
          <h2 className="font-display font-bold text-3xl sm:text-5xl tracking-tight text-balance">
            Ready to Launch in Kenya or Switch Providers?
          </h2>
          <p className="text-base text-neutral-300 max-w-2xl mx-auto">
            Whether entering Kenya from overseas, migrating an established Kenyan store from your current 3PL, or
            booking immediate courier capacity from Nairobi to all 47 counties, start directly with NFC.
          </p>
          <div className="pt-2 flex flex-wrap items-center justify-center gap-3">
            <Link
              to="/international-ecommerce-fulfilment/"
              className="inline-flex items-center gap-2 px-7 py-4 text-sm font-semibold bg-[#D58002] text-white rounded-md hover:bg-[#FCC002] hover:text-[#101010] transition-colors"
            >
              Start Selling in Kenya
              <ArrowRight className="w-4 h-4" />
            </Link>
            <Link
              to="/switch-to-nfc/"
              className="inline-flex items-center gap-2 px-7 py-4 text-sm font-semibold border border-neutral-500 text-white rounded-md hover:border-[#FCC002] hover:text-[#FCC002] transition-colors"
            >
              Switch Existing Kenya Store to NFC
              <ArrowRight className="w-4 h-4" />
            </Link>
            <Link
              to="/book-courier"
              className="inline-flex items-center gap-2 px-6 py-4 text-sm font-semibold border border-neutral-700 text-[#FCC002] rounded-md hover:border-[#FCC002] transition-colors"
            >
              Book On-Demand Courier
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
};
