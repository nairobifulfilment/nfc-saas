import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  BarChart3,
  Boxes,
  ChevronRight,
  ClipboardList,
  Headset,
  Layers,
  PackageCheck,
  RotateCcw,
  ShieldCheck,
  Smartphone,
  Truck,
  Wallet,
} from 'lucide-react';
import { ResilientImage } from '../components/BrandMark';
import { SeoHead } from '../components/SeoHead';

const PLATFORM_CAPABILITIES = [
  {
    id: 'merchant-dashboard',
    icon: BarChart3,
    moduleName: '01. Merchant Operations Dashboard',
    audience: 'Merchant Portal (/merchant)',
    summary:
      'Isolated single-tenant executive view showing sellable stock availability, confirmation queue progress, dispatch status distribution, and reconciled COD balances.',
    controls: [
      'Zero cross-merchant data visibility verified at SQL & API layers',
      'Real-time status breakdown across Imported, Confirmed, Packed, Dispatched & Delivered',
      'Dedicated alerts for low SKU thresholds and discrepancy notes',
    ],
  },
  {
    id: 'live-inventory',
    icon: Boxes,
    moduleName: '02. Live Inventory & Movement Ledger',
    audience: 'WMS & Merchant Portal',
    summary:
      'Every unit is partitioned explicitly into Available, Reserved, Picked, In-Transit, Quarantined, Damaged, and Returned buckets across six location tiers.',
    controls: [
      'Warehouse → Zone → Aisle → Rack → Shelf → Bin hierarchy',
      'Transactional reservations block negative-stock overselling automatically',
      'Append-only inventory movement ledger logs every delta with reason codes',
    ],
  },
  {
    id: 'receiving-grn',
    icon: PackageCheck,
    moduleName: '03. Goods Receiving & Official GRN Issuance',
    audience: 'Inbound Dock & Merchants',
    summary:
      'Merchants book Advance Shipment Notices (ASNs) for air/sea freight or local stock migrations; warehouse receivers inspect cartons and generate verifiable GRNs.',
    controls: [
      'Logs expected vs. received vs. damaged unit quantities per SKU line',
      'Generates unique GRN number linked directly to merchant inventory put-away',
      'Records discrepancy notes permanently inside the portal for full transparency',
    ],
  },
  {
    id: 'oms-callcentre',
    icon: Headset,
    moduleName: '04. Order Management & Call-Centre Confirmation',
    audience: 'OMS & Nairobi Call Centre',
    summary:
      'Idempotent order intake feeds NFC’s Kenyan buyer confirmation desk before stock is picked—capturing accurate landmarks, callbacks, and COD readiness.',
    controls: [
      'Duplicate-blocking on external_order_id + merchant_id',
      'Call disposition outcomes: Confirmed, Callback Scheduled, Unreachable, Cancelled',
      'Buyer landmark edits sync directly onto rider dispatch manifests',
    ],
  },
  {
    id: 'picking-packing',
    icon: ClipboardList,
    moduleName: '05. Picking, Packing QC & Route Dispatch',
    audience: 'Warehouse & Dispatch Ops',
    summary:
      'Supports single-order, batch, and wave picking with barcode QC, carton weight logging, label generation, and five-tier vehicle assignment.',
    controls: [
      'Separates Motorbike, Van, 3T, 5T, and 10T fleet capacity cleanly',
      'Computes GPS distance-based delivery fees transparently on standalone trips',
      'Generates waybill codes and public tracking milestones without leaking buyer PII',
    ],
  },
  {
    id: 'pod-cod-ledger',
    icon: Wallet,
    moduleName: '06. Driver POD, COD Verification & Double-Entry Ledger',
    audience: 'Driver App & NFC Finance',
    summary:
      'Drivers capture OTP and digital signature Proof of Delivery plus cash/M-Pesa receipts; Finance verifies handover before crediting segregated merchant accounts.',
    controls: [
      'Drivers cannot edit expected COD fees or erase collection logs',
      'Strict segregation between Merchant Payable accounts and NFC revenue',
      'Settlement statements record KES gross, fees, FX rates & transfer references',
    ],
  },
  {
    id: 'returns-reports',
    icon: RotateCcw,
    moduleName: '07. Quarantined Returns & Settlement Statements',
    audience: 'Returns Desk & Audit',
    summary:
      'Failed deliveries enter physical quarantine for inspection grading prior to restock, paired with downloadable operational and settlement reporting.',
    controls: [
      'Inspection dispositions: RESTOCK, QUARANTINE_HOLD, DAMAGED_WRITE_OFF',
      'No unverified returned item can contaminate active pick bins',
      'Granular role-based access control across 21 operational roles + immutable audit logs',
    ],
  },
];

