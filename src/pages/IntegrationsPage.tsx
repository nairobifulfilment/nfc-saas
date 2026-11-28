import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, CheckCircle2, ChevronRight, Code2, Globe2, Layers, ShieldCheck, Webhook } from 'lucide-react';
import { ResilientImage } from '../components/BrandMark';
import { SeoHead } from '../components/SeoHead';

type IntegrationStatus =
  | 'LIVE'
  | 'AVAILABLE FOR CONFIGURATION'
  | 'AWAITING CREDENTIALS'
  | 'UNDER DEVELOPMENT';

interface IntegrationDirectoryItem {
  name: string;
  category: 'Order Ingestion' | 'Storefronts' | 'Payments & Payouts' | 'Messaging & Maps' | 'Logistics & ERP';
  status: IntegrationStatus;
  summary: string;
  verificationNote: string;
  docsHref?: string;
}

const INTEGRATION_ITEMS: IntegrationDirectoryItem[] = [
  {
    name: 'NFC Idempotent REST Order Ingestion API',
    category: 'Order Ingestion',
    status: 'LIVE',
    summary:
      'Submit single or batch Kenyan fulfilment orders using merchant-scoped idempotency keys that block duplicate picks and enforce zero negative stock.',
    verificationNote: 'End-to-end tested in production OMS with transactional stock reservation.',
    docsHref: '/technology',
  },
  {
    name: 'CSV / Excel & Google Sheets Batch Order Import',
    category: 'Order Ingestion',
    status: 'LIVE',
    summary:
      'Upload bulk daily orders directly inside the NFC Merchant Portal with instant validation for +254 buyer phones, SKUs, COD figures, and zones.',
    verificationNote: 'Immediately operational for every newly activated merchant tenant.',
    docsHref: '/technology',
  },
  {
    name: 'GPS Courier Quote & Booking Dispatch Engine',
    category: 'Logistics & ERP',
    status: 'LIVE',
    summary:
      'Live distance-based fare calculation across Motorbike (from KSh 400), Delivery Van (KSh 2,500), 3T, 5T, and 10T vehicles synced to waybill generation.',
    verificationNote: 'Operational on /book-courier with coordinate-estimate fallback and full waybill output.',
    docsHref: '/book-courier',
  },
  {
    name: 'Driver POD (OTP + Signature) & COD Capture App',
    category: 'Logistics & ERP',
    status: 'LIVE',
    summary:
      'Mobile runsheet app recording recipient OTP verification, delivery timestamp, cash/M-Pesa references, and tamper-locked expected COD amounts.',
    verificationNote: 'Production workflow wired directly to Finance handover queues.',
    docsHref: '/technology',
  },
  {
    name: 'Double-Entry Segregated Merchant Ledger Engine',
    category: 'Payments & Payouts',
    status: 'LIVE',
    summary:
      'Append-only ledger isolating merchant payable balances from NFC service fees with itemized KES settlement statements.',
    verificationNote: 'Verified end-to-end across order delivery, return reversal, and remittance close.',
    docsHref: '/cod-settlements',
  },
  {
    name: 'Shopify Storefront Connector (Orders, SKUs & Fulfilment Sync)',
    category: 'Storefronts',
    status: 'AVAILABLE FOR CONFIGURATION',
    summary:
      'Maps Shopify SKU codes to Nairobi bin stock, ingests paid or COD checkout orders into the confirmation queue, and syncs waybill statuses back.',
    verificationNote: 'Activates per merchant once Shopify store token and SKU mapping test complete.',
    docsHref: '/shopify-fulfilment-kenya',
  },
  {
    name: 'WooCommerce WordPress Plugin / REST Webhook Connector',
    category: 'Storefronts',
    status: 'AVAILABLE FOR CONFIGURATION',
    summary:
      'Pushes WooCommerce checkout orders directly to NFC with webhook retry protection and bidirectional stock synchronization.',
    verificationNote: 'Configurable inside Merchant Integration Settings using scoped store keys.',
    docsHref: '/woocommerce-fulfilment-kenya',
  },
  {
    name: 'Custom Storefront Webhooks (Delivered / Failed / Returned Events)',
    category: 'Storefronts',
    status: 'AVAILABLE FOR CONFIGURATION',
    summary:
      'Retryable outbound webhook events notify external CRMs or headless stores of dispatch, delivery POD, and return inspection milestones.',
    verificationNote: 'Ready for URL binding and payload verification per merchant tenant.',
  },
  {
    name: 'M-Pesa Business & Kenyan Bank Settlement Transfers',
    category: 'Payments & Payouts',
    status: 'AVAILABLE FOR CONFIGURATION',
    summary:
      'Direct KES settlement disbursement workflow into verified merchant M-Pesa tills, paybills, or Kenyan commercial bank accounts after Finance approval.',
    verificationNote: 'Activated per merchant upon KYC/KYB beneficiary verification.',
    docsHref: '/cod-settlements',
  },
  {
    name: 'International Wire (SWIFT / IBAN) Remittance Workflow',
    category: 'Payments & Payouts',
    status: 'AVAILABLE FOR CONFIGURATION',
    summary:
      'Scheduled cross-border settlement recording gross KES collected, itemized fees, applied FX conversion rate, and wire transfer reference.',
    verificationNote: 'Requires approved international beneficiary KYC and commercial SLA sign-off.',
    docsHref: '/cod-settlements',
  },
  {
    name: 'Google Maps Platform Autocomplete & Live Driving Distance',
    category: 'Messaging & Maps',
    status: 'AWAITING CREDENTIALS',
    summary:
      'Enhanced Google Places address resolution and Google Distance Matrix routing inside the courier booking flow.',
    verificationNote: 'Environment key slot prepared (VITE_GOOGLE_MAPS_API_KEY); OSRM/coordinate fallback operates live.',
    docsHref: '/book-courier',
  },
  {
    name: 'Safaricom M-Pesa Daraja STK Push & Automated C2B Reconciliation',
    category: 'Payments & Payouts',
    status: 'AWAITING CREDENTIALS',
    summary:
      'Automated M-Pesa prompt initiation and automated C2B payment verification matching rider handovers without manual reference typing.',
    verificationNote: 'Adapter architecture ready; awaits production Safaricom Daraja merchant API credentials.',
  },
  {
    name: 'Africa’s Talking SMS Notification Gateway',
    category: 'Messaging & Maps',
    status: 'AWAITING CREDENTIALS',
    summary:
      'Automated Kenyan buyer OTP delivery alerts, dispatch notifications, and merchant settlement SMS confirmations.',
    verificationNote: 'Trigger templates active in admin engine; awaits AFRICASTALKING_API_KEY configuration.',
  },
  {
    name: 'Meta WhatsApp Business Cloud API & Production SMTP Mailer',
    category: 'Messaging & Maps',
    status: 'AWAITING CREDENTIALS',
    summary:
      'Rich WhatsApp order confirmation prompts and automated email settlement PDF/CSV notifications.',
    verificationNote: 'Awaits META_WA_TOKEN and SMTP server credentials in environment configuration.',
  },
  {
    name: 'Eversend, Alipay & Western Union Payout Adapters',
    category: 'Payments & Payouts',
    status: 'AWAITING CREDENTIALS',
    summary:
      'Alternative remittance payout adapters strictly gated by merchant jurisdiction compliance and live partner credentials.',
    verificationNote: 'Remains disabled per beneficiary until lawful provider approval and API keys activate.',
  },
  {
    name: 'Direct ERP / Accounting Export (QuickBooks / Xero Ledger Bridge)',
    category: 'Logistics & ERP',
    status: 'UNDER DEVELOPMENT',
    summary:
      'Scheduled automated journal push of double-entry merchant COGS, fulfilment fees, and KES/USD settlements into external ERPs.',
    verificationNote: 'Planned roadmap extension; CSV ledger exports are available today.',
  },
  {
    name: 'External Telematics / GPS Hardware Fleet Feed Sync',
    category: 'Logistics & ERP',
    status: 'UNDER DEVELOPMENT',
    summary:
      'Direct odometer and geofence telemetry streaming from commercial van and 3T–10T truck trackers into Fleet Overview.',
    verificationNote: 'Manual trip & fuel ledger active; live OBD/GPS hardware feed in active engineering pipeline.',
  },
];

