import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Check,
  CheckCircle2,
  ChevronRight,
  ClipboardCheck,
  PackageCheck,
  RefreshCw,
  ShieldCheck,
  Wallet,
} from 'lucide-react';
import { ResilientImage } from '../components/BrandMark';
import { SeoHead } from '../components/SeoHead';
import { captureLeadAttribution } from '../utils/leadAttribution';

const MIGRATION_PILLARS = [
  {
    code: '01',
    title: 'Existing Inventory Assessment',
    body: 'Before terminating any agreement with your current provider, NFC reviews your SKU catalogue, carton weights, shelf requirements, and Nairobi stock location.',
  },
  {
    code: '02',
    title: 'Stock Reconciliation',
    body: 'Blind unit counting upon Nairobi arrival generates a variance report and official Goods Received Note (GRN) separating sellable items from damaged stock.',
  },
  {
    code: '03',
    title: 'SKU Migration',
    body: 'Existing barcodes are validated or re-labelled so every SKU maps cleanly to Warehouse → Zone → Aisle → Rack → Shelf → Bin inside your NFC Merchant Portal.',
  },
  {
    code: '04',
    title: 'Merchant Account Setup',
    body: 'Strict single-merchant tenant isolation provisions portal roles, KYC/KYB verification, and approved KES settlement bank or M-Pesa Business beneficiaries.',
  },
  {
    code: '05',
    title: 'Order Integration',
    body: 'Shopify, WooCommerce, REST API, or CSV/Excel order feeds are tested cleanly in advance with idempotent duplicate protection.',
  },
  {
    code: '06',
    title: 'Pricing & Service Agreement',
    body: 'Transparent commercial SLAs define storage, fulfilment, confirmation, COD handling, and fleet dispatch tariffs before operational handover begins.',
  },
  {
    code: '07',
    title: 'Controlled Operational Transition',
    body: 'Run a parallel transition while pending deliveries clear with your previous provider—switching live storefront traffic only once NFC inventory is verified.',
  },
  {
    code: '08',
    title: 'COD Reconciliation',
    body: 'Nairobi riders log M-Pesa references and cash on delivery, verified by Finance inside an append-only double-entry ledger before merchant payout.',
  },
  {
    code: '09',
    title: 'Returns Management',
    body: 'Refused or returned orders undergo quarantined inspection and grading rather than silently returning damaged stock to active shelves.',
  },
  {
    code: '10',
    title: 'Performance Reporting',
    body: 'Track call-centre confirmation rates, dispatch SLAs, POD completions, failed-delivery reasons, and reconciled settlement statements live.',
  },
];

const SWITCH_FAQS = [
  {
    q: 'Do I have to cancel my existing 3PL or courier before requesting a switch assessment?',
    a: 'No. NFC conducts your full switching assessment, SKU reconciliation planning, commercial quotation, and portal setup first—allowing a controlled parallel handover without leaving your store offline.',
  },
  {
    q: 'Can NFC collect and transport our stock from our current Nairobi warehouse?',
    a: 'Yes. Once your switching assessment and ASN schedule are approved, you can book NFC Delivery Vans or 3T/5T/10T trucks to transfer inventory directly into NFC Nairobi.',
  },
  {
    q: 'How are open COD orders with my outgoing provider handled?',
    a: 'Orders dispatched prior to cutover remain with your previous provider for final settlement, while new storefront orders enter NFC’s clean ledger so there is zero accounting overlap.',
  },
  {
    q: 'How long does onboarding and SKU migration take?',
    a: 'Portal setup, SKU import, and receiving slot allocation proceed immediately upon KYC and agreement sign-off, followed by blind inspection and GRN issuance as stock arrives.',
  },
];