export const TechnologyPage: React.FC = () => {
  const [selectedId, setSelectedId] = useState(PLATFORM_CAPABILITIES[0].id);
  const activeCap = PLATFORM_CAPABILITIES.find((c) => c.id === selectedId) || PLATFORM_CAPABILITIES[0];

  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  return (
    <div className="bg-white">
      <SeoHead routeKey="technology" />

      {/* HERO */}
      <section className="bg-[#101010] text-white py-16 border-b border-neutral-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-7 space-y-5">
            <nav aria-label="Breadcrumb" className="flex items-center gap-1.5 text-xs text-neutral-400">
              <Link to="/" className="hover:text-[#FCC002] transition-colors">
                Home
              </Link>
              <ChevronRight className="w-3.5 h-3.5" />
              <span className="text-[#FCC002] font-medium">Merchant Technology Platform</span>
            </nav>

            <p className="text-xs font-mono uppercase tracking-wider text-[#FCC002]">
              End-to-End Fulfilment OS · Built for Transparency
            </p>
            <h1 className="font-display font-bold text-3xl sm:text-5xl tracking-tight text-balance">
              One Connected Fulfilment &amp; Financial Ledger Platform.
            </h1>
            <p className="text-base text-neutral-300 leading-relaxed max-w-2xl">
              Inspect how NFC connects Nairobi warehouse receiving, GRNs, six-level bin inventory, call-centre COD
              confirmation, driver Proof of Delivery, quarantined returns, and double-entry merchant settlement statements.
            </p>
            <div className="flex flex-wrap items-center gap-3 pt-1">
              <Link
                to="/international-ecommerce-fulfilment/"
                className="inline-flex items-center gap-2 px-5 py-3 text-sm font-semibold bg-[#D58002] text-white rounded-md hover:bg-[#FCC002] hover:text-[#101010] transition-colors"
              >
                <span>Request Merchant Portal Access</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
              <Link
                to="/integrations"
                className="inline-flex items-center gap-2 px-5 py-3 text-sm font-semibold border border-neutral-600 text-white rounded-md hover:border-[#FCC002] hover:text-[#FCC002] transition-colors"
              >
                Explore Integration Directory
              </Link>
            </div>
          </div>

          <div className="lg:col-span-5 aspect-[16/10] rounded-lg overflow-hidden border border-neutral-700 shadow-lg">
            <ResilientImage
              src="/assets/aistudio/WhatsApp_Image_2026-11-28_at_10.22.03_PM_b4f90400.jpeg"
              alt="NFC Nairobi operations lead inspecting real-time order metrics and warehouse fulfilment status"
              className="w-full h-full object-cover object-top"
              fallbackTitle="NFC Operations Dashboard"
            />
          </div>
        </div>
      </section>

      {/* INTERACTIVE ARCHITECTURE EXPLORER */}
      <section className="py-16 bg-[#F5F5F5] border-b border-neutral-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 space-y-8">
          <div className="max-w-3xl space-y-2">
            <p className="text-xs font-mono font-semibold uppercase tracking-wider text-[#A85F00]">
              Interactive Platform Inspection
            </p>
            <h2 className="font-display font-bold text-3xl tracking-tight text-[#101010]">
              Inspect Every Operational Module Behind NFC Fulfilment
            </h2>
            <p className="text-sm text-neutral-600">
              Select an operational module below to examine its database controls, merchant visibility, and audit rules.
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            <div className="lg:col-span-5 space-y-2">
              {PLATFORM_CAPABILITIES.map((cap) => {
                const Icon = cap.icon;
                const active = cap.id === selectedId;
                return (
                  <button
                    key={cap.id}
                    type="button"
                    onClick={() => setSelectedId(cap.id)}
                    className={`w-full text-left p-4 rounded-lg border transition-colors flex items-center gap-3.5 ${
                      active
                        ? 'bg-[#101010] text-white border-[#101010]'
                        : 'bg-white text-[#101010] border-neutral-200 hover:border-[#D58002]'
                    }`}
                  >
                    <Icon className={`w-5 h-5 shrink-0 ${active ? 'text-[#FCC002]' : 'text-[#D58002]'}`} />
                    <div className="min-w-0">
                      <p className="font-display font-bold text-sm">{cap.moduleName}</p>
                      <p className={`text-xs ${active ? 'text-neutral-300' : 'text-neutral-500'}`}>{cap.audience}</p>
                    </div>
                  </button>
                );
              })}
            </div>

            <div className="lg:col-span-7 bg-white border border-neutral-200 rounded-xl p-7 space-y-6">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-neutral-200 pb-4">
                <div>
                  <p className="text-xs font-mono font-semibold uppercase text-[#A85F00]">{activeCap.audience}</p>
                  <h3 className="font-display font-bold text-2xl text-[#101010] mt-0.5">{activeCap.moduleName}</h3>
                </div>
                <span className="text-xs font-mono text-[#16A34A] font-semibold">Production Control Active</span>
              </div>

              <p className="text-sm sm:text-base text-neutral-700 leading-relaxed">{activeCap.summary}</p>

              <div className="space-y-3">
                <p className="text-xs font-mono font-semibold uppercase tracking-wider text-neutral-500">
                  Enforced System Controls
                </p>
                <div className="space-y-2.5">
                  {activeCap.controls.map((ctrl) => (
                    <div key={ctrl} className="p-3.5 bg-[#F5F5F5] border border-neutral-200 rounded-lg text-sm text-neutral-800 flex items-start gap-2.5">
                      <ShieldCheck className="w-4 h-4 text-[#D58002] shrink-0 mt-0.5" />
                      <span>{ctrl}</span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="border-t border-neutral-200 pt-5 flex flex-wrap items-center justify-between gap-4">
                <p className="text-xs text-neutral-500">
                  Merchants see isolated real-time inventory, GRNs, orders, PODs &amp; settlements via <code>/merchant</code>.
                </p>
                <Link
                  to="/switch-to-nfc/"
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#A85F00] hover:text-[#101010]"
                >
                  <span>Migrate Stock Into NFC Platform</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* REAL OPERATION PHOTO GALLERY & ROLE SURFACES */}
      <section className="py-16 bg-white border-b border-neutral-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 space-y-10">
          <div className="max-w-3xl space-y-2">
            <p className="text-xs font-mono font-semibold uppercase tracking-wider text-[#A85F00]">
              Dedicated Role Surfaces
            </p>
            <h2 className="font-display font-bold text-3xl tracking-tight text-[#101010]">
              Three Purpose-Built Portals Under One Governance Model
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="border border-neutral-200 rounded-xl overflow-hidden flex flex-col">
              <div className="aspect-[16/10] bg-neutral-100">
                <ResilientImage
                  src="/assets/aistudio/Hero_828462ca.png"
                  alt="Nairobi Fulfilment Center warehouse team scanning parcels for pick and pack"
                  className="w-full h-full object-cover object-top"
                  fallbackTitle="Warehouse & Merchant Control"
                />
              </div>
              <div className="p-6 space-y-2 flex-1">
                <div className="flex items-center gap-2 text-[#A85F00]">
                  <Layers className="w-4 h-4" />
                  <span className="text-xs font-mono font-semibold uppercase">Merchant Portal</span>
                </div>
                <h3 className="font-display font-bold text-lg text-[#101010]">Remote Store &amp; Stock Control</h3>
                <p className="text-sm text-neutral-600 leading-relaxed">
                  Track incoming ASNs, GRN confirmations, bin balances, order statuses, COD ledgers, and settlement
                  statements cleanly from anywhere in the world.
                </p>
              </div>
            </div>

            <div className="border border-neutral-200 rounded-xl overflow-hidden flex flex-col">
              <div className="aspect-[16/10] bg-neutral-100">
                <ResilientImage
                  src="/assets/aistudio/WhatsApp_Image_2026-11-28_at_10.22.04_PM_87764a5f.jpeg"
                  alt="NFC Nairobi confirmation call centre verifying buyer delivery landmarks"
                  className="w-full h-full object-cover object-top"
                  fallbackTitle="Confirmation Desk & Ops Platform"
                />
              </div>
              <div className="p-6 space-y-2 flex-1">
                <div className="flex items-center gap-2 text-[#A85F00]">
                  <Headset className="w-4 h-4" />
                  <span className="text-xs font-mono font-semibold uppercase">Admin &amp; Call Centre Console</span>
                </div>
                <h3 className="font-display font-bold text-lg text-[#101010]">14-Module Enterprise Operations</h3>
                <p className="text-sm text-neutral-600 leading-relaxed">
                  CRM, KYC/KYB, Call Centre 360, WMS receiving, OMS wave picking, Fleet dispatch, double-entry COD, and
                  audited returns inspection.
                </p>
              </div>
            </div>

            <div className="border border-neutral-200 rounded-xl overflow-hidden flex flex-col">
              <div className="aspect-[16/10] bg-neutral-100">
                <ResilientImage
                  src="/assets/aistudio/WhatsApp_Image_2026-11-28_at_10.22.03_PM_b4f90400.jpeg"
                  alt="NFC operations coordinator monitoring dispatch metrics and fleet performance"
                  className="w-full h-full object-cover object-top"
                  fallbackTitle="Driver App & Courier Dispatch"
                />
              </div>
              <div className="p-6 space-y-2 flex-1">
                <div className="flex items-center gap-2 text-[#A85F00]">
                  <Smartphone className="w-4 h-4" />
                  <span className="text-xs font-mono font-semibold uppercase">Driver &amp; Rider Mobile App</span>
                </div>
                <h3 className="font-display font-bold text-lg text-[#101010]">Tamper-Resistant POD &amp; COD Capture</h3>
                <p className="text-sm text-neutral-600 leading-relaxed">
                  Riders and truck drivers view assigned runsheets, capture recipient OTP &amp; signatures, record M-Pesa
                  references, and log failed-delivery reason codes.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* FINAL CONVERSION */}
      <section className="py-14 bg-[#101010] text-white">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div className="space-y-2">
            <p className="text-xs font-mono text-[#FCC002] uppercase tracking-wider">Ready to Onboard?</p>
            <h2 className="font-display font-bold text-2xl sm:text-3xl">
              Switch Your Kenyan Operation or Launch From Abroad on NFC.
            </h2>
          </div>
          <div className="flex flex-wrap gap-3 shrink-0">
            <Link
              to="/switch-to-nfc/"
              className="px-5 py-3 text-sm font-semibold bg-[#D58002] text-white rounded-md hover:bg-[#FCC002] hover:text-[#101010] transition-colors"
            >
              Switch to NFC
            </Link>
            <Link
              to="/book-courier"
              className="inline-flex items-center gap-1.5 px-5 py-3 text-sm font-semibold border border-neutral-600 text-white rounded-md hover:border-[#FCC002] hover:text-[#FCC002] transition-colors"
            >
              <Truck className="w-4 h-4" />
              <span>Book Courier</span>
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
};
