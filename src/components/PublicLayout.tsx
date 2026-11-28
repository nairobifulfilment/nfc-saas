import React, { useEffect, useRef, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import {
  ArrowRight,
  BookOpen,
  Boxes,
  ChevronDown,
  Clock,
  Code2,
  Globe2,
  Headset,
  Mail,
  Menu,
  MessageCircle,
  PackageCheck,
  PackageSearch,
  Phone,
  RotateCcw,
  ShieldCheck,
  Truck,
  User,
  Wallet,
  X,
} from 'lucide-react';
import { BrandLogo } from './BrandMark';
import { useAuth } from '../context/AuthContext';

export const PublicLayout: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [openMenu, setOpenMenu] = useState<'services' | 'markets' | null>(null);
  const headerRef = useRef<HTMLElement | null>(null);
  const hoverCloseTimerRef = useRef<number | null>(null);
  const { user } = useAuth();
  const location = useLocation();

  const clearCloseTimer = () => {
    if (hoverCloseTimerRef.current !== null) {
      window.clearTimeout(hoverCloseTimerRef.current);
      hoverCloseTimerRef.current = null;
    }
  };

  const handleHoverOpen = (menu: 'services' | 'markets') => {
    clearCloseTimer();
    setOpenMenu(menu);
  };

  const handleScheduleClose = () => {
    clearCloseTimer();
    hoverCloseTimerRef.current = window.setTimeout(() => {
      setOpenMenu(null);
    }, 110);
  };

  const handleImmediateClose = () => {
    clearCloseTimer();
    setOpenMenu(null);
  };

  useEffect(() => {
    setOpenMenu(null);
    setMobileOpen(false);
  }, [location.pathname, location.search]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') handleImmediateClose();
    };
    const onClickOutside = (e: MouseEvent) => {
      if (headerRef.current && !headerRef.current.contains(e.target as Node)) {
        handleImmediateClose();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    document.addEventListener('mousedown', onClickOutside);
    return () => {
      clearCloseTimer();
      window.removeEventListener('keydown', onKeyDown);
      document.removeEventListener('mousedown', onClickOutside);
    };
  }, []);

  const portalHref =
    user?.role === 'DRIVER'
      ? '/driver'
      : user?.merchant_id
      ? '/merchant'
      : user
      ? '/admin'
      : '/login';

  const portalLabel = user ? `Workspace (${user.full_name.split(' ')[0]})` : 'Customer and merchant login';

  return (
    <div className="min-h-screen flex flex-col bg-white text-[#101010]">
      <header ref={headerRef} className="sticky top-0 z-40">
        {/* Top Utility Bar */}
        <div className="bg-[#101010] text-neutral-300 border-b border-neutral-800 text-xs">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 h-9 flex items-center justify-between gap-4">
            <div className="flex items-center gap-5 overflow-hidden">
              <a
                href="tel:+254728639230"
                className="inline-flex items-center gap-1.5 hover:text-[#FCC002] transition-colors whitespace-nowrap shrink-0"
              >
                <Phone className="w-3.5 h-3.5 text-[#FCC002]" />
                <span className="font-mono">+254 728 639 230</span>
              </a>
              <a
                href="mailto:hello@nfc.co.ke"
                className="hidden sm:inline-flex items-center gap-1.5 hover:text-[#FCC002] transition-colors whitespace-nowrap shrink-0"
              >
                <Mail className="w-3.5 h-3.5 text-[#FCC002]" />
                <span>hello@nfc.co.ke</span>
              </a>
            </div>

            <div className="flex items-center gap-5">
              <Link
                to="/track"
                className="inline-flex items-center gap-1.5 hover:text-[#FCC002] transition-colors whitespace-nowrap shrink-0"
              >
                <PackageSearch className="w-3.5 h-3.5 text-[#FCC002]" />
                <span>Track a parcel</span>
              </Link>
              <Link
                to={portalHref}
                className="inline-flex items-center gap-1.5 hover:text-[#FCC002] transition-colors whitespace-nowrap shrink-0"
              >
                <User className="w-3.5 h-3.5 text-[#FCC002]" />
                <span>{portalLabel}</span>
              </Link>
            </div>
          </div>
        </div>

        {/* Main White Navigation Bar */}
        <div
          className="bg-white/95 backdrop-blur-md border-b border-neutral-200 relative"
          onMouseLeave={handleScheduleClose}
        >
          <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-6">
            {/* Zone 1: Brand */}
            <Link
              to="/"
              onMouseEnter={handleImmediateClose}
              className="flex items-center gap-3 whitespace-nowrap shrink-0 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#D58002] rounded-sm"
            >
              <BrandLogo className="h-9 w-auto" />
              <span className="hidden xl:inline font-display font-semibold text-sm tracking-tight text-[#101010] whitespace-nowrap shrink-0">
                Nairobi Fulfilment Center
              </span>
            </Link>

            {/* Zone 2: Mega-menu & Concise Single-Line Links */}
            <nav className="hidden lg:flex items-center gap-5 text-sm font-medium text-neutral-700" aria-label="Primary Navigation">
              <button
                type="button"
                aria-expanded={openMenu === 'services'}
                onMouseEnter={() => handleHoverOpen('services')}
                onMouseLeave={handleScheduleClose}
                onClick={() => {
                  clearCloseTimer();
                  setOpenMenu((m) => (m === 'services' ? null : 'services'));
                }}
                className={`inline-flex items-center gap-1 py-2 border-b-2 transition-colors whitespace-nowrap shrink-0 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#D58002] rounded-sm ${
                  openMenu === 'services'
                    ? 'border-[#D58002] text-[#101010]'
                    : 'border-transparent hover:text-[#101010]'
                }`}
              >
                <span>Services</span>
                <ChevronDown className={`w-3.5 h-3.5 transition-transform ${openMenu === 'services' ? 'rotate-180 text-[#D58002]' : ''}`} />
              </button>

              <button
                type="button"
                aria-expanded={openMenu === 'markets'}
                onMouseEnter={() => handleHoverOpen('markets')}
                onMouseLeave={handleScheduleClose}
                onClick={() => {
                  clearCloseTimer();
                  setOpenMenu((m) => (m === 'markets' ? null : 'markets'));
                }}
                className={`inline-flex items-center gap-1 py-2 border-b-2 transition-colors whitespace-nowrap shrink-0 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#D58002] rounded-sm ${
                  openMenu === 'markets'
                    ? 'border-[#D58002] text-[#101010]'
                    : 'border-transparent hover:text-[#101010]'
                }`}
              >
                <span>Markets</span>
                <ChevronDown className={`w-3.5 h-3.5 transition-transform ${openMenu === 'markets' ? 'rotate-180 text-[#D58002]' : ''}`} />
              </button>

              <Link
                to="/book-courier"
                onMouseEnter={handleImmediateClose}
                className={`whitespace-nowrap shrink-0 py-2 border-b-2 transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-[#D58002] rounded-sm ${
                  location.pathname === '/book-courier'
                    ? 'border-[#D58002] text-[#101010]'
                    : 'border-transparent hover:text-[#101010] hover:border-neutral-300'
                }`}
              >
                Book Courier
              </Link>

              <Link
                to="/technology"
                onMouseEnter={handleImmediateClose}
                className={`whitespace-nowrap shrink-0 py-2 border-b-2 transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-[#D58002] rounded-sm ${
                  location.pathname === '/technology'
                    ? 'border-[#D58002] text-[#101010]'
                    : 'border-transparent hover:text-[#101010] hover:border-neutral-300'
                }`}
              >
                Technology
              </Link>

              <Link
                to="/resources"
                onMouseEnter={handleImmediateClose}
                className={`whitespace-nowrap shrink-0 py-2 border-b-2 transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-[#D58002] rounded-sm ${
                  location.pathname.startsWith('/resources')
                    ? 'border-[#D58002] text-[#101010]'
                    : 'border-transparent hover:text-[#101010] hover:border-neutral-300'
                }`}
              >
                Guides
              </Link>
            </nav>

            {/* Zone 3: Conversion Actions */}
            <div className="flex items-center gap-2.5 shrink-0" onMouseEnter={handleImmediateClose}>
              <Link
                to="/switch-to-nfc/"
                className="hidden sm:inline-flex items-center justify-center px-3.5 py-2 text-xs font-semibold border border-neutral-300 text-[#101010] rounded-md hover:border-[#101010] transition-colors whitespace-nowrap shrink-0"
              >
                Switch to NFC
              </Link>
              <Link
                to="/contact"
                className="hidden sm:inline-flex items-center justify-center px-4 py-2 text-xs font-semibold bg-[#D58002] text-white rounded-md hover:bg-[#101010] transition-colors whitespace-nowrap shrink-0"
              >
                Get a Quote
              </Link>
              <button
                type="button"
                onClick={() => setMobileOpen((v) => !v)}
                aria-label="Toggle navigation menu"
                className="lg:hidden min-h-[44px] min-w-[44px] inline-flex items-center justify-center text-[#101010] rounded-md border border-neutral-200"
              >
                {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
              </button>
            </div>
          </div>

          {/* MEGA MENU 1: SERVICES FLYOUT */}
          {openMenu === 'services' && (
            <div
              onMouseEnter={clearCloseTimer}
              onMouseLeave={handleScheduleClose}
              className="hidden lg:block absolute inset-x-0 top-full bg-white border-b border-neutral-200 shadow-2xl"
            >
              <div className="max-w-7xl mx-auto px-6 py-7 grid grid-cols-12 gap-7">
                <div className="col-span-4 bg-[#F5F5F5] border border-neutral-200 rounded-xl p-6 flex flex-col justify-between space-y-5">
                  <div className="space-y-2">
                    <p className="text-[11px] font-mono font-semibold uppercase tracking-wider text-[#A85F00]">
                      Nairobi Fulfilment Center
                    </p>
                    <h3 className="font-display font-bold text-xl text-[#101010]">Fulfilment &amp; Courier Services</h3>
                    <p className="text-xs text-neutral-600 leading-relaxed">
                      Six-level Nairobi warehousing, confirmation-gated pick &amp; pack, 47-county courier fleet, and
                      double-entry COD reconciliation.
                    </p>
                  </div>
                  <div className="space-y-3">
                    <Link
                      to="/contact"
                      onClick={handleImmediateClose}
                      className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 text-xs font-semibold bg-[#D58002] text-white rounded-lg hover:bg-[#101010] transition-colors"
                    >
                      <span>Request Fulfilment Quote</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </Link>
                    <div className="flex items-center justify-between gap-2">
                      <Link
                        to="/switch-to-nfc/"
                        onClick={handleImmediateClose}
                        className="inline-flex items-center gap-1 text-xs font-semibold text-[#A85F00] hover:text-[#101010]"
                      >
                        <span>Switch Provider to NFC</span>
                        <ArrowRight className="w-3.5 h-3.5" />
                      </Link>
                      <Link
                        to="/3pl-fulfilment-kenya"
                        onClick={handleImmediateClose}
                        className="inline-flex items-center gap-1 text-xs font-semibold text-[#101010] hover:text-[#A85F00]"
                      >
                        <span>3PL Architecture</span>
                        <ArrowRight className="w-3.5 h-3.5" />
                      </Link>
                    </div>
                  </div>
                </div>

                <div className="col-span-8 grid grid-cols-4 gap-5 text-xs">
                  <div className="space-y-3">
                    <p className="text-[10px] font-mono font-semibold uppercase tracking-wider text-neutral-500">
                      Core Fulfilment
                    </p>
                    <Link to="/warehousing" className="block p-2.5 rounded-lg hover:bg-[#F5F5F5] transition-colors space-y-1">
                      <div className="flex items-center gap-2 font-semibold text-[#101010]">
                        <PackageCheck className="w-4 h-4 text-[#D58002]" />
                        <span>Warehousing &amp; 3PL</span>
                      </div>
                      <p className="text-neutral-500 leading-snug">Bin-level storage &amp; ASN/GRN receiving.</p>
                    </Link>
                    <Link to="/order-fulfilment-nairobi" className="block p-2.5 rounded-lg hover:bg-[#F5F5F5] transition-colors space-y-1">
                      <div className="flex items-center gap-2 font-semibold text-[#101010]">
                        <Boxes className="w-4 h-4 text-[#D58002]" />
                        <span>Order Fulfilment Nairobi</span>
                      </div>
                      <p className="text-neutral-500 leading-snug">Confirmation-gated pick, pack &amp; QC.</p>
                    </Link>
                    <Link to="/inventory-management" className="block p-2.5 rounded-lg hover:bg-[#F5F5F5] transition-colors space-y-1">
                      <div className="flex items-center gap-2 font-semibold text-[#101010]">
                        <ShieldCheck className="w-4 h-4 text-[#D58002]" />
                        <span>Inventory Control</span>
                      </div>
                      <p className="text-neutral-500 leading-snug">Isolated SKU balances &amp; cycle counts.</p>
                    </Link>
                  </div>

                  <div className="space-y-3">
                    <p className="text-[10px] font-mono font-semibold uppercase tracking-wider text-neutral-500">
                      Delivery &amp; Fleet
                    </p>
                    <Link to="/book-courier" className="block p-2.5 rounded-lg bg-[#FFF8EB] border border-[#FCC002]/40 hover:border-[#D58002] transition-colors space-y-1">
                      <div className="flex items-center gap-2 font-semibold text-[#101010]">
                        <Clock className="w-4 h-4 text-[#D58002]" />
                        <span>On-Demand Courier</span>
                      </div>
                      <p className="text-neutral-600 leading-snug">Motorbike, Van &amp; 3T–10T live GPS quote.</p>
                    </Link>
                    <Link to="/same-day-courier-nairobi" className="block p-2.5 rounded-lg hover:bg-[#F5F5F5] transition-colors space-y-1">
                      <div className="flex items-center gap-2 font-semibold text-[#101010]">
                        <Truck className="w-4 h-4 text-[#D58002]" />
                        <span>Same-Day Nairobi</span>
                      </div>
                      <p className="text-neutral-500 leading-snug">Express CBD, Westlands &amp; Metro riders.</p>
                    </Link>
                    <Link to="/nationwide-delivery-kenya" className="block p-2.5 rounded-lg hover:bg-[#F5F5F5] transition-colors space-y-1">
                      <div className="flex items-center gap-2 font-semibold text-[#101010]">
                        <Globe2 className="w-4 h-4 text-[#D58002]" />
                        <span>Nationwide 47 Counties</span>
                      </div>
                      <p className="text-neutral-500 leading-snug">Mombasa, Kisumu, Nakuru &amp; upcountry.</p>
                    </Link>
                  </div>

                  <div className="space-y-3">
                    <p className="text-[10px] font-mono font-semibold uppercase tracking-wider text-neutral-500">
                      COD &amp; Storefronts
                    </p>
                    <Link to="/cod-settlements" className="block p-2.5 rounded-lg hover:bg-[#F5F5F5] transition-colors space-y-1">
                      <div className="flex items-center gap-2 font-semibold text-[#101010]">
                        <Wallet className="w-4 h-4 text-[#D58002]" />
                        <span>COD &amp; Remittance</span>
                      </div>
                      <p className="text-neutral-500 leading-snug">Double-entry KES collection &amp; FX payouts.</p>
                    </Link>
                    <Link to="/shopify-fulfilment-kenya" className="block p-2.5 rounded-lg hover:bg-[#F5F5F5] transition-colors space-y-1">
                      <div className="flex items-center gap-2 font-semibold text-[#101010]">
                        <Code2 className="w-4 h-4 text-[#D58002]" />
                        <span>Shopify Fulfilment</span>
                      </div>
                      <p className="text-neutral-500 leading-snug">Shopify COD confirmation &amp; dispatch.</p>
                    </Link>
                    <Link to="/woocommerce-fulfilment-kenya" className="block p-2.5 rounded-lg hover:bg-[#F5F5F5] transition-colors space-y-1">
                      <div className="flex items-center gap-2 font-semibold text-[#101010]">
                        <Headset className="w-4 h-4 text-[#D58002]" />
                        <span>WooCommerce Fulfilment</span>
                      </div>
                      <p className="text-neutral-500 leading-snug">WordPress store sync to Nairobi WMS.</p>
                    </Link>
                  </div>

                  <div className="space-y-3">
                    <p className="text-[10px] font-mono font-semibold uppercase tracking-wider text-neutral-500">
                      Platform &amp; Growth
                    </p>
                    <Link
                      to="/switch-to-nfc/"
                      onClick={handleImmediateClose}
                      className="block p-2.5 rounded-lg bg-[#FFF8EB] border border-[#FCC002]/40 hover:border-[#D58002] transition-colors space-y-1"
                    >
                      <div className="flex items-center gap-2 font-semibold text-[#101010]">
                        <RotateCcw className="w-4 h-4 text-[#D58002]" />
                        <span>Switch Provider to NFC</span>
                      </div>
                      <p className="text-neutral-600 leading-snug">Kenya sellers migrating stock with zero downtime.</p>
                    </Link>
                    <Link
                      to="/technology"
                      onClick={handleImmediateClose}
                      className="block p-2.5 rounded-lg hover:bg-[#F5F5F5] transition-colors space-y-1"
                    >
                      <div className="flex items-center gap-2 font-semibold text-[#101010]">
                        <Code2 className="w-4 h-4 text-[#D58002]" />
                        <span>NFC Technology</span>
                      </div>
                      <p className="text-neutral-500 leading-snug">Merchant portal, WMS, Call Centre &amp; Finance.</p>
                    </Link>
                    <Link
                      to="/integrations"
                      onClick={handleImmediateClose}
                      className="block p-2.5 rounded-lg hover:bg-[#F5F5F5] transition-colors space-y-1"
                    >
                      <div className="flex items-center gap-2 font-semibold text-[#101010]">
                        <BookOpen className="w-4 h-4 text-[#D58002]" />
                        <span>Integrations Directory</span>
                      </div>
                      <p className="text-neutral-500 leading-snug">Live APIs, Sheets, M-Pesa &amp; SMS statuses.</p>
                    </Link>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* MEGA MENU 2: MARKETS FLYOUT */}
          {openMenu === 'markets' && (
            <div
              onMouseEnter={clearCloseTimer}
              onMouseLeave={handleScheduleClose}
              className="hidden lg:block absolute inset-x-0 top-full bg-white border-b border-neutral-200 shadow-2xl"
            >
              <div className="max-w-7xl mx-auto px-6 py-7 grid grid-cols-12 gap-7">
                <div className="col-span-4 bg-[#F5F5F5] border border-neutral-200 rounded-xl p-6 flex flex-col justify-between space-y-5">
                  <div className="space-y-2">
                    <p className="text-[11px] font-mono font-semibold uppercase tracking-wider text-[#A85F00]">
                      Kenya &amp; Global Corridors
                    </p>
                    <h3 className="font-display font-bold text-xl text-[#101010]">Kenyan Switchers &amp; Global Brands</h3>
                    <p className="text-xs text-neutral-600 leading-relaxed">
                      Serving both established Kenyan brands migrating from unreliable 3PLs and international sellers
                      across China, Nigeria, Ghana, USA, UK, UAE, Europe &amp; Asia fulfilling from Nairobi.
                    </p>
                  </div>
                  <div className="space-y-2.5">
                    <Link
                      to="/switch-to-nfc/"
                      onClick={handleImmediateClose}
                      className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 text-xs font-semibold bg-[#D58002] text-white rounded-lg hover:bg-[#101010] transition-colors"
                    >
                      <span>Already in Kenya? Switch to NFC</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </Link>
                    <div className="flex items-center justify-between gap-2 pt-0.5">
                      <Link
                        to="/international-ecommerce-fulfilment/"
                        onClick={handleImmediateClose}
                        className="inline-flex items-center gap-1 text-xs font-semibold text-[#101010] hover:text-[#A85F00]"
                      >
                        <span>Start Selling in Kenya</span>
                        <ArrowRight className="w-3.5 h-3.5" />
                      </Link>
                      <Link
                        to="/enter-kenya"
                        onClick={handleImmediateClose}
                        className="inline-flex items-center gap-1 text-xs font-semibold text-[#A85F00] hover:text-[#101010]"
                      >
                        <span>Market Guide</span>
                        <ArrowRight className="w-3.5 h-3.5" />
                      </Link>
                    </div>
                  </div>
                </div>

                <div className="col-span-8 grid grid-cols-3 gap-6 text-xs">
                  <div className="space-y-2">
                    <p className="text-[10px] font-mono font-semibold uppercase tracking-wider text-neutral-500">
                      Kenya Operations &amp; Coverage
                    </p>
                    <Link
                      to="/switch-to-nfc/"
                      onClick={handleImmediateClose}
                      className="block p-2.5 rounded-lg bg-[#FFF8EB] border border-[#FCC002]/50 hover:border-[#D58002] transition-colors"
                    >
                      <p className="font-semibold text-[#101010]">Kenya Merchants Switching to NFC</p>
                      <p className="text-neutral-600 mt-0.5">Parallel stock migration, GRN count &amp; M-Pesa payouts</p>
                    </Link>
                    <Link
                      to="/same-day-courier-nairobi"
                      onClick={handleImmediateClose}
                      className="block p-2.5 rounded-lg border border-transparent hover:border-neutral-200 hover:bg-[#F5F5F5] transition-colors"
                    >
                      <p className="font-semibold text-[#101010]">Nairobi &amp; Greater Metro</p>
                      <p className="text-neutral-500 mt-0.5">Same-day CBD, Westlands, JKIA, Thika &amp; Syokimau</p>
                    </Link>
                    <Link
                      to="/nationwide-delivery-kenya"
                      onClick={handleImmediateClose}
                      className="block p-2.5 rounded-lg border border-transparent hover:border-neutral-200 hover:bg-[#F5F5F5] transition-colors"
                    >
                      <p className="font-semibold text-[#101010]">All 47 Kenyan Counties</p>
                      <p className="text-neutral-500 mt-0.5">Mombasa, Kisumu, Nakuru, Eldoret &amp; upcountry corridors</p>
                    </Link>
                  </div>

                  <div className="space-y-2.5">
                    <p className="text-[10px] font-mono font-semibold uppercase tracking-wider text-neutral-500">
                      Africa &amp; Middle East Corridors
                    </p>
                    {[
                      {
                        to: '/sell-in-kenya/nigeria-to-kenya',
                        name: 'Nigeria Sellers → Kenya',
                        sub: 'Lagos / Abuja D2C brands fulfilling from Nairobi',
                      },
                      {
                        to: '/sell-in-kenya/ghana-to-kenya',
                        name: 'Ghana & West Africa → Kenya',
                        sub: 'Accra, Senegal & Benin brands scaling East Africa',
                      },
                      {
                        to: '/sell-in-kenya/uae-to-kenya',
                        name: 'UAE & MENA → Kenya',
                        sub: 'Dubai, Tunisia & Morocco inbound stock to Nairobi',
                      },
                    ].map((c) => (
                      <Link
                        key={c.name}
                        to={c.to}
                        onClick={handleImmediateClose}
                        className="block p-2.5 rounded-lg border border-transparent hover:border-neutral-200 hover:bg-[#F5F5F5] transition-colors"
                      >
                        <p className="font-semibold text-[#101010]">{c.name}</p>
                        <p className="text-neutral-500 mt-0.5">{c.sub}</p>
                      </Link>
                    ))}
                  </div>

                  <div className="space-y-2.5">
                    <p className="text-[10px] font-mono font-semibold uppercase tracking-wider text-neutral-500">
                      Asia, UK &amp; Americas Corridors
                    </p>
                    {[
                      {
                        to: '/sell-in-kenya/china-to-kenya',
                        name: 'China & East Asia → Kenya',
                        sub: 'Shenzhen, Guangzhou & Yiwu cargo → Nairobi hub',
                      },
                      {
                        to: '/sell-in-kenya/uk-to-kenya',
                        name: 'UK & Europe → Kenya',
                        sub: 'London, EU, Ukraine & Russia D2C sellers entering Kenya',
                      },
                      {
                        to: '/sell-in-kenya/usa-to-kenya',
                        name: 'USA & North America → Kenya',
                        sub: 'American brands serving Kenyan buyers locally',
                      },
                    ].map((c) => (
                      <Link
                        key={c.name}
                        to={c.to}
                        onClick={handleImmediateClose}
                        className="block p-2.5 rounded-lg border border-transparent hover:border-neutral-200 hover:bg-[#F5F5F5] transition-colors"
                      >
                        <p className="font-semibold text-[#101010]">{c.name}</p>
                        <p className="text-neutral-500 mt-0.5">{c.sub}</p>
                      </Link>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Mobile Drawer */}
          {mobileOpen && (
            <div className="lg:hidden border-t border-neutral-200 bg-white px-4 py-4 space-y-2 max-h-[80vh] overflow-y-auto">
              {[
                { to: '/', label: 'Home' },
                { to: '/switch-to-nfc/', label: 'Already in Kenya · Switch to NFC' },
                { to: '/international-ecommerce-fulfilment/', label: 'International Brands · Sell in Kenya' },
                { to: '/book-courier', label: 'Request On-Demand Courier' },
                { to: '/track', label: 'Track a Parcel' },
                { to: '/technology', label: 'NFC Technology Platform' },
                { to: '/integrations', label: 'Storefront & API Integrations' },
                { to: '/3pl-fulfilment-kenya', label: '3PL Fulfilment Kenya' },
                { to: '/order-fulfilment-nairobi', label: 'Order Fulfilment Nairobi' },
                { to: '/same-day-courier-nairobi', label: 'Same-Day Courier Nairobi' },
                { to: '/nationwide-delivery-kenya', label: 'Nationwide 47-County Delivery' },
                { to: '/warehousing', label: 'Warehousing & 3PL' },
                { to: '/cod-settlements', label: 'COD & Merchant Settlements' },
                { to: '/resources', label: 'Logistics Knowledge Centre (15 Guides)' },
                { to: '/about', label: 'About NFC' },
                { to: '/contact', label: 'Get a Fulfilment Quote' },
                { to: portalHref, label: portalLabel },
              ].map((item) => (
                <Link
                  key={item.to}
                  to={item.to}
                  onClick={() => setMobileOpen(false)}
                  className="block py-2 px-3 text-sm font-medium text-neutral-800 hover:bg-[#F5F5F5] rounded-md"
                >
                  {item.label}
                </Link>
              ))}
            </div>
          )}
        </div>
      </header>

      <main className="flex-1">{children}</main>

      {/* Subtle Floating Quick Contact Trigger */}
      <Link
        to="/contact"
        aria-label="Contact Nairobi Fulfilment Center"
        title="Speak with NFC Operations"
        className="fixed bottom-5 right-5 z-30 w-12 h-12 rounded-full bg-[#16A34A] text-white shadow-lg hover:bg-[#101010] transition-colors flex items-center justify-center"
      >
        <MessageCircle className="w-5 h-5" />
      </Link>

      {/* Corporate Footer */}
      <footer className="bg-[#101010] text-neutral-300 border-t border-neutral-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-14 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-10">
          <div className="lg:col-span-2 space-y-4">
            <BrandLogo className="h-11 w-auto" />
            <p className="text-sm font-display font-semibold text-white">Nairobi Fulfilment Center (NFC)</p>
            <p className="text-xs tracking-wider text-[#FCC002] font-semibold">STORE · FULFIL · DELIVER</p>
            <p className="text-sm text-neutral-400 max-w-md leading-relaxed">
              Nairobi&apos;s premier e-commerce fulfilment company serving all 47 counties in Kenya. Central Nairobi 3PL
              warehousing, COD confirmation call centre, nationwide courier fleet, M-Pesa settlements &amp; cross-border
              merchant payouts.
            </p>
            <p className="text-xs text-neutral-500">
              Enterprise Road, Industrial Area, Nairobi, Kenya · +254 728 639 230 · hello@nfc.co.ke
            </p>
          </div>

          <div className="space-y-3">
            <h3 className="text-xs font-semibold text-white uppercase tracking-wider">Acquisition &amp; Corridors</h3>
            <ul className="space-y-2 text-sm">
              <li><Link to="/switch-to-nfc/" className="hover:text-[#FCC002] transition-colors">Switch 3PL Provider</Link></li>
              <li><Link to="/international-ecommerce-fulfilment/" className="hover:text-[#FCC002] transition-colors">International Fulfilment</Link></li>
              <li><Link to="/enter-kenya" className="hover:text-[#FCC002] transition-colors">Enter the Kenyan Market</Link></li>
              <li><Link to="/sell-in-kenya/china-to-kenya" className="hover:text-[#FCC002] transition-colors">China → Kenya Fulfilment</Link></li>
              <li><Link to="/sell-in-kenya/nigeria-to-kenya" className="hover:text-[#FCC002] transition-colors">Nigeria → Kenya Fulfilment</Link></li>
              <li><Link to="/sell-in-kenya/ghana-to-kenya" className="hover:text-[#FCC002] transition-colors">Ghana → Kenya Fulfilment</Link></li>
              <li><Link to="/sell-in-kenya/uk-to-kenya" className="hover:text-[#FCC002] transition-colors">UK → Kenya Fulfilment</Link></li>
              <li><Link to="/sell-in-kenya/usa-to-kenya" className="hover:text-[#FCC002] transition-colors">USA → Kenya Fulfilment</Link></li>
              <li><Link to="/sell-in-kenya/uae-to-kenya" className="hover:text-[#FCC002] transition-colors">UAE → Kenya Fulfilment</Link></li>
            </ul>
          </div>

          <div className="space-y-3">
            <h3 className="text-xs font-semibold text-white uppercase tracking-wider">Fulfilment &amp; Courier</h3>
            <ul className="space-y-2 text-sm">
              <li><Link to="/3pl-fulfilment-kenya" className="hover:text-[#FCC002] transition-colors">3PL Fulfilment Kenya</Link></li>
              <li><Link to="/order-fulfilment-nairobi" className="hover:text-[#FCC002] transition-colors">Order Fulfilment Nairobi</Link></li>
              <li><Link to="/warehousing" className="hover:text-[#FCC002] transition-colors">Warehousing &amp; Bins</Link></li>
              <li><Link to="/inventory-management" className="hover:text-[#FCC002] transition-colors">Inventory Management</Link></li>
              <li><Link to="/book-courier" className="hover:text-[#FCC002] transition-colors">Book On-Demand Courier</Link></li>
              <li><Link to="/same-day-courier-nairobi" className="hover:text-[#FCC002] transition-colors">Same-Day Courier Nairobi</Link></li>
              <li><Link to="/nationwide-delivery-kenya" className="hover:text-[#FCC002] transition-colors">Nationwide 47-County Delivery</Link></li>
              <li><Link to="/cod-settlements" className="hover:text-[#FCC002] transition-colors">COD &amp; Merchant Settlements</Link></li>
            </ul>
          </div>

          <div className="space-y-3">
            <h3 className="text-xs font-semibold text-white uppercase tracking-wider">Platform &amp; Guides</h3>
            <ul className="space-y-2 text-sm">
              <li><Link to="/technology" className="hover:text-[#FCC002] transition-colors">Technology Platform</Link></li>
              <li><Link to="/integrations" className="hover:text-[#FCC002] transition-colors">Integrations Directory</Link></li>
              <li><Link to="/shopify-fulfilment-kenya" className="hover:text-[#FCC002] transition-colors">Shopify Fulfilment Kenya</Link></li>
              <li><Link to="/woocommerce-fulfilment-kenya" className="hover:text-[#FCC002] transition-colors">WooCommerce Fulfilment Kenya</Link></li>
              <li><Link to="/resources" className="hover:text-[#FCC002] transition-colors">Knowledge Centre (15 Guides)</Link></li>
              <li><Link to="/about" className="hover:text-[#FCC002] transition-colors">About NFC</Link></li>
              <li><Link to="/contact" className="hover:text-[#FCC002] transition-colors">Contact &amp; Quote</Link></li>
              <li><Link to="/track" className="hover:text-[#FCC002] transition-colors">Track a Shipment</Link></li>
              <li><Link to="/login" className="hover:text-[#FCC002] transition-colors">Merchant &amp; Admin Login</Link></li>
            </ul>
          </div>
        </div>

        <div className="border-t border-neutral-800">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 py-5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs text-neutral-500">
            <p>© {new Date().getFullYear()} Nairobi Fulfilment Center (NFC). Serving Nairobi &amp; All 47 Counties in Kenya.</p>
            <div className="flex flex-wrap items-center gap-4">
              <Link to="/privacy-policy" className="hover:text-[#FCC002] transition-colors">Privacy Policy</Link>
              <Link to="/terms-of-service" className="hover:text-[#FCC002] transition-colors">Terms of Service</Link>
              <span>Kenya Data Protection Act (2019) Aligned</span>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
};
