import React, { useEffect, useState } from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { ErrorBoundary } from './components/ErrorBoundary';
import { PublicLayout } from './components/PublicLayout';
import { HomePage } from './pages/HomePage';
import { InternationalLandingPage } from './pages/InternationalLandingPage';
import { SwitchToNfcPage } from './pages/SwitchToNfcPage';
import { TechnologyPage } from './pages/TechnologyPage';
import { IntegrationsPage } from './pages/IntegrationsPage';
import { KnowledgeArticlePage, KnowledgeIndexPage } from './pages/KnowledgeCenterPages';
import { InternationalCorridorPage } from './pages/InternationalCorridorPage';
import { CorporatePage } from './pages/CorporatePages';
import { BookCourierPage, TrackShipmentPage } from './pages/TrackAndBookPages';
import { LoginPage } from './pages/LoginPage';
import { AdminPlatform } from './pages/AdminPlatform';
import { MerchantPortal } from './pages/MerchantPortal';
import { DriverApp } from './pages/DriverApp';
import { NotFoundPage, PrivacyPolicyPage, TermsOfServicePage } from './pages/LegalAndNotFoundPages';

export default function App() {
  const [mapsQuotaExceeded, setMapsQuotaExceeded] = useState(false);

  useEffect(() => {
    const handler = () => setMapsQuotaExceeded(true);
    window.addEventListener('gmp-quota-exceeded', handler);
    return () => window.removeEventListener('gmp-quota-exceeded', handler);
  }, []);

  return (
    <ErrorBoundary>
      <AuthProvider>
        {mapsQuotaExceeded && (
          <div className="bg-amber-50 border-b border-amber-200 text-amber-900 px-4 py-2.5 text-xs md:text-sm text-center sticky top-0 z-50 shadow-sm">
            <span>
              Google Maps Platform quota reached. If you are the app owner, visit{' '}
              <a
                href="https://developers.google.com/maps/ai/ai-studio?utm_campaign=gmp_mcp_codeassist_v1_aistudio#quota_exceeded_errors"
                target="_blank"
                rel="noopener noreferrer"
                className="underline font-semibold text-amber-950 hover:text-amber-800"
              >
                maps developer site
              </a>{' '}
              for instructions to update your account.
            </span>
          </div>
        )}
        <BrowserRouter>
          <Routes>
            {/* Corporate Website Routes */}
            <Route path="/" element={<PublicLayout><HomePage /></PublicLayout>} />
            <Route
              path="/international-ecommerce-fulfilment/"
              element={<PublicLayout><InternationalLandingPage /></PublicLayout>}
            />
            <Route
              path="/international-ecommerce-fulfilment"
              element={<Navigate to="/international-ecommerce-fulfilment/" replace />}
            />
            <Route path="/switch-to-nfc/" element={<PublicLayout><SwitchToNfcPage /></PublicLayout>} />
            <Route path="/switch-to-nfc" element={<Navigate to="/switch-to-nfc/" replace />} />
            <Route path="/sell-in-kenya/:corridor" element={<PublicLayout><InternationalCorridorPage /></PublicLayout>} />
            <Route path="/technology" element={<PublicLayout><TechnologyPage /></PublicLayout>} />
            <Route path="/integrations" element={<PublicLayout><IntegrationsPage /></PublicLayout>} />
            <Route path="/resources" element={<PublicLayout><KnowledgeIndexPage /></PublicLayout>} />
            <Route path="/resources/:slug" element={<PublicLayout><KnowledgeArticlePage /></PublicLayout>} />

            <Route path="/enter-kenya" element={<PublicLayout><CorporatePage pageKey="enter-kenya" /></PublicLayout>} />
            <Route path="/ecommerce-fulfilment" element={<PublicLayout><CorporatePage pageKey="ecommerce-fulfilment" /></PublicLayout>} />
            <Route path="/3pl-fulfilment-kenya" element={<PublicLayout><CorporatePage pageKey="3pl-fulfilment-kenya" /></PublicLayout>} />
            <Route path="/order-fulfilment-nairobi" element={<PublicLayout><CorporatePage pageKey="order-fulfilment-nairobi" /></PublicLayout>} />
            <Route path="/warehousing" element={<PublicLayout><CorporatePage pageKey="warehousing" /></PublicLayout>} />
            <Route path="/inventory-management" element={<PublicLayout><CorporatePage pageKey="inventory-management" /></PublicLayout>} />
            <Route path="/courier-services" element={<PublicLayout><CorporatePage pageKey="courier-services" /></PublicLayout>} />
            <Route path="/same-day-courier-nairobi" element={<PublicLayout><CorporatePage pageKey="same-day-courier-nairobi" /></PublicLayout>} />
            <Route path="/nationwide-delivery-kenya" element={<PublicLayout><CorporatePage pageKey="nationwide-delivery-kenya" /></PublicLayout>} />
            <Route path="/shopify-fulfilment-kenya" element={<PublicLayout><CorporatePage pageKey="shopify-fulfilment-kenya" /></PublicLayout>} />
            <Route path="/woocommerce-fulfilment-kenya" element={<PublicLayout><CorporatePage pageKey="woocommerce-fulfilment-kenya" /></PublicLayout>} />
            <Route path="/cod-settlements" element={<PublicLayout><CorporatePage pageKey="cod-settlements" /></PublicLayout>} />
            <Route path="/industries" element={<PublicLayout><CorporatePage pageKey="industries" /></PublicLayout>} />
            <Route path="/about" element={<PublicLayout><CorporatePage pageKey="about" /></PublicLayout>} />
            <Route path="/contact" element={<PublicLayout><CorporatePage pageKey="contact" /></PublicLayout>} />
            <Route path="/privacy-policy" element={<PublicLayout><PrivacyPolicyPage /></PublicLayout>} />
            <Route path="/terms-of-service" element={<PublicLayout><TermsOfServicePage /></PublicLayout>} />
            <Route path="/track" element={<PublicLayout><TrackShipmentPage /></PublicLayout>} />
            <Route path="/book-courier" element={<PublicLayout><BookCourierPage /></PublicLayout>} />
            <Route path="/login" element={<PublicLayout><LoginPage /></PublicLayout>} />

            {/* Enterprise Operational Portals */}
            <Route path="/admin/*" element={<AdminPlatform />} />
            <Route path="/merchant/*" element={<MerchantPortal />} />
            <Route path="/driver/*" element={<DriverApp />} />

            {/* 404 Fallback */}
            <Route path="*" element={<PublicLayout><NotFoundPage /></PublicLayout>} />
          </Routes>
        </BrowserRouter>
      </AuthProvider>
    </ErrorBoundary>
  );
}
