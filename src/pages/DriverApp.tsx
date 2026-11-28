import React, { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { CheckCircle2, LogOut, MapPin, Package, Phone, RefreshCw, Truck, Wallet, XCircle } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { BrandLogo } from '../components/BrandMark';

export const DriverApp: React.FC = () => {
  const { user, clearSession, apiFetch } = useAuth();
  const navigate = useNavigate();
  const [tab, setTab] = useState<'deliveries' | 'courier' | 'handover'>('deliveries');
  const [orders, setOrders] = useState<any[]>([]);
  const [courierParcels, setCourierParcels] = useState<any[]>([]);
  const [handovers, setHandovers] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [feedback, setFeedback] = useState<{ type: 'ok' | 'err'; msg: string } | null>(null);
  const [podForms, setPodForms] = useState<
    Record<number, { otp: string; sig: string; method: string; ref: string; failReason: string }>
  >({});

  useEffect(() => {
    document.title = 'NFC Driver & Rider App | Nairobi Fulfilment Center';
    if (!user) {
      navigate('/login', { replace: true });
    }
  }, [user, navigate]);

  const loadAssignments = useCallback(async () => {
    if (!user) return;
    setLoading(true);
    try {
      const data = await apiFetch('/api/driver/assignments');
      setOrders(data.orders || []);
      setCourierParcels(data.courierParcels || []);
      setHandovers(data.pendingHandovers || []);
    } catch (err: any) {
      setFeedback({ type: 'err', msg: err.message });
    } finally {
      setLoading(false);
    }
  }, [user, apiFetch]);

  useEffect(() => {
    void loadAssignments();
  }, [loadAssignments]);

  const runAction = async (fn: () => Promise<void>, okMsg: string) => {
    setFeedback(null);
    try {
      await fn();
      setFeedback({ type: 'ok', msg: okMsg });
      await loadAssignments();
    } catch (err: any) {
      setFeedback({ type: 'err', msg: err.message });
    }
  };

  if (!user) return null;

  const pendingHandoverIds = handovers
    .filter((h) => h.driver_handover_status === 'PENDING_HANDOVER')
    .map((h) => h.id);

  const pendingHandoverSum = handovers
    .filter((h) => h.driver_handover_status === 'PENDING_HANDOVER')
    .reduce((sum, h) => sum + Number(h.collected_amount_kes || 0), 0);

  return (
    <div className="min-h-screen bg-[#F5F5F5] text-[#101010] pb-24 lg:pb-10">
      {/* Compact Sticky Top App Bar (<= 56px) */}
      <header className="sticky top-0 z-30 h-14 bg-[#101010] text-white px-4 flex items-center justify-between border-b border-neutral-800">
        <div className="flex items-center gap-3 min-w-0">
          <Link to="/" className="shrink-0">
            <BrandLogo className="h-7 w-auto" />
          </Link>
          <span className="font-display font-semibold text-sm truncate">Driver Dispatch · {user.full_name}</span>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => loadAssignments()}
            className="min-h-[44px] min-w-[44px] inline-flex items-center justify-center text-neutral-300 hover:text-white"
            aria-label="Refresh assignments"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
          </button>
          <button
            type="button"
            onClick={() => {
              clearSession();
              navigate('/login');
            }}
            className="min-h-[44px] min-w-[44px] inline-flex items-center justify-center text-neutral-300 hover:text-white"
            aria-label="Sign out"
          >
            <LogOut className="w-4 h-4" />
          </button>
        </div>
      </header>

      {/* Desktop Top Segmented Switcher (hidden on mobile where bottom tab bar is used) */}
      <div className="hidden lg:block bg-white border-b border-neutral-200">
        <div className="max-w-6xl mx-auto px-6 py-3 flex items-center justify-between">
          <div className="flex items-center gap-2">
            {[
              { id: 'deliveries' as const, label: `Fulfilment Deliveries (${orders.length})` },
              { id: 'courier' as const, label: `Courier Parcels (${courierParcels.length})` },
              { id: 'handover' as const, label: `EOD COD Handover (${pendingHandoverIds.length})` },
            ].map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => setTab(t.id)}
                className={`px-4 py-2 text-xs font-semibold rounded-md transition-colors ${
                  tab === t.id ? 'bg-[#101010] text-white' : 'bg-[#F5F5F5] text-neutral-700 hover:bg-neutral-200'
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>
          {user.role !== 'DRIVER' && (
            <Link to="/admin" className="text-xs font-semibold text-[#A85F00] hover:underline">
              Return to Admin Console
            </Link>
          )}
        </div>
      </div>

      <main className="max-w-6xl mx-auto p-4 sm:p-6 space-y-5">
        {feedback && (
          <div
            className={`p-3.5 rounded-xl border text-sm ${
              feedback.type === 'ok'
                ? 'bg-emerald-50 border-emerald-200 text-emerald-900'
                : 'bg-red-50 border-red-200 text-[#C9232C]'
            }`}
          >
            {feedback.msg}
          </div>
        )}

        {tab === 'deliveries' && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {orders.length === 0 ? (
              <div className="md:col-span-2 lg:col-span-3 bg-white border border-neutral-200 rounded-2xl p-8 text-center text-sm text-neutral-500">
                No active deliveries assigned right now. Dispatched orders appear here immediately.
              </div>
            ) : (
              orders.map((o) => {
                const f = podForms[o.id] || {
                  otp: '',
                  sig: '',
                  method: 'MPESA',
                  ref: '',
                  failReason: '',
                };
                const setF = (patch: Partial<typeof f>) =>
                  setPodForms({ ...podForms, [o.id]: { ...f, ...patch } });

                return (
                  <div key={o.id} className="bg-white border border-neutral-200 rounded-2xl p-5 flex flex-col justify-between gap-4">
                    <div className="space-y-3">
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <p className="font-mono text-xs font-bold text-[#A85F00]">{o.order_ref}</p>
                          <p className="font-mono text-[11px] text-neutral-500">{o.tracking_number}</p>
                        </div>
                        <span className="font-mono text-xs font-semibold text-[#101010]">{o.status}</span>
                      </div>

                      <div className="space-y-1.5 text-sm">
                        <p className="font-display font-bold text-base">{o.customer_name}</p>
                        <p className="flex items-center gap-1.5 text-neutral-700 text-xs">
                          <Phone className="w-3.5 h-3.5 text-[#D58002]" />
                          <span className="font-mono">{o.customer_phone}</span>
                        </p>
                        <p className="flex items-start gap-1.5 text-neutral-700 text-xs">
                          <MapPin className="w-3.5 h-3.5 text-[#D58002] shrink-0 mt-0.5" />
                          <span>{o.delivery_address} · {o.delivery_zone}</span>
                        </p>
                      </div>

                      <div className="p-3 bg-[#F5F5F5] rounded-xl flex items-center justify-between text-xs">
                        <span className="text-neutral-600">Expected Collection ({o.payment_type})</span>
                        <span className="font-mono font-bold text-sm text-[#101010] tabular-nums">
                          KES {Number(o.cod_amount_kes).toLocaleString()}
                        </span>
                      </div>
                    </div>

                    {['DISPATCHED', 'OUT_FOR_DELIVERY'].includes(o.status) && (
                      <div className="space-y-2.5 pt-3 border-t border-neutral-100">
                        <div className="grid grid-cols-2 gap-2">
                          <input
                            placeholder="Recipient OTP *"
                            value={f.otp}
                            onChange={(e) => setF({ otp: e.target.value })}
                            className="px-3 py-2.5 text-xs border border-neutral-300 rounded-lg font-mono"
                          />
                          <input
                            placeholder="Recipient Name *"
                            value={f.sig}
                            onChange={(e) => setF({ sig: e.target.value })}
                            className="px-3 py-2.5 text-xs border border-neutral-300 rounded-lg"
                          />
                        </div>
                        {o.payment_type === 'COD' && (
                          <div className="grid grid-cols-2 gap-2">
                            <select
                              value={f.method}
                              onChange={(e) => setF({ method: e.target.value })}
                              className="px-3 py-2.5 text-xs border border-neutral-300 rounded-lg bg-white"
                            >
                              <option value="MPESA">M-Pesa</option>
                              <option value="CASH">Cash</option>
                              <option value="DIGITAL">Digital Channel</option>
                            </select>
                            <input
                              placeholder="M-Pesa / Receipt Ref"
                              value={f.ref}
                              onChange={(e) => setF({ ref: e.target.value })}
                              className="px-3 py-2.5 text-xs border border-neutral-300 rounded-lg font-mono"
                            />
                          </div>
                        )}

                        <button
                          type="button"
                          onClick={() =>
                            runAction(
                              () =>
                                apiFetch(`/api/driver/deliveries/${o.id}/complete`, {
                                  method: 'POST',
                                  body: JSON.stringify({
                                    pod_otp: f.otp,
                                    pod_signature_name: f.sig,
                                    collection_method: f.method,
                                    payment_reference: f.ref,
                                  }),
                                }),
                              `Delivery ${o.order_ref} completed with POD.`
                            )
                          }
                          className="w-full min-h-[44px] bg-[#16A34A] text-white text-xs font-semibold rounded-xl flex items-center justify-center gap-2"
                        >
                          <CheckCircle2 className="w-4 h-4" />
                          Complete Delivery & Record COD
                        </button>

                        <div className="flex gap-2">
                          <input
                            placeholder="Failed delivery reason..."
                            value={f.failReason}
                            onChange={(e) => setF({ failReason: e.target.value })}
                            className="flex-1 px-3 py-2 text-xs border border-neutral-300 rounded-lg"
                          />
                          <button
                            type="button"
                            onClick={() =>
                              runAction(
                                () =>
                                  apiFetch(`/api/driver/deliveries/${o.id}/fail`, {
                                    method: 'POST',
                                    body: JSON.stringify({ failure_reason: f.failReason || 'Customer unreachable' }),
                                  }),
                                `Logged failed attempt for ${o.order_ref}.`
                              )
                            }
                            className="min-h-[44px] px-3 bg-[#C9232C] text-white text-xs font-semibold rounded-xl inline-flex items-center gap-1"
                          >
                            <XCircle className="w-4 h-4" />
                            Fail
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                );
              })
            )}
          </div>
        )}

        {tab === 'courier' && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {courierParcels.length === 0 ? (
              <div className="md:col-span-2 lg:col-span-3 bg-white border border-neutral-200 rounded-2xl p-8 text-center text-sm text-neutral-500">
                No standalone courier parcels assigned.
              </div>
            ) : (
              courierParcels.map((p) => (
                <div key={p.id} className="bg-white border border-neutral-200 rounded-2xl p-5 space-y-2 text-xs">
                  <div className="flex justify-between font-mono font-bold">
                    <span className="text-[#A85F00]">{p.booking_ref}</span>
                    <span>{p.status}</span>
                  </div>
                  <p className="text-sm font-semibold">{p.recipient_name} ({p.recipient_phone})</p>
                  <p className="text-neutral-600">{p.pickup_location} → {p.destination}</p>
                  <p className="font-mono text-neutral-500">{p.delivery_zone} · {p.urgency}</p>
                </div>
              ))
            )}
          </div>
        )}

        {tab === 'handover' && (
          <div className="space-y-4">
            <div className="bg-white border border-neutral-200 rounded-2xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <p className="text-xs text-neutral-500">Pending End-of-Day Cash / M-Pesa Handover</p>
                <p className="font-mono text-2xl font-bold tabular-nums text-[#101010] mt-1">
                  KES {pendingHandoverSum.toLocaleString()}
                </p>
                <p className="text-xs text-neutral-500 mt-0.5">
                  Note: Drivers cannot edit expected COD fees or delete collection records.
                </p>
              </div>
              {pendingHandoverIds.length > 0 && (
                <button
                  type="button"
                  onClick={() =>
                    runAction(
                      () =>
                        apiFetch('/api/driver/handover', {
                          method: 'POST',
                          body: JSON.stringify({ collection_ids: pendingHandoverIds }),
                        }),
                      `Completed handover for ${pendingHandoverIds.length} COD collection(s).`
                    )
                  }
                  className="min-h-[48px] px-5 bg-[#D58002] text-white text-xs font-semibold rounded-xl hover:bg-[#A85F00]"
                >
                  Submit EOD Handover ({pendingHandoverIds.length})
                </button>
              )}
            </div>

            <div className="bg-white border border-neutral-200 rounded-2xl divide-y divide-neutral-100 text-xs">
              {handovers.length === 0 ? (
                <p className="p-6 text-center text-neutral-500">No COD collections recorded yet.</p>
              ) : (
                handovers.map((h) => (
                  <div key={h.id} className="p-4 flex items-center justify-between gap-4">
                    <div>
                      <p className="font-mono font-semibold">{h.order_ref} · {h.collection_method}</p>
                      <p className="text-neutral-500 font-mono">{h.payment_reference}</p>
                    </div>
                    <div className="text-right">
                      <p className="font-mono font-bold tabular-nums">KES {Number(h.collected_amount_kes).toLocaleString()}</p>
                      <p className="font-mono text-[11px] text-neutral-500">{h.driver_handover_status}</p>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        )}
      </main>

      {/* Fixed Bottom Tab Bar on Mobile (Ergonomic Thumb Zone <= 64px) */}
      <nav className="lg:hidden fixed bottom-0 left-0 right-0 z-40 bg-white/95 backdrop-blur-md border-t border-neutral-200 grid grid-cols-3 h-16">
        <button
          type="button"
          onClick={() => setTab('deliveries')}
          className={`flex flex-col items-center justify-center min-h-[44px] ${
            tab === 'deliveries' ? 'text-[#D58002]' : 'text-neutral-500'
          }`}
        >
          <Truck className="w-5 h-5" />
          <span className="text-[10px] font-medium mt-1">Deliveries</span>
        </button>
        <button
          type="button"
          onClick={() => setTab('courier')}
          className={`flex flex-col items-center justify-center min-h-[44px] ${
            tab === 'courier' ? 'text-[#D58002]' : 'text-neutral-500'
          }`}
        >
          <Package className="w-5 h-5" />
          <span className="text-[10px] font-medium mt-1">Courier</span>
        </button>
        <button
          type="button"
          onClick={() => setTab('handover')}
          className={`flex flex-col items-center justify-center min-h-[44px] ${
            tab === 'handover' ? 'text-[#D58002]' : 'text-neutral-500'
          }`}
        >
          <Wallet className="w-5 h-5" />
          <span className="text-[10px] font-medium mt-1">Handover</span>
        </button>
      </nav>
    </div>
  );
};
