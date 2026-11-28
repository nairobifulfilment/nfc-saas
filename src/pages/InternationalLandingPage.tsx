import React, { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  AlertTriangle,
  ArrowRight,
  Check,
  CheckCircle2,
  ChevronRight,
  Globe2,
  RefreshCw,
} from 'lucide-react';
import { ResilientImage } from '../components/BrandMark';
import { SeoHead } from '../components/SeoHead';
import { captureLeadAttribution } from '../utils/leadAttribution';

const END_TO_END_FULFILMENT_CHAIN = [
  '01. International inventory shipment (arranged by merchant / forwarder into Kenya)',
  '02. Cleared cargo arrival at NFC Nairobi receiving bay',
  '03. Carton & unit inspection with discrepancy checks',
  '04. Official Goods Received Note (GRN) issuance',
  '05. Barcode labelling & bin storage (Zone → Aisle → Rack → Shelf → Bin)',
  '06. Storefront or API order integration with idempotent duplicate protection',
  '07. Nairobi call centre customer confirmation & landmark verification',
  '08. Order picking, QC verification & protective packing',
  '09. Nairobi courier or 47-county intercity dispatch',
  '10. Last-mile delivery with OTP / signature Proof of Delivery',
  '11. Cash on Delivery & Safaricom M-Pesa payment collection',
  '12. Double-entry financial reconciliation & fee statement',
  '13. Approved international remittance or local settlement',
];

const KENYA_SWITCH_JOURNEY = [
  'Existing Kenyan merchant selects Switch Provider to NFC.',
  'NFC reviews current order volume, SKUs, and courier bottlenecks without rushing premature exit.',
  'Merchant completes streamlined Kenyan KYC/KYB verification.',
  'NFC issues transparent 3PL warehousing, courier & COD settlement rates.',
  'Commercial service agreement is signed with parallel cutover timeline.',
  'Existing stock arrives at NFC Nairobi from your previous provider or store.',
  'NFC counts, barcodes, and issues an official Goods Received Note (GRN).',
  'SKUs map to Zone · Aisle · Rack · Shelf · Bin inside your NFC portal.',
  'Storefront (Shopify, WooCommerce, Sheets, API) points to NFC cleanly.',
  'Nairobi Call Centre verifies pending COD orders to lift delivery completion.',
  'Orders are picked, packed with QC, and dispatched same-day or next-day.',
  'Riders & vans complete delivery with OTP/signature Proof of Delivery.',
  'M-Pesa & cash COD proceeds reconcile in your segregated KES ledger.',
  'Approved balances settle directly to your M-Pesa Business or Kenyan bank.',
];

const CORRIDOR_SHORTCUTS = [
  { slug: 'china-to-kenya', label: 'China → Kenya' },
  { slug: 'nigeria-to-kenya', label: 'Nigeria → Kenya' },
  { slug: 'ghana-to-kenya', label: 'Ghana → Kenya' },
  { slug: 'usa-to-kenya', label: 'USA → Kenya' },
  { slug: 'uk-to-kenya', label: 'UK → Kenya' },
  { slug: 'uae-to-kenya', label: 'UAE → Kenya' },
];

