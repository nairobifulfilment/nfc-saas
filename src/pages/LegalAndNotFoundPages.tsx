import React, { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, ShieldCheck, FileText, Compass } from 'lucide-react';
import { SeoHead } from '../components/SeoHead';

export const PrivacyPolicyPage: React.FC = () => {
  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  return (
    <div className="bg-white py-16">
      <SeoHead routeKey="privacy-policy" />
      <div className="max-w-4xl mx-auto px-4 sm:px-6 space-y-8">
        <div className="space-y-3 border-b border-neutral-200 pb-6">
          <div className="inline-flex items-center gap-2 text-xs font-mono font-semibold uppercase tracking-wider text-[#A85F00]">
            <ShieldCheck className="w-4 h-4" />
            Kenya Data Protection Act (2019) Aligned
          </div>
          <h1 className="font-display font-bold text-3xl sm:text-4xl tracking-tight text-[#101010]">
            Privacy Policy — Nairobi Fulfilment Center (NFC)
          </h1>
          <p className="text-sm text-neutral-600">
            Effective Date: November 2026 · Operational Hub: Nairobi, Kenya · Contact: hello@nfc.co.ke
          </p>
        </div>

        <div className="space-y-6 text-sm text-neutral-700 leading-relaxed">
          <section className="space-y-2">
            <h2 className="font-display font-bold text-lg text-[#101010]">1. Data Controller &amp; Scope</h2>
            <p>
              Nairobi Fulfilment Center (&ldquo;NFC&rdquo;, &ldquo;we&rdquo;, &ldquo;our&rdquo;) operates e-commerce
              3PL warehousing, order confirmation call-centre verification, nationwide courier dispatch, Cash on Delivery
              (COD) reconciliation, and merchant settlement services from Nairobi, Kenya under the Kenya Data
              Protection Act, 2019.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="font-display font-bold text-lg text-[#101010]">2. Information We Collect</h2>
            <p>
              We process only information strictly required for lawful fulfilment and courier operations: merchant
              KYC/KYB registration records, SKU inventories, consignor/recipient names, Kenyan delivery addresses and
              landmarks, telephone numbers for delivery confirmation and OTP Proof of Delivery, and verified payout
              beneficiary details.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="font-display font-bold text-lg text-[#101010]">3. Strict Tenant Isolation &amp; Public Tracking Privacy</h2>
            <p>
              Merchant inventory, order volumes, customer phone numbers, and COD financial ledgers are strictly isolated
              per tenant. Public shipment tracking at <code>/track</code> exposes only shipment milestone status and
              general county/zone progress—never buyer identities, full addresses, merchant names, or financial values.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="font-display font-bold text-lg text-[#101010]">4. Security, Retention &amp; Your Rights</h2>
            <p>
              Credentials are protected with salted cryptographic hashing, session tokens are SHA-256 hashed, and
              role-based access controls enforce least-privilege visibility across 21 operational roles. Financial and
              audit records are retained as required by Kenyan tax, commercial, and AML regulations. To request access,
              correction, or deletion of personal data, email <a href="mailto:hello@nfc.co.ke" className="text-[#A85F00] font-semibold underline">hello@nfc.co.ke</a>.
            </p>
          </section>
        </div>
      </div>
    </div>
  );
};

