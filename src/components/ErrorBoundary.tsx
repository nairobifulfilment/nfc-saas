import React from 'react';
import { BrandLogo } from './BrandMark';

interface ErrorBoundaryState {
  hasError: boolean;
}

export class ErrorBoundary extends React.Component<{ children: React.ReactNode }, ErrorBoundaryState> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError(): ErrorBoundaryState {
    return { hasError: true };
  }

  override componentDidCatch(error: unknown) {
    console.error('[NFC UI ErrorBoundary]', error);
  }

  override render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-[#F5F5F5] text-[#101010] flex items-center justify-center p-6">
          <div className="max-w-md w-full bg-white border border-neutral-200 rounded-xl p-8 text-center space-y-5 shadow-sm">
            <div className="flex justify-center">
              <BrandLogo className="h-10 w-auto" />
            </div>
            <h1 className="font-display font-bold text-2xl">Something Interrupted This View</h1>
            <p className="text-sm text-neutral-600 leading-relaxed">
              An unexpected display issue occurred. Refresh the page or return to Nairobi Fulfilment Center home.
            </p>
            <div className="flex items-center justify-center gap-3">
              <button
                type="button"
                onClick={() => window.location.reload()}
                className="px-5 py-2.5 text-xs font-semibold bg-[#D58002] text-white rounded-md hover:bg-[#101010] transition-colors"
              >
                Reload Page
              </button>
              <a
                href="/"
                className="px-5 py-2.5 text-xs font-semibold border border-neutral-300 text-[#101010] rounded-md hover:border-[#101010]"
              >
                Return Home
              </a>
            </div>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}