export const InternationalLandingPage: React.FC = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const initialMode = searchParams.get('type') === 'switch' ? 'switch' : 'international';
  const [merchantMode, setMerchantMode] = useState<'switch' | 'international'>(initialMode);

  const [form, setForm] = useState({
    country: initialMode === 'switch' ? 'Kenya' : '',
    business_name: '',
    trading_name: '',
    website: '',
    contact_person: '',
    email: '',
    phone: '',
    product_categories: '',
    estimated_monthly_orders: '150',
    current_stock_location: '',
    expected_inventory_shipment: '',
    sku_count: '15',
    storage_requirements: initialMode === 'switch' ? 'Bin & Shelving Migration' : 'Standard Shelving',
    delivery_requirements: 'Nairobi Same-Day & Nationwide 47-County Coverage',
    cod_required: true,
    preferred_currency: initialMode === 'switch' ? 'KES' : 'USD',
    preferred_settlement_method: initialMode === 'switch' ? 'MPESA' : 'INTERNATIONAL_BANK',
    additional_info: '',
  });
  const [submitting, setSubmitting] = useState(false);
  const [leadRef, setLeadRef] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const queryMode = searchParams.get('type') === 'switch' ? 'switch' : 'international';
    setMerchantMode(queryMode);
    if (queryMode === 'switch') {
      setForm((prev) => ({
        ...prev,
        country: prev.country === '' ? 'Kenya' : prev.country,
        preferred_currency: prev.preferred_currency === 'USD' ? 'KES' : prev.preferred_currency,
        preferred_settlement_method:
          prev.preferred_settlement_method === 'INTERNATIONAL_BANK' ? 'MPESA' : prev.preferred_settlement_method,
        storage_requirements:
          prev.storage_requirements === 'Standard Shelving' ? 'Bin & Shelving Migration' : prev.storage_requirements,
      }));
    }
  }, [searchParams]);

  const handleModeChange = (mode: 'switch' | 'international') => {
    setMerchantMode(mode);
    setLeadRef(null);
    if (mode === 'switch') {
      setSearchParams({ type: 'switch' });
      setForm((prev) => ({
        ...prev,
        country: prev.country === '' ? 'Kenya' : prev.country,
        preferred_currency: 'KES',
        preferred_settlement_method: 'MPESA',
        storage_requirements: 'Bin & Shelving Migration',
      }));
    } else {
      setSearchParams({});
      setForm((prev) => ({
        ...prev,
        country: prev.country === 'Kenya' ? '' : prev.country,
        preferred_currency: 'USD',
        preferred_settlement_method: 'INTERNATIONAL_BANK',
        storage_requirements: 'Standard Shelving',
      }));
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setError(null);
    try {
      const attribution = captureLeadAttribution(
        merchantMode === 'switch' ? 'Website (Switch to NFC)' : 'Website (International)'
      );
      const modePrefix =
        merchantMode === 'switch'
          ? '[Merchant Type: Existing Kenya Merchant Switching Provider to NFC] '
          : '[Merchant Type: International Brand Entering Kenya] ';

      const res = await fetch('/api/public/merchant-application', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...form,
          lead_type: merchantMode === 'switch' ? 'SWITCH_PROVIDER' : 'INTERNATIONAL_MERCHANT',
          ...attribution,
          additional_info: `${modePrefix}${form.additional_info || ''}`.trim().slice(0, 1000),
          estimated_monthly_orders: Number(form.estimated_monthly_orders || 0),
          sku_count: Number(form.sku_count || 0),
        }),
      });
      const json = await res.json();
      if (!res.ok) {
        throw new Error(json.error || 'Unable to submit application.');
      }
      setLeadRef(json.lead_ref);
    } catch (err: any) {
      setError(err.message || 'Submission failed.');
    } finally {
      setSubmitting(false);
    }
  };

  const isSwitch = merchantMode === 'switch';
  const journeySteps = isSwitch ? KENYA_SWITCH_JOURNEY : END_TO_END_FULFILMENT_CHAIN;

  return (
    <div className="bg-white">
      <SeoHead routeKey="international" />
      <section className="bg-[#181818] text-white py-16 border-b border-neutral-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-7 space-y-5">
            <nav aria-label="Breadcrumb" className="flex items-center gap-1.5 text-xs text-neutral-400">
              <Link to="/" className="hover:text-[#FCC002] transition-colors">
                Home
              </Link>
              <ChevronRight className="w-3.5 h-3.5" />
              <span className="text-[#FCC002] font-medium">
                {isSwitch ? 'Switch Fulfilment Provider' : 'International E-Commerce Fulfilment Kenya'}
              </span>
            </nav>

            <div className="inline-flex flex-wrap gap-2 p-1 bg-neutral-900 border border-neutral-800 rounded-lg">
              <button
                type="button"
                onClick={() => handleModeChange('international')}
                className={`inline-flex items-center gap-2 px-3.5 py-2 text-xs font-semibold rounded-md transition-colors ${
                  !isSwitch ? 'bg-[#D58002] text-white' : 'text-neutral-300 hover:text-white'
                }`}
              >
                <Globe2 className="w-3.5 h-3.5" />
                <span>International Brand · Enter Kenya</span>
              </button>
              <button
                type="button"
                onClick={() => handleModeChange('switch')}
                className={`inline-flex items-center gap-2 px-3.5 py-2 text-xs font-semibold rounded-md transition-colors ${
                  isSwitch ? 'bg-[#D58002] text-white' : 'text-neutral-300 hover:text-white'
                }`}
              >
                <RefreshCw className="w-3.5 h-3.5" />
                <span>Already in Kenya · Switch to NFC</span>
              </button>
            </div>

            <p className="text-xs font-mono uppercase tracking-[0.14em] text-[#FCC002]">
              {isSwitch
                ? 'KENYA 3PL MIGRATION · ZERO-DOWNTIME STOCK HANDOVER'
                : 'YOUR GATEWAY TO THE KENYAN E-COMMERCE MARKET.'}
            </p>
            <h1 className="font-display font-bold text-3xl sm:text-5xl tracking-tight text-balance leading-[1.08]">
              {isSwitch
                ? 'ALREADY SELLING IN KENYA? SWITCH TO NFC.'
                : 'SELL IN KENYA WITHOUT BUILDING YOUR OWN LOCAL LOGISTICS INFRASTRUCTURE.'}
            </h1>
            <p className="text-base text-neutral-300 leading-relaxed max-w-2xl">
              {isSwitch
                ? 'Move your active Kenyan inventory away from delayed dispatches, missing stock counts, and delayed COD payouts into NFC Nairobi—with parallel migration so live orders never stall.'
                : 'Serve buyers across Kenya from our central Nairobi warehouse while operating remotely from China, Nigeria, Ghana, USA, UK, Russia, Ukraine, Tunisia, Morocco, Senegal, Benin, UAE, Europe, or Asia.'}
            </p>
            <div className="flex flex-wrap items-center gap-3 pt-1">
              <a
                href="#onboarding-form"
                className="inline-flex items-center gap-2 px-6 py-3 text-sm font-semibold bg-[#D58002] text-white rounded-md hover:bg-[#FCC002] hover:text-[#101010] transition-colors"
              >
                {isSwitch ? 'Start Switch-to-NFC Application' : 'Complete Onboarding Application'}
                <ArrowRight className="w-4 h-4" />
              </a>
              <Link
                to="/switch-to-nfc/"
                className="inline-flex items-center gap-2 px-5 py-3 text-sm font-semibold border border-neutral-600 text-white rounded-md hover:border-[#FCC002] hover:text-[#FCC002] transition-colors"
              >
                <span>Dedicated Switch-to-NFC Page</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>
          <div className="lg:col-span-5 space-y-3">
            <div className="aspect-[4/3] rounded-lg overflow-hidden border border-neutral-700 shadow-lg">
              <ResilientImage
                src="/assets/aistudio/Hero_828462ca.png"
                alt="NFC warehouse specialists scanning and packing e-commerce orders in Nairobi"
                className="w-full h-full object-cover object-center"
                fallbackTitle="Nairobi Packing & QC"
              />
            </div>
            <div className="grid grid-cols-3 gap-2 text-xs">
              {CORRIDOR_SHORTCUTS.map((c) => (
                <Link
                  key={c.slug}
                  to={`/sell-in-kenya/${c.slug}`}
                  className="px-2.5 py-2 rounded border border-neutral-700 bg-neutral-900/70 text-neutral-200 hover:border-[#FCC002] hover:text-[#FCC002] transition-colors text-center font-medium"
                >
                  {c.label}
                </Link>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* End-to-End Fulfilment Chain & Regulatory Responsibility Boundary */}
      <section className="py-16 border-b border-neutral-200 bg-[#F5F5F5]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 grid grid-cols-1 lg:grid-cols-12 gap-10">
          <div className="lg:col-span-7 space-y-6">
            <div className="space-y-2">
              <p className="text-xs font-mono uppercase tracking-wider text-[#A85F00]">
                {isSwitch ? 'Zero-Downtime Kenyan Handover' : '13-Stage Operational Chain'}
              </p>
              <h2 className="font-display font-bold text-2xl sm:text-3xl">
                {isSwitch
                  ? 'Controlled Transition for Existing Kenyan Merchants'
                  : 'From International Inbound Freight to Reconciled Remittance'}
              </h2>
            </div>
            <div className="bg-white border border-neutral-200 rounded-lg divide-y divide-neutral-100">
              {journeySteps.map((step, i) => (
                <div key={step} className="px-5 py-3 flex items-start gap-4 text-sm">
                  <span className="font-mono text-xs font-semibold text-[#A85F00] pt-0.5 tabular-nums">
                    {String(i + 1).padStart(2, '0')}
                  </span>
                  <span className="text-neutral-800">{step}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="lg:col-span-5 space-y-6">
            <div className="bg-white border border-neutral-200 rounded-lg p-6 space-y-4">
              <h3 className="font-display font-bold text-lg text-[#101010]">
                Clear Division of Responsibilities in Kenya
              </h3>
              <div className="space-y-4 text-sm">
                <div className="p-4 bg-[#FFF8EB] border border-[#FCC002]/40 rounded-md space-y-2">
                  <p className="text-xs font-mono font-semibold uppercase text-[#A85F00]">
                    NFC Local Fulfilment Responsibilities (Nairobi)
                  </p>
                  <ul className="space-y-1.5 text-neutral-700 text-xs">
                    <li className="flex items-start gap-2">
                      <Check className="w-3.5 h-3.5 text-[#D58002] shrink-0 mt-0.5" />
                      <span>Receiving cleared cargo in Nairobi, unit inspection &amp; GRN issuance</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <Check className="w-3.5 h-3.5 text-[#D58002] shrink-0 mt-0.5" />
                      <span>Bin-level WMS storage, storefront/API order sync &amp; QC packing</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <Check className="w-3.5 h-3.5 text-[#D58002] shrink-0 mt-0.5" />
                      <span>Nairobi call-centre buyer confirmation, last-mile delivery &amp; POD</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <Check className="w-3.5 h-3.5 text-[#D58002] shrink-0 mt-0.5" />
                      <span>COD/M-Pesa reconciliation, returns quarantine &amp; verified payouts</span>
                    </li>
                  </ul>
                </div>

                <div className="p-4 bg-[#F5F5F5] border border-neutral-200 rounded-md space-y-2">
                  <div className="flex items-center gap-2 text-[#C9232C]">
                    <AlertTriangle className="w-4 h-4 shrink-0" />
                    <p className="text-xs font-mono font-semibold uppercase">
                      Merchant, Freight &amp; Customs Boundary
                    </p>
                  </div>
                  <p className="text-xs text-neutral-600 leading-relaxed">
                    NFC operates its fulfilment warehouse in Nairobi and does not operate overseas warehouses or act as
                    a customs broker. International merchants coordinate air/sea freight, commercial invoices, customs
                    clearance, duties/VAT, and KEBS/product approvals with licensed freight forwarders or customs
                    brokers prior to Nairobi warehouse intake.
                  </p>
                </div>
              </div>
            </div>

            <div className="bg-white border border-[#FCC002]/60 rounded-lg p-6 space-y-4">
              <div className="flex items-center gap-2 text-[#A85F00]">
                <RefreshCw className="w-5 h-5 shrink-0" />
                <h3 className="font-display font-bold text-lg text-[#101010]">
                  Already Trading Inside Kenya?
                </h3>
              </div>
              <p className="text-sm text-neutral-600 leading-relaxed">
                Read our dedicated migration blueprint covering parallel stock transition, barcode onboarding, and how
                Kenyan sellers avoid disrupting active customer orders.
              </p>
              <Link
                to="/switch-to-nfc/"
                className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#A85F00] hover:text-[#101010]"
              >
                Open Switch-to-NFC Guide <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Merchant Onboarding Form -> Live CRM Lead Creation */}
      <section id="onboarding-form" className="py-16">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 space-y-8">
          <div className="space-y-4">
            <div className="space-y-2">
              <p className="text-xs font-semibold uppercase tracking-wider text-[#A85F00]">Direct CRM Intake</p>
              <h2 className="font-display font-bold text-3xl tracking-tight">
                {isSwitch
                  ? 'Switch Your Kenya Fulfilment Provider Application'
                  : 'International Merchant Onboarding Application'}
              </h2>
              <p className="text-sm text-neutral-600">
                Submitting this form registers a verified lead directly inside NFC&apos;s onboarding pipeline.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => handleModeChange('international')}
                className={`p-4 text-left rounded-lg border transition-colors ${
                  !isSwitch
                    ? 'border-[#D58002] bg-[#FFF8EB]'
                    : 'border-neutral-200 bg-white hover:border-neutral-400'
                }`}
              >
                <p className="text-sm font-bold text-[#101010]">International Merchant (Entering Kenya)</p>
                <p className="text-xs text-neutral-600 mt-1">
                  Overseas brand shipping cleared inventory into Nairobi for Kenyan fulfilment &amp; remittance.
                </p>
              </button>
              <button
                type="button"
                onClick={() => handleModeChange('switch')}
                className={`p-4 text-left rounded-lg border transition-colors ${
                  isSwitch
                    ? 'border-[#D58002] bg-[#FFF8EB]'
                    : 'border-neutral-200 bg-white hover:border-neutral-400'
                }`}
              >
                <p className="text-sm font-bold text-[#101010]">Existing Kenya Merchant (Switching to NFC)</p>
                <p className="text-xs text-neutral-600 mt-1">
                  Already operating in Kenya and migrating from another 3PL, courier, or in-house store.
                </p>
              </button>
            </div>
          </div>

          {leadRef ? (
            <div className="p-8 bg-[#F5F5F5] border border-neutral-200 rounded-lg space-y-4">
              <div className="flex items-center gap-3 text-[#16A34A]">
                <CheckCircle2 className="w-6 h-6" />
                <h3 className="font-display font-bold text-xl text-[#101010]">Application Registered in NFC CRM</h3>
              </div>
              <p className="text-sm text-neutral-700">
                Your CRM Lead Reference is <span className="font-mono font-semibold text-[#101010]">{leadRef}</span>. An
                NFC Merchant Account Manager will review your {isSwitch ? 'migration schedule and ' : ''}product
                categories, issue KYC requirements, and prepare a commercial quotation.
              </p>
              <button
                type="button"
                onClick={() => setLeadRef(null)}
                className="px-4 py-2 text-xs font-semibold bg-[#101010] text-white rounded-md hover:bg-[#A85F00]"
              >
                Submit Another Enquiry
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-6 border border-neutral-200 rounded-lg p-6 sm:p-8 bg-white">
              {error && (
                <div className="p-3 text-sm text-[#C9232C] bg-red-50 border border-red-200 rounded-md">{error}</div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                <div>
                  <label className="block text-xs font-semibold text-neutral-700 mb-1.5">
                    {isSwitch ? 'Operating Country *' : 'Origin Country *'}
                  </label>
                  <input
                    required
                    value={form.country}
                    onChange={(e) => setForm({ ...form, country: e.target.value })}
                    placeholder={isSwitch ? 'Kenya' : 'e.g. China, Nigeria, Ghana, UAE, USA, UK'}
                    className="w-full px-3 py-2.5 text-sm border border-neutral-300 rounded-md focus:outline-none focus:border-[#D58002]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-neutral-700 mb-1.5">Registered Business Name *</label>
                  <input
                    required
                    value={form.business_name}
                    onChange={(e) => setForm({ ...form, business_name: e.target.value })}
                    className="w-full px-3 py-2.5 text-sm border border-neutral-300 rounded-md focus:outline-none focus:border-[#D58002]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-neutral-700 mb-1.5">Trading / Brand Name</label>
                  <input
                    value={form.trading_name}
                    onChange={(e) => setForm({ ...form, trading_name: e.target.value })}
                    className="w-full px-3 py-2.5 text-sm border border-neutral-300 rounded-md focus:outline-none focus:border-[#D58002]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-neutral-700 mb-1.5">Storefront / Website URL</label>
                  <input
                    value={form.website}
                    onChange={(e) => setForm({ ...form, website: e.target.value })}
                    placeholder="https://"
                    className="w-full px-3 py-2.5 text-sm border border-neutral-300 rounded-md focus:outline-none focus:border-[#D58002]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-neutral-700 mb-1.5">Contact Person *</label>
                  <input
                    required
                    value={form.contact_person}
                    onChange={(e) => setForm({ ...form, contact_person: e.target.value })}
                    className="w-full px-3 py-2.5 text-sm border border-neutral-300 rounded-md focus:outline-none focus:border-[#D58002]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-neutral-700 mb-1.5">Business Email *</label>
                  <input
                    required
                    type="email"
                    value={form.email}
                    onChange={(e) => setForm({ ...form, email: e.target.value })}
                    className="w-full px-3 py-2.5 text-sm border border-neutral-300 rounded-md focus:outline-none focus:border-[#D58002]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-neutral-700 mb-1.5">Telephone (with Country Code) *</label>
                  <input
                    required
                    value={form.phone}
                    onChange={(e) => setForm({ ...form, phone: e.target.value })}
                    placeholder={isSwitch ? '+254 7XX XXX XXX' : '+86 / +234 / +233 / +1 / +44'}
                    className="w-full px-3 py-2.5 text-sm border border-neutral-300 rounded-md focus:outline-none focus:border-[#D58002]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-neutral-700 mb-1.5">Product Categories *</label>
                  <input
                    required
                    value={form.product_categories}
                    onChange={(e) => setForm({ ...form, product_categories: e.target.value })}
                    placeholder="e.g. Beauty & Skincare, Consumer Electronics"
                    className="w-full px-3 py-2.5 text-sm border border-neutral-300 rounded-md focus:outline-none focus:border-[#D58002]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-neutral-700 mb-1.5">Estimated Monthly Orders</label>
                  <input
                    type="number"
                    min={0}
                    value={form.estimated_monthly_orders}
                    onChange={(e) => setForm({ ...form, estimated_monthly_orders: e.target.value })}
                    className="w-full px-3 py-2.5 text-sm border border-neutral-300 rounded-md font-mono tabular-nums focus:outline-none focus:border-[#D58002]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-neutral-700 mb-1.5">SKU Count</label>
                  <input
                    type="number"
                    min={0}
                    value={form.sku_count}
                    onChange={(e) => setForm({ ...form, sku_count: e.target.value })}
                    className="w-full px-3 py-2.5 text-sm border border-neutral-300 rounded-md font-mono tabular-nums focus:outline-none focus:border-[#D58002]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-neutral-700 mb-1.5">
                    {isSwitch ? 'Current Warehouse / 3PL Location in Kenya' : 'Current Stock Location'}
                  </label>
                  <input
                    value={form.current_stock_location}
                    onChange={(e) => setForm({ ...form, current_stock_location: e.target.value })}
                    placeholder={
                      isSwitch
                        ? 'e.g. Current Nairobi 3PL / Industrial Area / In-house store'
                        : 'e.g. Shenzhen / Lagos / Accra / Dubai / London'
                    }
                    className="w-full px-3 py-2.5 text-sm border border-neutral-300 rounded-md focus:outline-none focus:border-[#D58002]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-neutral-700 mb-1.5">
                    {isSwitch
                      ? 'Target Stock Transfer / Switch Date & Volume'
                      : 'Expected Inventory Shipment Date/Volume'}
                  </label>
                  <input
                    value={form.expected_inventory_shipment}
                    onChange={(e) => setForm({ ...form, expected_inventory_shipment: e.target.value })}
                    placeholder={
                      isSwitch
                        ? 'e.g. Transferring 1,000 units from current provider next week'
                        : 'e.g. 500 units via air cargo next month'
                    }
                    className="w-full px-3 py-2.5 text-sm border border-neutral-300 rounded-md focus:outline-none focus:border-[#D58002]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-neutral-700 mb-1.5">Preferred Settlement Currency</label>
                  <select
                    value={form.preferred_currency}
                    onChange={(e) => setForm({ ...form, preferred_currency: e.target.value })}
                    className="w-full px-3 py-2.5 text-sm border border-neutral-300 rounded-md bg-white focus:outline-none focus:border-[#D58002]"
                  >
                    <option value="USD">USD</option>
                    <option value="KES">KES</option>
                    <option value="EUR">EUR</option>
                    <option value="GBP">GBP</option>
                    <option value="CNY">CNY</option>
                    <option value="AED">AED</option>
                    <option value="NGN">NGN</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-neutral-700 mb-1.5">Preferred Settlement Channel</label>
                  <select
                    value={form.preferred_settlement_method}
                    onChange={(e) => setForm({ ...form, preferred_settlement_method: e.target.value })}
                    className="w-full px-3 py-2.5 text-sm border border-neutral-300 rounded-md bg-white focus:outline-none focus:border-[#D58002]"
                  >
                    <option value="MPESA">M-Pesa Business</option>
                    <option value="LOCAL_BANK">Kenyan Local Bank Transfer</option>
                    <option value="INTERNATIONAL_BANK">International Bank Transfer (SWIFT / IBAN)</option>
                    <option value="EVERSEND">Eversend (Subject to Provider Approval)</option>
                    <option value="ALIPAY">Alipay (Subject to Provider Approval)</option>
                    <option value="WESTERN_UNION">Western Union (Subject to Provider Approval)</option>
                  </select>
                </div>
              </div>

              <div className="flex items-center gap-2.5">
                <input
                  id="cod_req"
                  type="checkbox"
                  checked={form.cod_required}
                  onChange={(e) => setForm({ ...form, cod_required: e.target.checked })}
                  className="w-4 h-4 accent-[#D58002]"
                />
                <label htmlFor="cod_req" className="text-sm text-neutral-800">
                  Require Cash on Delivery (COD) &amp; M-Pesa collection upon delivery in Kenya
                </label>
              </div>

              <div>
                <label className="block text-xs font-semibold text-neutral-700 mb-1.5">Additional Operational Notes</label>
                <textarea
                  rows={3}
                  value={form.additional_info}
                  onChange={(e) => setForm({ ...form, additional_info: e.target.value })}
                  placeholder={
                    isSwitch
                      ? 'Share your current fulfilment/courier pain points, store platform (Shopify, WooCommerce, Instagram/WhatsApp), or stock pickup needs.'
                      : 'Specify store platform (Shopify, WooCommerce, custom), batch/expiry rules, or freight arrival timeline.'
                  }
                  className="w-full px-3 py-2.5 text-sm border border-neutral-300 rounded-md focus:outline-none focus:border-[#D58002]"
                />
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="px-6 py-3 text-sm font-semibold bg-[#101010] text-white rounded-md hover:bg-[#D58002] disabled:opacity-50 transition-colors"
              >
                {submitting
                  ? 'Submitting Application...'
                  : isSwitch
                  ? 'Submit Switch-to-NFC Application'
                  : 'Submit International Merchant Application'}
              </button>
            </form>
          )}
        </div>
      </section>
    </div>
  );
};
