import React, { useEffect } from 'react';
import { Link, useParams } from 'react-router-dom';
import { AlertTriangle, ArrowRight, Check, ChevronRight, Globe2, Plane, Ship, Wallet } from 'lucide-react';
import { ResilientImage } from '../components/BrandMark';
import { SeoHead } from '../components/SeoHead';
import { NotFoundPage } from './LegalAndNotFoundPages';

export interface CorridorGuide {
  slug: string;
  originName: string;
  headline: string;
  subheadline: string;
  inboundPathways: string;
  freightSummary: string;
  payoutGuidance: string;
  merchantChecklist: string[];
  faqs: Array<{ q: string; a: string }>;
}

export const INTERNATIONAL_CORRIDORS: CorridorGuide[] = [
  {
    slug: 'china-to-kenya',
    originName: 'China',
    headline: 'China to Kenya E-Commerce Fulfilment From Our Nairobi Hub.',
    subheadline:
      'Chinese suppliers, Shenzhen electronics brands, and Guangzhou D2C sellers hold cleared inventory in Nairobi so Kenyan shoppers receive same-day or next-day delivery instead of waiting weeks for cross-border mail.',
    inboundPathways: 'Air Cargo via JKIA Nairobi · Ocean FCL/LCL via Port of Mombasa → Nairobi',
    freightSummary:
      'Manufacturers and trading companies dispatch commercial shipments from Shenzhen, Guangzhou, Yiwu, or Ningbo with licensed freight forwarders and customs brokers into Nairobi. Once customs clearance finishes, NFC receives cartons at our Industrial Area facility and issues an official GRN.',
    payoutGuidance:
      'Collected KES Cash on Delivery and M-Pesa proceeds reconcile against your SKU ledger and settle via approved international SWIFT/IBAN USD/CNY bank wires or compliant Alipay corridors subject to KYC/KYB and provider approval.',
    merchantChecklist: [
      'Prepare commercial invoice, packing list, HS codes, and KEBS compliance certificates prior to shipping',
      'Barcoding cartons cleanly in China before dispatch cuts Nairobi receiving turnaround',
      'Set competitive KES pricing incorporating Kenyan freight, duty, and local delivery costs',
    ],
    faqs: [
      {
        q: 'Does NFC have a warehouse inside China?',
        a: 'No. NFC operates its warehousing and fulfilment facility in Nairobi, Kenya. Chinese merchants ship cleared cargo via freight forwarders into Nairobi where NFC executes receiving, storage, confirmation calls, delivery, and remittance.',
      },
      {
        q: 'Can Chinese brands use Cash on Delivery in Kenya?',
        a: 'Yes. Kenyan buyers inspect and pay in KES via M-Pesa or cash after telephone confirmation by NFC’s Nairobi call centre, eliminating upfront buyer distrust.',
      },
    ],
  },
  {
    slug: 'nigeria-to-kenya',
    originName: 'Nigeria',
    headline: 'Nigerian Brands Selling in Kenya via Nairobi Fulfilment Infrastructure.',
    subheadline:
      'Expand your Lagos or Abuja D2C skincare, apparel, health, or consumer brand into East Africa’s largest digital market without leasing warehouses or managing Kenyan riders remotely.',
    inboundPathways: 'Air Freight (LOS/ABV → NBO JKIA) · Consolidated Commercial Consignments',
    freightSummary:
      'Nigerian online retailers already familiar with high-touch Cash on Delivery workflows will recognize Kenya’s confirmation-gated buyer behaviour. Ship cleared merchandise via regional air cargo into Jomo Kenyatta International Airport (JKIA) for direct GRN intake at NFC Nairobi.',
    payoutGuidance:
      'Sales collected in KES are reconciled cleanly by NFC Finance and settled via approved international USD/NGN SWIFT wire or compliant partner corridors following KYB/beneficiary clearance.',
    merchantChecklist: [
      'Adapt checkout flows for Safaricom M-Pesa and landmark-based Nairobi/county delivery notes',
      'Verify cosmetic, food, or wellness permits with Kenyan regulatory counsel prior to airlift',
      'Use NFC’s Nairobi Call Centre confirmation before dispatch to protect East African margins',
    ],
    faqs: [
      {
        q: 'Does NFC operate local offices inside Nigeria?',
        a: 'No. NFC operates physically in Nairobi, Kenya and supports Nigerian founders remotely through our Merchant Portal and Nairobi account team.',
      },
    ],
  },
  {
    slug: 'ghana-to-kenya',
    originName: 'Ghana',
    headline: 'Ghanaian Merchants Entering Kenya From One Central Nairobi Hub.',
    subheadline:
      'Accra beauty, shea, fashion, and lifestyle brands serve Kenyan buyers rapidly by staging cleared stock inside NFC Nairobi with localized telephone confirmation and M-Pesa/cash COD collection.',
    inboundPathways: 'Air Freight (ACC → NBO JKIA) · Cleared Commercial Stock Intake',
    freightSummary:
      'Rather than shipping expensive individual express parcels from Ghana per order, ship consolidated commercial cartons into Nairobi via your freight partner. NFC bar-codes units into isolated storage bins and ships individual Kenyan orders same-day or next-day.',
    payoutGuidance:
      'Itemized KES ledger statements track gross cash/M-Pesa receipts, local fulfilment fees, FX rates, and approved cross-border bank wire disbursements.',
    merchantChecklist: [
      'Stage fastest-selling top 10–20 SKUs first into Nairobi to test Kenyan demand cleanly',
      'Provide expiry/batch codes on packaged beauty and natural care products upon ASN entry',
    ],
    faqs: [
      {
        q: 'How do Ghanaian merchants monitor Nairobi stock levels?',
        a: 'Your NFC Merchant Portal displays live available, reserved, damaged, quarantined, and in-transit SKU quantities immediately after GRN put-away.',
      },
    ],
  },
  {
    slug: 'usa-to-kenya',
    originName: 'USA',
    headline: 'US E-Commerce Brands Fulfilling Kenyan Orders Locally From Nairobi.',
    subheadline:
      'Deliver American retail, tech accessories, health, and specialty brands across Kenya with 24-hour urban delivery, local telephone confirmation, and audited double-entry financial reporting.',
    inboundPathways: 'Air Cargo to JKIA Nairobi · Ocean Container Routes via Mombasa',
    freightSummary:
      'US Shopify and WooCommerce operators frequently face high cart abandonment in Kenya when offering USD-only cards and multi-week international postal shipping. Pre-positioning cleared stock at NFC Nairobi turns cross-border latency into same-day local speed.',
    payoutGuidance:
      'All Kenyan KES collections sit in segregated merchant payable accounts with double-entry audit trails, remitting approved balances via USD international wire transfers.',
    merchantChecklist: [
      'Enable local KES checkout currency & Cash on Delivery / M-Pesa options alongside card payments',
      'Maintain strict SKU standardization between US Shopify catalogues and Nairobi barcodes',
    ],
    faqs: [
      {
        q: 'Does NFC handle US export or Kenyan import tax exemptions automatically?',
        a: 'No. Freight routing, customs clearance, import duties, VAT, and product compliance remain the merchant’s responsibility with their licensed customs broker.',
      },
    ],
  },
  {
    slug: 'uk-to-kenya',
    originName: 'UK',
    headline: 'UK E-Commerce Fulfilment in Kenya: Local Nairobi 3PL Operations.',
    subheadline:
      'Enable UK retail and diaspora-focused brands to deliver across Nairobi and Kenya’s 47 counties within days instead of incurring high international courier surcharges on every parcel.',
    inboundPathways: 'Air Freight (LHR → NBO JKIA) · Consolidated Commercial Consignments',
    freightSummary:
      'Ship cleared commercial stock directly to Nairobi via your UK freight forwarder. NFC executes blind unit verification, issues official GRNs, runs telephone confirmation in English and Swahili, picks and packs orders, and manages last-mile POD.',
    payoutGuidance:
      'Transparent KES-to-GBP/USD remittance statements detail every delivery receipt, fulfilment fee, FX conversion rate, and SWIFT transfer reference.',
    merchantChecklist: [
      'Consolidate commercial stock via air freight rather than high per-parcel international couriers',
      'Use Shopify or WooCommerce webhook integration for real-time UK-to-Nairobi order visibility',
    ],
    faqs: [
      {
        q: 'Can UK teams track failed deliveries and returned items remotely?',
        a: 'Yes. Every failed delivery lists a standardized reason code, and physical returns remain in quarantine pending inspection grading inside your Merchant Portal.',
      },
    ],
  },
  {
    slug: 'uae-to-kenya',
    originName: 'UAE',
    headline: 'UAE & Dubai Merchants Selling Into Kenya via NFC Nairobi.',
    subheadline:
      'Move electronics, fragrances, fashion, and wholesale merchandise smoothly down the Dubai–Nairobi trade lane with local warehousing, high-security bin tracking, and M-Pesa/cash COD settlement.',
    inboundPathways: 'Rapid Direct Air Cargo (DXB/AUH → NBO JKIA) · Mombasa Ocean Lanes',
    freightSummary:
      'Dubai traders enjoy frequent wide-body air cargo access into Nairobi’s JKIA airport. Once your customs broker completes Kenyan clearance, NFC receives pallets and cartons rapidly, logs serial/batch records, and starts same-day Nairobi order dispatch.',
    payoutGuidance:
      'Approved proceeds collected in KES reconcile cleanly in double-entry payable ledgers for AED/USD international wire payouts upon KYC verification.',
    merchantChecklist: [
      'Stage high-value electronics inside NFC’s access-controlled Zone C racking with OTP POD',
      'Provide batch and expiry attributes on fragrances, skincare, and personal care items',
    ],
    faqs: [
      {
        q: 'How fast can orders ship across Nairobi once cargo arrives from Dubai?',
        a: 'Once your customs broker clears shipment into NFC Nairobi and GRN put-away finishes, confirmed Nairobi orders enter same-day and next-day dispatch queues immediately.',
      },
    ],
  },
];