const STATUS_STYLE: Record<IntegrationStatus, string> = {
  LIVE: 'bg-emerald-50 text-emerald-800 border-emerald-300',
  'AVAILABLE FOR CONFIGURATION': 'bg-amber-50 text-[#9A5B00] border-amber-300',
  'AWAITING CREDENTIALS': 'bg-neutral-100 text-neutral-700 border-neutral-300',
  'UNDER DEVELOPMENT': 'bg-slate-100 text-slate-700 border-slate-300',
};

const INTEG_FAQS = [
  {
    q: 'Why does NFC publish exact integration statuses instead of claiming every connector is live?',
    a: 'Enterprise merchants need honest engineering visibility before migrating orders. Built-in REST/CSV order ingestion and ledger workflows are LIVE today, store plugins activate cleanly upon token setup, and regulated gateways like M-Pesa Daraja remain marked Awaiting Credentials until production keys are installed.',
  },
  {
    q: 'Which e-commerce platforms can sync orders into NFC Nairobi?',
    a: 'Merchants can push orders immediately via REST API or CSV/Excel upload, configure Shopify or WooCommerce webhooks, or integrate custom storefronts via retryable outbound event logs.',
  },
];

export const IntegrationsPage: React.FC = () => {
  const [statusFilter, setStatusFilter] = useState<'ALL' | IntegrationStatus>('ALL');

  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  const visible =
    statusFilter === 'ALL'
      ? INTEGRATION_ITEMS
      : INTEGRATION_ITEMS.filter((i) => i.status === statusFilter);

  return (
    <div className="bg-white">
      <SeoHead routeKey="integrations" customFaqs={INTEG_FAQS} />

      <section className="bg-[#181818] text-white py-16 border-b border-neutral-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-7 space-y-5">
            <nav aria-label="Breadcrumb" className="flex items-center gap-1.5 text-xs text-neutral-400">
              <Link to="/" className="hover:text-[#FCC002] transition-colors">
                Home
              </Link>
              <ChevronRight className="w-3.5 h-3.5" />
              <span className="text-[#FCC002] font-medium">Integration Directory &amp; APIs</span>
            </nav>

            <p className="text-xs font-mono uppercase tracking-wider text-[#FCC002]">
              API, Storefront, Payment &amp; Messaging Architecture
            </p>
            <h1 className="font-display font-bold text-3xl sm:text-5xl tracking-tight text-balance">
              Transparent NFC Integration Directory Without Unverified Claims.
            </h1>
            <p className="text-base text-neutral-300 leading-relaxed max-w-2xl">
              Every connector in Nairobi Fulfilment Center is explicitly classified as LIVE, AVAILABLE FOR
              CONFIGURATION, AWAITING CREDENTIALS, or UNDER DEVELOPMENT so technical teams know exact readiness from day one.
            </p>
            <div className="flex flex-wrap gap-3 pt-1">
              <Link
                to="/shopify-fulfilment-kenya"
                className="px-5 py-3 text-sm font-semibold bg-[#D58002] text-white rounded-md hover:bg-[#FCC002] hover:text-[#101010] transition-colors inline-flex items-center gap-2"
              >
                <span>Shopify Kenya Setup</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
              <Link
                to="/woocommerce-fulfilment-kenya"
                className="px-5 py-3 text-sm font-semibold border border-neutral-600 text-white rounded-md hover:border-[#FCC002] hover:text-[#FCC002] transition-colors"
              >
                WooCommerce Setup
              </Link>
            </div>
          </div>

          <div className="lg:col-span-5 aspect-[16/10] rounded-lg overflow-hidden border border-neutral-700 shadow-lg">
            <ResilientImage
              src="/assets/aistudio/WhatsApp_Image_2026-11-28_at_10.22.03_PM_b4f90400.jpeg"
              alt="NFC supervisor verifying connected storefront orders and dispatch status inside Operations Dashboard"
              className="w-full h-full object-cover object-top"
              fallbackTitle="NFC Integration Architecture"
            />
          </div>
        </div>
      </section>

      {/* FILTERABLE DIRECTORY */}
      <section className="py-16 bg-[#F5F5F5] border-b border-neutral-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 space-y-8">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
              <h2 className="font-display font-bold text-2xl text-[#101010]">Complete Connector Classification</h2>
              <p className="text-sm text-neutral-600 mt-1">
                Filter connectors by real operational state. Private API secrets remain strictly server-side.
              </p>
            </div>

            <div className="flex flex-wrap gap-2">
              {(['ALL', 'LIVE', 'AVAILABLE FOR CONFIGURATION', 'AWAITING CREDENTIALS', 'UNDER DEVELOPMENT'] as const).map(
                (st) => (
                  <button
                    key={st}
                    type="button"
                    onClick={() => setStatusFilter(st)}
                    className={`px-3 py-1.5 text-xs font-semibold rounded-md border transition-colors ${
                      statusFilter === st
                        ? 'bg-[#101010] text-white border-[#101010]'
                        : 'bg-white text-neutral-700 border-neutral-300 hover:border-[#101010]'
                    }`}
                  >
                    {st === 'ALL' ? 'All Connectors' : st}
                  </button>
                )
              )}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {visible.map((item) => (
              <div
                key={item.name}
                className="bg-white border border-neutral-200 rounded-xl p-6 flex flex-col justify-between space-y-4"
              >
                <div className="space-y-2.5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-xs font-mono text-neutral-500 uppercase">{item.category}</span>
                    <span className={`text-[11px] font-mono font-semibold px-2.5 py-0.5 rounded border ${STATUS_STYLE[item.status]}`}>
                      {item.status}
                    </span>
                  </div>
                  <h3 className="font-display font-bold text-lg text-[#101010]">{item.name}</h3>
                  <p className="text-sm text-neutral-600 leading-relaxed">{item.summary}</p>
                </div>

                <div className="border-t border-neutral-100 pt-3 flex items-center justify-between gap-4 text-xs">
                  <span className="text-neutral-500">{item.verificationNote}</span>
                  {item.docsHref && (
                    <Link
                      to={item.docsHref}
                      className="font-semibold text-[#A85F00] hover:text-[#101010] whitespace-nowrap shrink-0 inline-flex items-center gap-1"
                    >
                      <span>Details</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </Link>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* TECHNICAL INGESTION GUARANTEES */}
      <section className="py-16 bg-white border-b border-neutral-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="p-6 border border-neutral-200 rounded-xl space-y-2.5">
            <Code2 className="w-5 h-5 text-[#D58002]" />
            <h3 className="font-display font-bold text-lg">Idempotent Order Protection</h3>
            <p className="text-sm text-neutral-600 leading-relaxed">
              Every API or webhook order payload validates idempotency keys and merchant SKU ownership before inventory
              reserves, blocking duplicate dispatches on network retries.
            </p>
          </div>
          <div className="p-6 border border-neutral-200 rounded-xl space-y-2.5">
            <Webhook className="w-5 h-5 text-[#D58002]" />
            <h3 className="font-display font-bold text-lg">Retryable Integration Logs</h3>
            <p className="text-sm text-neutral-600 leading-relaxed">
              Failed webhook pushes or validation errors log cleanly inside your Merchant Portal so engineering teams
              diagnose payload issues and retry safely.
            </p>
          </div>
          <div className="p-6 border border-neutral-200 rounded-xl space-y-2.5">
            <ShieldCheck className="w-5 h-5 text-[#D58002]" />
            <h3 className="font-display font-bold text-lg">Strict Credential Security</h3>
            <p className="text-sm text-neutral-600 leading-relaxed">
              API secrets, SMS/WhatsApp keys, and payment provider credentials stay strictly inside server environment
              variables—never embedded in public client bundles.
            </p>
          </div>
        </div>
      </section>

      {/* FAQS */}
      <section className="py-14 bg-[#F5F5F5]">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 space-y-6">
          <h2 className="font-display font-bold text-2xl text-[#101010]">Integration Questions</h2>
          <div className="divide-y divide-neutral-200 border-y border-neutral-200 bg-white rounded-lg px-6">
            {INTEG_FAQS.map((faq) => (
              <div key={faq.q} className="py-4 space-y-1.5">
                <h3 className="font-display font-semibold text-base text-[#101010]">{faq.q}</h3>
                <p className="text-sm text-neutral-600 leading-relaxed">{faq.a}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
};