export const TermsOfServicePage: React.FC = () => {
  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  return (
    <div className="bg-white py-16">
      <SeoHead routeKey="terms-of-service" />
      <div className="max-w-4xl mx-auto px-4 sm:px-6 space-y-8">
        <div className="space-y-3 border-b border-neutral-200 pb-6">
          <div className="inline-flex items-center gap-2 text-xs font-mono font-semibold uppercase tracking-wider text-[#A85F00]">
            <FileText className="w-4 h-4" />
            Commercial 3PL &amp; Courier Terms
          </div>
          <h1 className="font-display font-bold text-3xl sm:text-4xl tracking-tight text-[#101010]">
            Terms of Service — Nairobi Fulfilment Center (NFC)
          </h1>
          <p className="text-sm text-neutral-600">
            Governing Law: Republic of Kenya · Operational Origin: Nairobi, Kenya
          </p>
        </div>

        <div className="space-y-6 text-sm text-neutral-700 leading-relaxed">
          <section className="space-y-2">
            <h2 className="font-display font-bold text-lg text-[#101010]">1. Warehousing, 3PL &amp; Inbound Stock</h2>
            <p>
              Merchants retain legal ownership of all inventory stored at NFC Nairobi. Inbound overseas shipments require
              completed customs clearance, applicable duties/taxes, and KEBS/regulatory approvals prior to arrival
              unless separately contracted through licensed customs partners. Local Kenyan merchants migrating from
              existing providers must submit accurate SKU manifests for GRN verification.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="font-display font-bold text-lg text-[#101010]">2. Prohibited &amp; Restricted Items</h2>
            <p>
              NFC strictly prohibits storage or courier transport of illegal, hazardous, explosive, counterfeit,
              unlicensed controlled substances, or merchandise prohibited under Kenyan law. Shipments suspected of
              violating Kenyan regulations may be quarantined or refused.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="font-display font-bold text-lg text-[#101010]">3. On-Demand Courier Tariffs &amp; Delivery Windows</h2>
            <p>
              Published on-demand courier quotes follow distance-based tiers across Motorbike (from KSh 400 / 5 km + KSh
              45/km), Delivery Van (KSh 2,500 / 20 km + KSh 65/km), 3T Truck (KSh 5,500 + KSh 80/km), 5T Truck (KSh
              8,500 + KSh 95/km), and 10T Truck (KSh 12,000 + KSh 105/km). Delivery estimates depend on traffic,
              weather, recipient availability, and landmark accuracy.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="font-display font-bold text-lg text-[#101010]">4. COD Reconciliation &amp; Settlements</h2>
            <p>
              Cash and M-Pesa collections are held in segregated merchant ledgers and credited to withdrawable balances
              after driver handover and Finance verification. Payouts require completed KYC/KYB verification and apply
              the agreed service, COD, and transfer fee schedules.
            </p>
          </section>
        </div>
      </div>
    </div>
  );
};

export const NotFoundPage: React.FC = () => {
  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  return (
    <div className="bg-[#F5F5F5] py-24 min-h-[65vh] flex items-center">
      <SeoHead routeKey="not-found" />
      <div className="max-w-xl mx-auto px-4 sm:px-6 text-center space-y-6 bg-white border border-neutral-200 rounded-xl p-10 shadow-xs">
        <div className="inline-flex items-center justify-center w-12 h-12 rounded-full bg-[#FFF8EB] text-[#D58002]">
          <Compass className="w-6 h-6" />
        </div>
        <div className="space-y-2">
          <p className="text-xs font-mono font-semibold uppercase tracking-wider text-[#A85F00]">404 · Page Not Found</p>
          <h1 className="font-display font-bold text-3xl text-[#101010]">We Couldn&apos;t Find That Page</h1>
          <p className="text-sm text-neutral-600">
            The route you requested does not exist on Nairobi Fulfilment Center. Jump directly to our active tools
            below.
          </p>
        </div>
        <div className="flex flex-wrap items-center justify-center gap-3">
          <Link
            to="/"
            className="inline-flex items-center gap-1.5 px-5 py-2.5 text-xs font-semibold bg-[#D58002] text-white rounded-md hover:bg-[#101010] transition-colors"
          >
            <span>Return Home</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
          <Link
            to="/book-courier"
            className="px-4 py-2.5 text-xs font-semibold border border-neutral-300 text-[#101010] rounded-md hover:border-[#101010]"
          >
            Book Courier
          </Link>
          <Link
            to="/track"
            className="px-4 py-2.5 text-xs font-semibold border border-neutral-300 text-[#101010] rounded-md hover:border-[#101010]"
          >
            Track Shipment
          </Link>
        </div>
      </div>
    </div>
  );
};