export const InternationalCorridorPage: React.FC<{ slugOverride?: string }> = ({ slugOverride }) => {
  const { corridor } = useParams();
  const slug = slugOverride || corridor || '';
  const data = INTERNATIONAL_CORRIDORS.find((c) => c.slug === slug);

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [slug]);

  if (!data) {
    return <NotFoundPage />;
  }

  return (
    <div className="bg-white">
      <SeoHead routeKey={`corridor:${data.slug}`} customFaqs={data.faqs} />

      <section className="bg-[#101010] text-white py-16 border-b border-neutral-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-7 space-y-5">
            <nav aria-label="Breadcrumb" className="flex items-center gap-1.5 text-xs text-neutral-400">
              <Link to="/" className="hover:text-[#FCC002] transition-colors">
                Home
              </Link>
              <ChevronRight className="w-3.5 h-3.5" />
              <Link to="/international-ecommerce-fulfilment/" className="hover:text-[#FCC002] transition-colors">
                International Market Entry
              </Link>
              <ChevronRight className="w-3.5 h-3.5" />
              <span className="text-[#FCC002] font-medium">{data.originName} → Kenya</span>
            </nav>

            <p className="text-xs font-mono uppercase tracking-wider text-[#FCC002]">
              International Market Entry · {data.originName} to Nairobi, Kenya
            </p>
            <h1 className="font-display font-bold text-3xl sm:text-5xl tracking-tight text-balance">
              {data.headline}
            </h1>
            <p className="text-base text-neutral-300 leading-relaxed max-w-2xl">{data.subheadline}</p>
            <div className="flex flex-wrap gap-3 pt-1">
              <Link
                to={`/international-ecommerce-fulfilment/?origin=${encodeURIComponent(data.originName)}`}
                className="inline-flex items-center gap-2 px-6 py-3 text-sm font-semibold bg-[#D58002] text-white rounded-md hover:bg-[#FCC002] hover:text-[#101010] transition-colors"
              >
                <span>Apply From {data.originName}</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
              <Link
                to="/cod-settlements"
                className="inline-flex items-center gap-2 px-5 py-3 text-sm font-semibold border border-neutral-600 text-white rounded-md hover:border-[#FCC002] hover:text-[#FCC002] transition-colors"
              >
                Review Settlement Model
              </Link>
            </div>
          </div>

          <div className="lg:col-span-5 aspect-[16/10] rounded-lg overflow-hidden border border-neutral-700 shadow-lg">
            <ResilientImage
              src="/assets/aistudio/Hero_828462ca.png"
              alt={`Nairobi Fulfilment Center receiving and fulfilling ${data.originName} e-commerce brand orders`}
              className="w-full h-full object-cover object-top"
              fallbackTitle={`${data.originName} to Kenya Fulfilment`}
            />
          </div>
        </div>
      </section>

      <section className="py-16 bg-[#F5F5F5] border-b border-neutral-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="bg-white border border-neutral-200 rounded-xl p-6 space-y-2.5">
            <div className="flex items-center gap-2 text-[#A85F00]">
              <Plane className="w-4 h-4" />
              <Ship className="w-4 h-4" />
              <span className="text-xs font-mono font-semibold uppercase">Inbound Corridor</span>
            </div>
            <h2 className="font-display font-bold text-lg text-[#101010]">Pre-Cleared Arrival Into Nairobi</h2>
            <p className="text-xs font-mono text-[#A85F00]">{data.inboundPathways}</p>
            <p className="text-sm text-neutral-600 leading-relaxed">{data.freightSummary}</p>
          </div>

          <div className="bg-white border border-neutral-200 rounded-xl p-6 space-y-2.5">
            <div className="flex items-center gap-2 text-[#A85F00]">
              <Wallet className="w-4 h-4" />
              <span className="text-xs font-mono font-semibold uppercase">Collection &amp; Remittance</span>
            </div>
            <h2 className="font-display font-bold text-lg text-[#101010]">KES COD to Approved Cross-Border Payout</h2>
            <p className="text-sm text-neutral-600 leading-relaxed">{data.payoutGuidance}</p>
          </div>

          <div className="bg-white border border-neutral-200 rounded-xl p-6 space-y-2.5">
            <div className="flex items-center gap-2 text-[#C9232C]">
              <AlertTriangle className="w-4 h-4" />
              <span className="text-xs font-mono font-semibold uppercase">Scope &amp; Boundaries</span>
            </div>
            <h2 className="font-display font-bold text-lg text-[#101010]">Clear Legal &amp; Operational Split</h2>
            <p className="text-sm text-neutral-600 leading-relaxed">
              NFC operates exclusively in Nairobi, Kenya and does not maintain offices in {data.originName}. Export freight,
              Kenyan customs clearance, import duties/VAT, and product permits remain the merchant&apos;s responsibility
              with licensed brokers.
            </p>
          </div>
        </div>
      </section>

      <section className="py-16 bg-white border-b border-neutral-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 grid grid-cols-1 lg:grid-cols-12 gap-10">
          <div className="lg:col-span-6 space-y-4">
            <h2 className="font-display font-bold text-2xl text-[#101010]">
              Operational Checklist for {data.originName} Merchants
            </h2>
            <div className="space-y-3">
              {data.merchantChecklist.map((item) => (
                <div key={item} className="flex items-start gap-2.5 p-4 bg-[#F5F5F5] border border-neutral-200 rounded-lg">
                  <Check className="w-4 h-4 text-[#16A34A] shrink-0 mt-0.5" />
                  <span className="text-sm text-neutral-800">{item}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="lg:col-span-6 space-y-4">
            <h2 className="font-display font-bold text-2xl text-[#101010]">Corridor FAQs</h2>
            <div className="space-y-3">
              {data.faqs.map((faq) => (
                <div key={faq.q} className="border border-neutral-200 rounded-lg p-5 space-y-1.5">
                  <h3 className="font-display font-semibold text-base text-[#101010]">{faq.q}</h3>
                  <p className="text-sm text-neutral-600 leading-relaxed">{faq.a}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section className="py-12 bg-[#F5F5F5]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 space-y-4">
          <div className="flex items-center gap-2 text-xs font-mono text-[#A85F00] uppercase font-semibold">
            <Globe2 className="w-4 h-4" />
            <span>Explore Other International Trade Corridors Into Nairobi</span>
          </div>
          <div className="flex flex-wrap gap-3">
            {INTERNATIONAL_CORRIDORS.filter((c) => c.slug !== data.slug).map((c) => (
              <Link
                key={c.slug}
                to={`/sell-in-kenya/${c.slug}`}
                className="px-4 py-2 text-xs font-semibold bg-white border border-neutral-300 rounded-md hover:border-[#D58002] transition-colors"
              >
                {c.originName} → Kenya
              </Link>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
};