export const SwitchToNfcPage: React.FC = () => {
  const [form, setForm] = useState({
    business_name: '',
    contact_person: '',
    email: '',
    phone: '',
    website: '',
    product_categories: '',
    current_provider_type: 'Third-Party Fulfilment (3PL)',
    current_stock_location: '',
    estimated_monthly_orders: '250',
    sku_count: '25',
    target_switch_window: 'Within 14 days (parallel assessment first)',
    preferred_currency: 'KES',
    preferred_settlement_method: 'MPESA',
    needs_nfc_pickup_truck: true,
    switching_reasons: '',
  });
  const [submitting, setSubmitting] = useState(false);
  const [leadRef, setLeadRef] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setError(null);
    try {
      const attr = captureLeadAttribution('SWITCH_TO_NFC_PAGE');
      const details = [
        `[Switch Assessment]`,
        `Current Setup: ${form.current_provider_type}`,
        `Target Window: ${form.target_switch_window}`,
        `Needs NFC Pickup Fleet: ${form.needs_nfc_pickup_truck ? 'Yes' : 'Self-Delivered'}`,
        form.switching_reasons ? `Bottlenecks: ${form.switching_reasons}` : '',
      ]
        .filter(Boolean)
        .join(' | ');

      const res = await fetch('/api/public/merchant-application', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          country: 'Kenya',
          business_name: form.business_name,
          website: form.website,
          contact_person: form.contact_person,
          email: form.email,
          phone: form.phone,
          product_categories: form.product_categories,
          estimated_monthly_orders: Number(form.estimated_monthly_orders || 0),
          current_stock_location: form.current_stock_location || 'Nairobi / Kenya',
          expected_inventory_shipment: form.target_switch_window,
          sku_count: Number(form.sku_count || 0),
          storage_requirements: 'Existing Kenya SKU Migration & Bin Allocation',
          delivery_requirements: 'Nairobi Same-Day & All 47 Kenyan Counties',
          cod_required: true,
          preferred_currency: form.preferred_currency,
          preferred_settlement_method: form.preferred_settlement_method,
          additional_info: details.slice(0, 1000),
          lead_type: 'SWITCH_PROVIDER',
          source: attr.source,
          landing_page: attr.landing_page,
          campaign: attr.campaign,
        }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || 'Unable to submit switching assessment.');
      setLeadRef(json.lead_ref);
    } catch (err: any) {
      setError(err.message || 'Submission failed.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="bg-white">
      <SeoHead routeKey="switch-to-nfc" customFaqs={SWITCH_FAQS} />

      {/* HERO SECTION */}
      <section className="bg-[#101010] text-white py-16 border-b border-neutral-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-7 space-y-5">
            <nav aria-label="Breadcrumb" className="flex items-center gap-1.5 text-xs text-neutral-400">
              <Link to="/" className="hover:text-[#FCC002] transition-colors">
                Home
              </Link>
              <ChevronRight className="w-3.5 h-3.5" />
              <span className="text-[#FCC002] font-medium">Switch to NFC</span>
            </nav>

            <p className="text-xs font-mono uppercase tracking-wider text-[#FCC002]">
              Kenya 3PL &amp; Courier Migration · Zero-Downtime Cutover
            </p>
            <h1 className="font-display font-bold text-3xl sm:text-5xl tracking-tight text-balance">
              ALREADY SELLING IN KENYA? SWITCH TO NFC.
            </h1>
            <p className="text-base text-neutral-300 leading-relaxed max-w-2xl">
              Outgrowing unverified rider handoffs, missing stock counts, or delayed Cash on Delivery reconciliations?
              Transition smoothly to Nairobi Fulfilment Center without disrupting active sales—and without leaving your
              existing provider until NFC completes your full migration assessment.
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <a
                href="#switching-assessment"
                className="inline-flex items-center gap-2 px-6 py-3.5 text-sm font-semibold bg-[#D58002] text-white rounded-md hover:bg-[#FCC002] hover:text-[#101010] transition-colors"
              >
                <span>Request Free Migration Assessment</span>
                <ArrowRight className="w-4 h-4" />
              </a>
              <Link
                to="/technology"
                className="inline-flex items-center gap-2 px-5 py-3.5 text-sm font-semibold border border-neutral-600 text-white rounded-md hover:border-[#FCC002] hover:text-[#FCC002] transition-colors"
              >
                Inspect NFC Platform Demo
              </Link>
            </div>

            <div className="flex items-center gap-2 text-xs text-neutral-300 pt-1">
              <ShieldCheck className="w-4 h-4 text-[#FCC002] shrink-0" />
              <span>Keep existing channels running during assessment · GRN-verified handover · Clean M-Pesa &amp; bank ledger</span>
            </div>
          </div>

          <div className="lg:col-span-5 aspect-[16/10] rounded-lg overflow-hidden border border-neutral-700 shadow-lg">
            <ResilientImage
              src="/assets/aistudio/WhatsApp_Image_2026-11-28_at_10.22.03_PM_b4f90400.jpeg"
              alt="Nairobi Fulfilment Center supervisor overseeing live operations dashboard and warehouse inventory"
              className="w-full h-full object-cover object-top"
              fallbackTitle="NFC Nairobi Migration Operations"
            />
          </div>
        </div>
      </section>

      {/* CONTROLLED 10-STEP MIGRATION ARCHITECTURE */}
      <section className="py-16 bg-[#F5F5F5] border-b border-neutral-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 space-y-10">
          <div className="max-w-3xl space-y-3">
            <p className="text-xs font-mono font-semibold uppercase tracking-wider text-[#A85F00]">
              Structured 10-Point Transition Methodology
            </p>
            <h2 className="font-display font-bold text-3xl tracking-tight text-[#101010]">
              How Existing Kenyan Merchants Migrate Cleanly to NFC
            </h2>
            <p className="text-sm sm:text-base text-neutral-600 leading-relaxed">
              Do not abandon your current warehouse or courier before your migration plan is signed off. NFC runs an
              auditable assessment and parallel setup before a single SKU transfers.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
            {MIGRATION_PILLARS.map((item) => (
              <div
                key={item.code}
                className="bg-white border border-neutral-200 rounded-lg p-5 space-y-2.5 flex flex-col justify-between"
              >
                <div className="space-y-2">
                  <span className="font-mono text-xs font-bold text-[#D58002]">{item.code}</span>
                  <h3 className="font-display font-bold text-base text-[#101010] leading-snug">{item.title}</h3>
                  <p className="text-xs text-neutral-600 leading-relaxed">{item.body}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* JOURNEY SEQUENCE + ASSESSMENT HIGHLIGHTS */}
      <section className="py-16 bg-white border-b border-neutral-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
          <div className="lg:col-span-6 space-y-5">
            <p className="text-xs font-mono font-semibold uppercase tracking-wider text-[#A85F00]">
              Controlled Operational Transition
            </p>
            <h2 className="font-display font-bold text-3xl tracking-tight text-[#101010]">
              From Switching Assessment to Full Nairobi 3PL Activation
            </h2>
            <div className="border border-neutral-200 rounded-lg divide-y divide-neutral-200 bg-[#F5F5F5]">
              {[
                { icon: ClipboardCheck, label: '01. Switching Assessment & Bottleneck Audit' },
                { icon: PackageCheck, label: '02. Physical Stock Audit & Blind GRN Reconciliation' },
                { icon: RefreshCw, label: '03. Tailored Quotation & Controlled Cutover Schedule' },
                { icon: Wallet, label: '04. Store Integration, Confirmation Desk & M-Pesa / Bank Activation' },
              ].map((step) => {
                const Icon = step.icon;
                return (
                  <div key={step.label} className="p-4 flex items-center gap-3.5 bg-white">
                    <Icon className="w-5 h-5 text-[#D58002] shrink-0" />
                    <span className="text-sm font-semibold text-[#101010]">{step.label}</span>
                  </div>
                );
              })}
            </div>

            <div className="bg-[#FFF8EB] border border-[#FCC002]/60 rounded-lg p-5 space-y-2">
              <p className="text-xs font-mono font-semibold uppercase text-[#A85F00]">Optional Fleet Relocation</p>
              <p className="text-sm text-neutral-800 leading-relaxed">
                Need help moving stock out of your current Nairobi warehouse? NFC’s in-house vans and 3T–10T trucks can
                collect palletized or cartoned inventory directly into our Industrial Area facility upon assessment approval.
              </p>
            </div>
          </div>

          <div className="lg:col-span-6 space-y-5">
            <div className="aspect-[16/10] rounded-lg overflow-hidden border border-neutral-200">
              <ResilientImage
                src="/assets/aistudio/WhatsApp_Image_2026-11-28_at_10.22.04_PM_87764a5f.jpeg"
                alt="NFC Nairobi call centre team confirming Cash on Delivery orders before dispatch"
                className="w-full h-full object-cover object-top"
                fallbackTitle="Nairobi Call Centre Confirmation Team"
              />
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm">
              {[
                'Pre-dispatch telephone COD confirmation',
                'Six-level Warehouse → Bin stock addresses',
                'Quarantined returns grading before restock',
                'Double-entry KES M-Pesa & bank ledger',
              ].map((benefit) => (
                <div key={benefit} className="flex items-start gap-2 p-3 bg-[#F5F5F5] rounded-md border border-neutral-200">
                  <Check className="w-4 h-4 text-[#16A34A] shrink-0 mt-0.5" />
                  <span className="text-neutral-800 text-xs font-medium">{benefit}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* DEDICATED STRUCTURED SWITCHING ASSESSMENT FORM */}
      <section id="switching-assessment" className="py-16 bg-[#F5F5F5] border-b border-neutral-200">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 space-y-8">
          <div className="space-y-2">
            <p className="text-xs font-mono font-semibold uppercase tracking-wider text-[#A85F00]">
              Structured Switching Assessment · CRM Tracked
            </p>
            <h2 className="font-display font-bold text-3xl tracking-tight text-[#101010]">
              Request Your Switch-to-NFC Migration Plan
            </h2>
            <p className="text-sm text-neutral-600">
              Share your current Kenyan setup below. An NFC Merchant Account Manager will review SKU volume, transfer
              logistics, and settlement terms before any change is made with your existing provider.
            </p>
          </div>

          {leadRef ? (
            <div className="p-8 bg-white border border-neutral-200 rounded-xl space-y-4">
              <div className="flex items-center gap-3 text-[#16A34A]">
                <CheckCircle2 className="w-6 h-6" />
                <h3 className="font-display font-bold text-xl text-[#101010]">Switching Assessment Registered</h3>
              </div>
              <p className="text-sm text-neutral-700 leading-relaxed">
                Your CRM Migration Reference is <span className="font-mono font-bold text-[#101010]">{leadRef}</span>.
                Our Nairobi onboarding manager will coordinate your SKU audit, parallel cutover timeline, and quotation.
                Keep your current provider active until NFC confirms your bin readiness.
              </p>
              <button
                type="button"
                onClick={() => setLeadRef(null)}
                className="px-4 py-2 text-xs font-semibold bg-[#101010] text-white rounded-md hover:bg-[#D58002] transition-colors"
              >
                Submit Another Assessment
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="bg-white border border-neutral-200 rounded-xl p-6 sm:p-8 space-y-5">
              {error && (
                <div className="p-3 text-sm text-[#C9232C] bg-red-50 border border-red-200 rounded-md">{error}</div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                <div>
                  <label className="block text-xs font-semibold text-neutral-700 mb-1.5">Business / Store Name *</label>
                  <input
                    required
                    value={form.business_name}
                    onChange={(e) => setForm({ ...form, business_name: e.target.value })}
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
                  <label className="block text-xs font-semibold text-neutral-700 mb-1.5">Work Email *</label>
                  <input
                    required
                    type="email"
                    value={form.email}
                    onChange={(e) => setForm({ ...form, email: e.target.value })}
                    className="w-full px-3 py-2.5 text-sm border border-neutral-300 rounded-md focus:outline-none focus:border-[#D58002]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-neutral-700 mb-1.5">Phone / WhatsApp (+254) *</label>
                  <input
                    required
                    value={form.phone}
                    onChange={(e) => setForm({ ...form, phone: e.target.value })}
                    placeholder="+254 7XX XXX XXX"
                    className="w-full px-3 py-2.5 text-sm border border-neutral-300 rounded-md focus:outline-none focus:border-[#D58002]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-neutral-700 mb-1.5">Current Fulfilment Setup *</label>
                  <select
                    value={form.current_provider_type}
                    onChange={(e) => setForm({ ...form, current_provider_type: e.target.value })}
                    className="w-full px-3 py-2.5 text-sm border border-neutral-300 rounded-md bg-white focus:outline-none focus:border-[#D58002]"
                  >
                    <option value="Third-Party Fulfilment (3PL)">Existing Kenyan 3PL / Fulfilment Provider</option>
                    <option value="Courier Only + Self-Storage">Courier-Only Riders + Shop / Self-Storage</option>
                    <option value="In-House Team">In-House Packing &amp; Rider Team</option>
                    <option value="Multi-Vendor Split">Split Across Multiple Couriers</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-neutral-700 mb-1.5">Current Stock Location in Kenya</label>
                  <input
                    value={form.current_stock_location}
                    onChange={(e) => setForm({ ...form, current_stock_location: e.target.value })}
                    placeholder="e.g. Industrial Area, CBD, Westlands, Mombasa Rd"
                    className="w-full px-3 py-2.5 text-sm border border-neutral-300 rounded-md focus:outline-none focus:border-[#D58002]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-neutral-700 mb-1.5">Product Categories *</label>
                  <input
                    required
                    value={form.product_categories}
                    onChange={(e) => setForm({ ...form, product_categories: e.target.value })}
                    placeholder="e.g. Beauty, Fashion, Electronics"
                    className="w-full px-3 py-2.5 text-sm border border-neutral-300 rounded-md focus:outline-none focus:border-[#D58002]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-neutral-700 mb-1.5">Storefront URL / Sales Channel</label>
                  <input
                    value={form.website}
                    onChange={(e) => setForm({ ...form, website: e.target.value })}
                    placeholder="Shopify / WooCommerce / Instagram"
                    className="w-full px-3 py-2.5 text-sm border border-neutral-300 rounded-md focus:outline-none focus:border-[#D58002]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-neutral-700 mb-1.5">Monthly Kenyan Orders</label>
                  <input
                    type="number"
                    min={0}
                    value={form.estimated_monthly_orders}
                    onChange={(e) => setForm({ ...form, estimated_monthly_orders: e.target.value })}
                    className="w-full px-3 py-2.5 text-sm border border-neutral-300 rounded-md font-mono tabular-nums focus:outline-none focus:border-[#D58002]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-neutral-700 mb-1.5">Active SKU Count</label>
                  <input
                    type="number"
                    min={0}
                    value={form.sku_count}
                    onChange={(e) => setForm({ ...form, sku_count: e.target.value })}
                    className="w-full px-3 py-2.5 text-sm border border-neutral-300 rounded-md font-mono tabular-nums focus:outline-none focus:border-[#D58002]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-neutral-700 mb-1.5">Preferred Payout Channel</label>
                  <select
                    value={form.preferred_settlement_method}
                    onChange={(e) => setForm({ ...form, preferred_settlement_method: e.target.value })}
                    className="w-full px-3 py-2.5 text-sm border border-neutral-300 rounded-md bg-white focus:outline-none focus:border-[#D58002]"
                  >
                    <option value="MPESA">M-Pesa Business (KES)</option>
                    <option value="LOCAL_BANK">Kenyan Local Bank Transfer (KES)</option>
                    <option value="INTERNATIONAL_BANK">International Wire (USD / GBP / EUR)</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-neutral-700 mb-1.5">Target Cutover Window</label>
                  <input
                    value={form.target_switch_window}
                    onChange={(e) => setForm({ ...form, target_switch_window: e.target.value })}
                    className="w-full px-3 py-2.5 text-sm border border-neutral-300 rounded-md focus:outline-none focus:border-[#D58002]"
                  />
                </div>
              </div>

              <div className="flex items-center gap-2.5">
                <input
                  id="pickup_truck"
                  type="checkbox"
                  checked={form.needs_nfc_pickup_truck}
                  onChange={(e) => setForm({ ...form, needs_nfc_pickup_truck: e.target.checked })}
                  className="w-4 h-4 accent-[#D58002]"
                />
                <label htmlFor="pickup_truck" className="text-sm text-neutral-800">
                  Quote NFC van/truck collection to move our existing Nairobi stock upon migration approval
                </label>
              </div>

              <div>
                <label className="block text-xs font-semibold text-neutral-700 mb-1.5">
                  Current Pain Points &amp; Migration Priorities
                </label>
                <textarea
                  rows={3}
                  value={form.switching_reasons}
                  onChange={(e) => setForm({ ...form, switching_reasons: e.target.value })}
                  placeholder="e.g. High COD cancellations, delayed cash remittances, missing inventory counts, lack of Shopify sync..."
                  className="w-full px-3 py-2.5 text-sm border border-neutral-300 rounded-md focus:outline-none focus:border-[#D58002]"
                />
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="px-6 py-3 text-sm font-semibold bg-[#101010] text-white rounded-md hover:bg-[#D58002] disabled:opacity-50 transition-colors"
              >
                {submitting ? 'Submitting Switching Assessment...' : 'Submit Switching Assessment to NFC'}
              </button>
            </form>
          )}
        </div>
      </section>

      {/* SWITCHING FAQS */}
      <section className="py-14 bg-white">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 space-y-6">
          <h2 className="font-display font-bold text-2xl text-[#101010]">Switching Provider FAQs</h2>
          <div className="divide-y divide-neutral-200 border-y border-neutral-200">
            {SWITCH_FAQS.map((faq) => (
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
