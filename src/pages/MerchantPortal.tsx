import React, { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Boxes,
  ClipboardList,
  Code2,
  Globe2,
  LifeBuoy,
  LogOut,
  PackageCheck,
  RefreshCw,
  RotateCcw,
  Wallet,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { BrandLogo } from '../components/BrandMark';

type MerchantTab =
  | 'overview'
  | 'inventory'
  | 'shipments'
  | 'orders'
  | 'returns'
  | 'finance'
  | 'settlements'
  | 'integrations'
  | 'support';

export const MerchantPortal: React.FC = () => {
  const { user, merchant, clearSession, apiFetch } = useAuth();
  const navigate = useNavigate();
  const [tab, setTab] = useState<MerchantTab>('overview');
  const [loading, setLoading] = useState(false);
  const [feedback, setFeedback] = useState<{ type: 'ok' | 'err'; msg: string } | null>(null);

  const [analytics, setAnalytics] = useState<any>(null);
  const [inventory, setInventory] = useState<any[]>([]);
  const [movements, setMovements] = useState<any[]>([]);
  const [shipments, setShipments] = useState<any[]>([]);
  const [orders, setOrders] = useState<any[]>([]);
  const [returnsList, setReturnsList] = useState<any[]>([]);
  const [codCollections, setCodCollections] = useState<any[]>([]);
  const [ledger, setLedger] = useState<any>({ entries: [], balance_kes: 0 });
  const [settlements, setSettlements] = useState<any[]>([]);
  const [beneficiaries, setBeneficiaries] = useState<any[]>([]);
  const [integrations, setIntegrations] = useState<any[]>([]);
  const [tickets, setTickets] = useState<any[]>([]);
  const [notifications, setNotifications] = useState<any[]>([]);

  const [asnForm, setAsnForm] = useState({
    supplier_name: '',
    origin_country: '',
    shipment_ref: '',
    customs_clearance_ref: '',
    appointment_date: new Date().toISOString().slice(0, 10),
    sku: '',
    barcode: '',
    product_name: '',
    expected_qty: '50',
    unit_value_kes: '1500',
  });

  const [orderForm, setOrderForm] = useState({
    external_order_id: '',
    customer_name: '',
    customer_phone: '+2547',
    delivery_address: '',
    delivery_zone: 'NBO-CBD',
    payment_type: 'COD',
    cod_amount_kes: '2500',
    sku: '',
    quantity: '1',
  });

  const [benForm, setBenForm] = useState({
    beneficiary_name: '',
    beneficiary_country: '',
    channel: 'INTERNATIONAL_BANK',
    bank_name: '',
    account_number: '',
    swift_bic: '',
    iban: '',
    mobile_money_number: '',
    settlement_currency: 'USD',
  });

  const [ticketForm, setTicketForm] = useState({ subject: '', category: 'OPERATIONS', message: '' });

  useEffect(() => {
    document.title = 'International Merchant Portal | Nairobi Fulfilment Center';
    if (!user) {
      navigate('/login', { replace: true });
    } else if (!user.merchant_id) {
      navigate('/admin', { replace: true });
    }
  }, [user, navigate]);

  const loadData = useCallback(async () => {
    if (!user?.merchant_id) return;
    setLoading(true);
    try {
      const results = await Promise.allSettled([
        apiFetch('/api/analytics/executive'),
        apiFetch('/api/inventory'),
        apiFetch('/api/inventory/movements'),
        apiFetch('/api/wms/shipments'),
        apiFetch('/api/orders'),
        apiFetch('/api/returns'),
        apiFetch('/api/finance/cod'),
        apiFetch('/api/finance/ledger'),
        apiFetch('/api/finance/settlements'),
        apiFetch('/api/beneficiaries'),
        apiFetch('/api/integrations'),
        apiFetch('/api/support/tickets'),
        apiFetch('/api/notifications'),
      ]);
      const pick = <T,>(idx: number, fb: T): T =>
        results[idx].status === 'fulfilled' ? (results[idx] as PromiseFulfilledResult<any>).value : fb;

      setAnalytics(pick(0, null));
      setInventory(pick(1, { items: [] }).items || []);
      setMovements(pick(2, { movements: [] }).movements || []);
      setShipments(pick(3, { shipments: [] }).shipments || []);
      setOrders(pick(4, { orders: [] }).orders || []);
      setReturnsList(pick(5, { returns: [] }).returns || []);
      setCodCollections(pick(6, { collections: [] }).collections || []);
      setLedger(pick(7, { entries: [], balance_kes: 0 }));
      setSettlements(pick(8, { settlements: [] }).settlements || []);
      setBeneficiaries(pick(9, { beneficiaries: [] }).beneficiaries || []);
      setIntegrations(pick(10, { integrations: [] }).integrations || []);
      setTickets(pick(11, { tickets: [] }).tickets || []);
      setNotifications(pick(12, { notifications: [] }).notifications || []);
    } finally {
      setLoading(false);
    }
  }, [user, apiFetch]);

  useEffect(() => {
    void loadData();
  }, [loadData]);

  const runAction = async (fn: () => Promise<void>, okMsg: string) => {
    setFeedback(null);
    try {
      await fn();
      setFeedback({ type: 'ok', msg: okMsg });
      await loadData();
    } catch (err: any) {
      setFeedback({ type: 'err', msg: err.message || 'Action failed' });
    }
  };

  if (!user) return null;

  const tabs: Array<{ id: MerchantTab; label: string; icon: React.FC<{ className?: string }> }> = [
    { id: 'overview', label: 'Overview', icon: Globe2 },
    { id: 'inventory', label: 'Inventory & SKUs', icon: Boxes },
    { id: 'shipments', label: 'Inbound & GRNs', icon: PackageCheck },
    { id: 'orders', label: 'Orders & Import', icon: ClipboardList },
    { id: 'returns', label: 'Returns', icon: RotateCcw },
    { id: 'finance', label: 'COD & Ledger', icon: Wallet },
    { id: 'settlements', label: 'Settlements', icon: Globe2 },
    { id: 'integrations', label: 'Integrations & API', icon: Code2 },
    { id: 'support', label: 'Support', icon: LifeBuoy },
  ];

  return (
    <div className="min-h-screen bg-[#F5F5F5] text-[#101010] flex flex-col lg:flex-row">
      <aside className="w-full lg:w-[250px] shrink-0 bg-[#101010] text-neutral-200 flex flex-col border-b lg:border-b-0 lg:border-r border-neutral-800">
        <div className="p-5 border-b border-neutral-800 space-y-2">
          <Link to="/" className="inline-block">
            <BrandLogo className="h-9 w-auto" />
          </Link>
          <p className="text-xs font-semibold text-white truncate">{merchant?.business_name || 'Merchant Portal'}</p>
          <p className="text-[11px] font-mono text-[#FCC002] truncate">
            {merchant?.merchant_code} · KYC: {merchant?.kyc_status}
          </p>
        </div>

        <nav className="flex-1 p-3 flex lg:flex-col gap-1 overflow-x-auto lg:overflow-visible">
          {tabs.map((t) => {
            const Icon = t.icon;
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => setTab(t.id)}
                className={`flex items-center gap-2.5 px-3 py-2.5 text-xs font-medium rounded-md whitespace-nowrap shrink-0 text-left ${
                  tab === t.id ? 'bg-[#D58002] text-white' : 'text-neutral-300 hover:bg-neutral-800 hover:text-white'
                }`}
              >
                <Icon className="w-4 h-4 shrink-0" />
                <span>{t.label}</span>
              </button>
            );
          })}
        </nav>

        <div className="p-4 border-t border-neutral-800 flex items-center justify-between text-xs">
          <span className="text-neutral-400 truncate">{user.email}</span>
          <button
            type="button"
            onClick={() => {
              clearSession();
              navigate('/login');
            }}
            className="inline-flex items-center gap-1 text-neutral-300 hover:text-white shrink-0"
          >
            <LogOut className="w-3.5 h-3.5" />
            Sign Out
          </button>
        </div>
      </aside>

      <div className="flex-1 min-w-0 flex flex-col">
        <header className="bg-white border-b border-neutral-200 px-6 h-14 flex items-center justify-between gap-4">
          <div className="text-sm font-display font-semibold">
            Merchant Workspace · {tabs.find((t) => t.id === tab)?.label}
          </div>
          <button
            type="button"
            onClick={() => loadData()}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold border border-neutral-300 rounded-md hover:bg-neutral-50"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
            Refresh
          </button>
        </header>

        <main className="p-6 space-y-6 flex-1">
          {feedback && (
            <div
              className={`p-3 rounded-md border text-sm ${
                feedback.type === 'ok'
                  ? 'bg-emerald-50 border-emerald-200 text-emerald-900'
                  : 'bg-red-50 border-red-200 text-[#C9232C]'
              }`}
            >
              {feedback.msg}
            </div>
          )}

          {tab === 'overview' && (
            <div className="space-y-6">
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                <div className="bg-white border border-neutral-200 rounded-lg p-5">
                  <p className="text-xs text-neutral-500">Orders (Total / Delivered)</p>
                  <p className="font-mono text-2xl font-bold mt-1 tabular-nums">
                    {analytics?.orderStats?.total_orders ?? 0} / {analytics?.orderStats?.delivered ?? 0}
                  </p>
                </div>
                <div className="bg-white border border-neutral-200 rounded-lg p-5">
                  <p className="text-xs text-neutral-500">Available / Reserved Units</p>
                  <p className="font-mono text-2xl font-bold mt-1 tabular-nums">
                    {analytics?.invStats?.available_units ?? 0} / {analytics?.invStats?.reserved_units ?? 0}
                  </p>
                </div>
                <div className="bg-white border border-neutral-200 rounded-lg p-5">
                  <p className="text-xs text-neutral-500">Verified COD Collected (KES)</p>
                  <p className="font-mono text-2xl font-bold mt-1 tabular-nums">
                    {Number(analytics?.codStats?.cod_verified_kes ?? 0).toLocaleString()}
                  </p>
                </div>
                <div className="bg-white border border-neutral-200 rounded-lg p-5">
                  <p className="text-xs text-neutral-500">Available Settlement Balance (KES)</p>
                  <p className="font-mono text-2xl font-bold mt-1 tabular-nums text-[#A85F00]">
                    {Number(analytics?.ledgerBalance?.available_settlement_kes ?? 0).toLocaleString()}
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <div className="bg-white border border-neutral-200 rounded-lg p-5 space-y-2 text-sm">
                  <h2 className="font-display font-bold text-base">Operational Breakdown</h2>
                  <div className="flex justify-between py-2 border-b border-neutral-100">
                    <span className="text-neutral-600">Awaiting Confirmation</span>
                    <span className="font-mono tabular-nums">{analytics?.orderStats?.pending_confirmation ?? 0}</span>
                  </div>
                  <div className="flex justify-between py-2 border-b border-neutral-100">
                    <span className="text-neutral-600">Processing (Pick / Pack)</span>
                    <span className="font-mono tabular-nums">{analytics?.orderStats?.processing ?? 0}</span>
                  </div>
                  <div className="flex justify-between py-2 border-b border-neutral-100">
                    <span className="text-neutral-600">Dispatched / Out for Delivery</span>
                    <span className="font-mono tabular-nums">{analytics?.orderStats?.dispatched ?? 0}</span>
                  </div>
                  <div className="flex justify-between py-2">
                    <span className="text-neutral-600">Low-Stock SKU Alerts</span>
                    <span className="font-mono tabular-nums text-[#C9232C]">{analytics?.invStats?.low_stock_alerts ?? 0}</span>
                  </div>
                </div>

                <div className="bg-white border border-neutral-200 rounded-lg p-5 space-y-3">
                  <h2 className="font-display font-bold text-base">Merchant Notifications</h2>
                  {notifications.length === 0 ? (
                    <p className="text-xs text-neutral-500">No notifications yet.</p>
                  ) : (
                    <div className="divide-y divide-neutral-100 text-xs max-h-56 overflow-y-auto">
                      {notifications.map((n) => (
                        <div key={n.id} className="py-2.5">
                          <p className="font-semibold text-[#101010]">{n.title}</p>
                          <p className="text-neutral-600 mt-0.5">{n.message}</p>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}

          {tab === 'inventory' && (
            <div className="space-y-6">
              <div className="bg-white border border-neutral-200 rounded-lg overflow-hidden">
                <div className="p-4 border-b border-neutral-200 font-display font-bold text-sm">
                  Your Nairobi Warehouse Inventory (Strictly Tenant-Isolated)
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse text-xs">
                    <thead>
                      <tr className="bg-[#F5F5F5] border-b border-neutral-200 text-neutral-600 uppercase">
                        <th className="py-3 px-4">SKU / Barcode</th>
                        <th className="py-3 px-4">Product</th>
                        <th className="py-3 px-4">Location Bin</th>
                        <th className="py-3 px-4 text-right">Available</th>
                        <th className="py-3 px-4 text-right">Reserved</th>
                        <th className="py-3 px-4 text-right">Quarantine / Damaged</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-neutral-200">
                      {inventory.length === 0 ? (
                        <tr>
                          <td colSpan={6} className="py-8 text-center text-neutral-500">
                            No stock allocated yet. Register an Inbound ASN and await Nairobi GRN receiving.
                          </td>
                        </tr>
                      ) : (
                        inventory.map((it) => (
                          <tr key={it.id}>
                            <td className="py-3 px-4 font-mono">
                              <p className="font-semibold">{it.sku}</p>
                              <p className="text-neutral-500">{it.barcode}</p>
                            </td>
                            <td className="py-3 px-4">{it.product_name}</td>
                            <td className="py-3 px-4 font-mono">{it.bin_code || '-'}</td>
                            <td className="py-3 px-4 text-right font-mono font-semibold tabular-nums">{it.available_qty}</td>
                            <td className="py-3 px-4 text-right font-mono tabular-nums">{it.reserved_qty}</td>
                            <td className="py-3 px-4 text-right font-mono tabular-nums">
                              {it.quarantined_qty} / {it.damaged_qty}
                            </td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>
              </div>

              <div className="bg-white border border-neutral-200 rounded-lg overflow-hidden">
                <div className="p-4 border-b border-neutral-200 font-display font-bold text-sm">Stock Movement History</div>
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse text-xs">
                    <thead>
                      <tr className="bg-[#F5F5F5] border-b border-neutral-200 text-neutral-600 uppercase">
                        <th className="py-2.5 px-4">Timestamp</th>
                        <th className="py-2.5 px-4">SKU</th>
                        <th className="py-2.5 px-4">Movement</th>
                        <th className="py-2.5 px-4 text-right">Delta</th>
                        <th className="py-2.5 px-4">Reference</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-neutral-200">
                      {movements.map((mv) => (
                        <tr key={mv.id}>
                          <td className="py-2.5 px-4 font-mono text-neutral-500">{mv.created_at}</td>
                          <td className="py-2.5 px-4 font-mono">{mv.sku}</td>
                          <td className="py-2.5 px-4 font-mono">{mv.movement_type}</td>
                          <td className="py-2.5 px-4 text-right font-mono tabular-nums">{mv.qty_delta}</td>
                          <td className="py-2.5 px-4 text-neutral-600">{mv.reference_id} — {mv.notes}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {tab === 'shipments' && (
            <div className="space-y-6">
              <div className="bg-white border border-neutral-200 rounded-lg p-5 space-y-4">
                <h2 className="font-display font-bold text-base">Register Inbound Shipment (ASN) to Nairobi</h2>
                <div className="grid grid-cols-1 sm:grid-cols-3 lg:grid-cols-5 gap-3">
                  <input
                    placeholder="Supplier Name *"
                    value={asnForm.supplier_name}
                    onChange={(e) => setAsnForm({ ...asnForm, supplier_name: e.target.value })}
                    className="px-3 py-2 text-xs border border-neutral-300 rounded"
                  />
                  <input
                    placeholder="Origin Country *"
                    value={asnForm.origin_country}
                    onChange={(e) => setAsnForm({ ...asnForm, origin_country: e.target.value })}
                    className="px-3 py-2 text-xs border border-neutral-300 rounded"
                  />
                  <input
                    placeholder="AWB / BL Reference *"
                    value={asnForm.shipment_ref}
                    onChange={(e) => setAsnForm({ ...asnForm, shipment_ref: e.target.value })}
                    className="px-3 py-2 text-xs border border-neutral-300 rounded"
                  />
                  <input
                    placeholder="Customs Clearance Ref"
                    value={asnForm.customs_clearance_ref}
                    onChange={(e) => setAsnForm({ ...asnForm, customs_clearance_ref: e.target.value })}
                    className="px-3 py-2 text-xs border border-neutral-300 rounded"
                  />
                  <input
                    type="date"
                    value={asnForm.appointment_date}
                    onChange={(e) => setAsnForm({ ...asnForm, appointment_date: e.target.value })}
                    className="px-3 py-2 text-xs border border-neutral-300 rounded"
                  />
                  <input
                    placeholder="SKU *"
                    value={asnForm.sku}
                    onChange={(e) => setAsnForm({ ...asnForm, sku: e.target.value })}
                    className="px-3 py-2 text-xs border border-neutral-300 rounded font-mono"
                  />
                  <input
                    placeholder="Barcode *"
                    value={asnForm.barcode}
                    onChange={(e) => setAsnForm({ ...asnForm, barcode: e.target.value })}
                    className="px-3 py-2 text-xs border border-neutral-300 rounded font-mono"
                  />
                  <input
                    placeholder="Product Name *"
                    value={asnForm.product_name}
                    onChange={(e) => setAsnForm({ ...asnForm, product_name: e.target.value })}
                    className="px-3 py-2 text-xs border border-neutral-300 rounded"
                  />
                  <input
                    type="number"
                    placeholder="Expected Qty"
                    value={asnForm.expected_qty}
                    onChange={(e) => setAsnForm({ ...asnForm, expected_qty: e.target.value })}
                    className="px-3 py-2 text-xs border border-neutral-300 rounded font-mono tabular-nums"
                  />
                  <button
                    type="button"
                    onClick={() =>
                      runAction(
                        () =>
                          apiFetch('/api/wms/shipments', {
                            method: 'POST',
                            body: JSON.stringify({
                              supplier_name: asnForm.supplier_name,
                              origin_country: asnForm.origin_country,
                              shipment_ref: asnForm.shipment_ref,
                              customs_clearance_ref: asnForm.customs_clearance_ref,
                              appointment_date: asnForm.appointment_date,
                              items: [
                                {
                                  sku: asnForm.sku,
                                  barcode: asnForm.barcode,
                                  product_name: asnForm.product_name,
                                  expected_qty: Number(asnForm.expected_qty),
                                  unit_value_kes: Number(asnForm.unit_value_kes),
                                },
                              ],
                            }),
                          }),
                        'Inbound shipment ASN registered.'
                      )
                    }
                    className="px-4 py-2 text-xs font-semibold bg-[#101010] text-white rounded hover:bg-[#D58002]"
                  >
                    Submit ASN
                  </button>
                </div>
              </div>

              <div className="bg-white border border-neutral-200 rounded-lg overflow-hidden">
                <div className="p-4 border-b border-neutral-200 font-display font-bold text-sm">Incoming Shipments & GRNs</div>
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse text-xs">
                    <thead>
                      <tr className="bg-[#F5F5F5] border-b border-neutral-200 text-neutral-600 uppercase">
                        <th className="py-3 px-4">ASN Ref</th>
                        <th className="py-3 px-4">Origin / Ref</th>
                        <th className="py-3 px-4">Status</th>
                        <th className="py-3 px-4">GRN Number</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-neutral-200">
                      {shipments.map((s) => (
                        <tr key={s.id}>
                          <td className="py-3 px-4 font-mono font-semibold">{s.asn_ref}</td>
                          <td className="py-3 px-4">{s.origin_country} · {s.shipment_ref}</td>
                          <td className="py-3 px-4 font-mono">{s.status}</td>
                          <td className="py-3 px-4 font-mono font-semibold text-[#16A34A]">{s.grn_number || 'Pending Receiving'}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {tab === 'orders' && (
            <div className="space-y-6">
              <div className="bg-white border border-neutral-200 rounded-lg p-5 space-y-4">
                <h2 className="font-display font-bold text-base">Submit Idempotent Order</h2>
                <div className="grid grid-cols-1 sm:grid-cols-3 lg:grid-cols-5 gap-3">
                  <input
                    placeholder="External Order ID *"
                    value={orderForm.external_order_id}
                    onChange={(e) => setOrderForm({ ...orderForm, external_order_id: e.target.value })}
                    className="px-3 py-2 text-xs border border-neutral-300 rounded font-mono"
                  />
                  <input
                    placeholder="Customer Name *"
                    value={orderForm.customer_name}
                    onChange={(e) => setOrderForm({ ...orderForm, customer_name: e.target.value })}
                    className="px-3 py-2 text-xs border border-neutral-300 rounded"
                  />
                  <input
                    placeholder="Kenyan Phone *"
                    value={orderForm.customer_phone}
                    onChange={(e) => setOrderForm({ ...orderForm, customer_phone: e.target.value })}
                    className="px-3 py-2 text-xs border border-neutral-300 rounded font-mono"
                  />
                  <input
                    placeholder="Delivery Address *"
                    value={orderForm.delivery_address}
                    onChange={(e) => setOrderForm({ ...orderForm, delivery_address: e.target.value })}
                    className="px-3 py-2 text-xs border border-neutral-300 rounded"
                  />
                  <select
                    value={orderForm.delivery_zone}
                    onChange={(e) => setOrderForm({ ...orderForm, delivery_zone: e.target.value })}
                    className="px-3 py-2 text-xs border border-neutral-300 rounded bg-white"
                  >
                    <option value="NBO-CBD">NBO-CBD</option>
                    <option value="NBO-WEST">NBO-WEST</option>
                    <option value="NBO-EAST">NBO-EAST</option>
                    <option value="NBO-METRO">NBO-METRO</option>
                    <option value="MSA-CITY">MSA-CITY</option>
                  </select>
                  <input
                    placeholder="Your SKU *"
                    value={orderForm.sku}
                    onChange={(e) => setOrderForm({ ...orderForm, sku: e.target.value })}
                    className="px-3 py-2 text-xs border border-neutral-300 rounded font-mono"
                  />
                  <input
                    type="number"
                    min={1}
                    placeholder="Qty"
                    value={orderForm.quantity}
                    onChange={(e) => setOrderForm({ ...orderForm, quantity: e.target.value })}
                    className="px-3 py-2 text-xs border border-neutral-300 rounded font-mono"
                  />
                  <input
                    type="number"
                    placeholder="COD Amount (KES)"
                    value={orderForm.cod_amount_kes}
                    onChange={(e) => setOrderForm({ ...orderForm, cod_amount_kes: e.target.value })}
                    className="px-3 py-2 text-xs border border-neutral-300 rounded font-mono tabular-nums"
                  />
                  <button
                    type="button"
                    onClick={() =>
                      runAction(
                        () =>
                          apiFetch('/api/orders/import', {
                            method: 'POST',
                            body: JSON.stringify({
                              external_order_id: orderForm.external_order_id,
                              customer_name: orderForm.customer_name,
                              customer_phone: orderForm.customer_phone,
                              delivery_address: orderForm.delivery_address,
                              delivery_zone: orderForm.delivery_zone,
                              payment_type: orderForm.payment_type,
                              cod_amount_kes: Number(orderForm.cod_amount_kes),
                              items: [{ sku: orderForm.sku, quantity: Number(orderForm.quantity) }],
                            }),
                          }),
                        'Order submitted for Nairobi confirmation.'
                      )
                    }
                    className="px-4 py-2 text-xs font-semibold bg-[#101010] text-white rounded hover:bg-[#D58002]"
                  >
                    Submit Order
                  </button>
                </div>
              </div>

              <div className="bg-white border border-neutral-200 rounded-lg overflow-hidden">
                <div className="p-4 border-b border-neutral-200 font-display font-bold text-sm">
                  Orders & Proof of Delivery (POD)
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse text-xs">
                    <thead>
                      <tr className="bg-[#F5F5F5] border-b border-neutral-200 text-neutral-600 uppercase">
                        <th className="py-3 px-4">Order / Tracking</th>
                        <th className="py-3 px-4">Customer & Zone</th>
                        <th className="py-3 px-4 text-right">COD (KES)</th>
                        <th className="py-3 px-4">Status</th>
                        <th className="py-3 px-4">POD</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-neutral-200">
                      {orders.map((o) => (
                        <tr key={o.id}>
                          <td className="py-3 px-4 font-mono">
                            <p className="font-semibold">{o.order_ref}</p>
                            <p className="text-neutral-500">{o.tracking_number}</p>
                          </td>
                          <td className="py-3 px-4">
                            <p>{o.customer_name}</p>
                            <p className="text-neutral-500">{o.delivery_zone}</p>
                          </td>
                          <td className="py-3 px-4 text-right font-mono tabular-nums">{Number(o.cod_amount_kes).toLocaleString()}</td>
                          <td className="py-3 px-4 font-mono font-semibold">{o.status}</td>
                          <td className="py-3 px-4 font-mono">
                            {o.delivered_at ? `OTP: ${o.pod_otp || '-'} · Sig: ${o.pod_signature_name || '-'}` : '-'}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {tab === 'returns' && (
            <div className="bg-white border border-neutral-200 rounded-lg overflow-hidden">
              <div className="p-4 border-b border-neutral-200 font-display font-bold text-sm">Your Returns & Inspection Grades</div>
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse text-xs">
                  <thead>
                    <tr className="bg-[#F5F5F5] border-b border-neutral-200 text-neutral-600 uppercase">
                      <th className="py-3 px-4">Return Ref</th>
                      <th className="py-3 px-4">Order</th>
                      <th className="py-3 px-4">Reason</th>
                      <th className="py-3 px-4">Status / Grade</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-neutral-200">
                    {returnsList.map((r) => (
                      <tr key={r.id}>
                        <td className="py-3 px-4 font-mono font-semibold">{r.return_ref}</td>
                        <td className="py-3 px-4 font-mono">{r.order_ref}</td>
                        <td className="py-3 px-4">{r.reason}</td>
                        <td className="py-3 px-4 font-mono">{r.status} {r.condition_grade || ''}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {tab === 'finance' && (
            <div className="space-y-6">
              <div className="bg-white border border-neutral-200 rounded-lg overflow-hidden">
                <div className="p-4 border-b border-neutral-200 flex justify-between items-center text-sm">
                  <span className="font-display font-bold">Your COD Collections</span>
                  <span className="font-mono font-semibold text-[#A85F00]">
                    Net Payable Balance: KES {Number(ledger.balance_kes || 0).toLocaleString()}
                  </span>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse text-xs">
                    <thead>
                      <tr className="bg-[#F5F5F5] border-b border-neutral-200 text-neutral-600 uppercase">
                        <th className="py-2.5 px-4">Order</th>
                        <th className="py-2.5 px-4">Method & Ref</th>
                        <th className="py-2.5 px-4 text-right">Collected (KES)</th>
                        <th className="py-2.5 px-4">Verification</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-neutral-200">
                      {codCollections.map((c) => (
                        <tr key={c.id}>
                          <td className="py-2.5 px-4 font-mono">{c.order_ref}</td>
                          <td className="py-2.5 px-4">{c.collection_method} · {c.payment_reference}</td>
                          <td className="py-2.5 px-4 text-right font-mono tabular-nums">{Number(c.collected_amount_kes).toLocaleString()}</td>
                          <td className="py-2.5 px-4 font-mono">{c.finance_verification_status}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              <div className="bg-white border border-neutral-200 rounded-lg overflow-hidden">
                <div className="p-4 border-b border-neutral-200 font-display font-bold text-sm">Merchant Financial Ledger Statement</div>
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse text-xs">
                    <thead>
                      <tr className="bg-[#F5F5F5] border-b border-neutral-200 text-neutral-600 uppercase">
                        <th className="py-2.5 px-4">Ref</th>
                        <th className="py-2.5 px-4">Dir</th>
                        <th className="py-2.5 px-4 text-right">Amount (KES)</th>
                        <th className="py-2.5 px-4">Description</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-neutral-200">
                      {(ledger.entries || []).map((e: any) => (
                        <tr key={e.id}>
                          <td className="py-2.5 px-4 font-mono">{e.entry_ref}</td>
                          <td className="py-2.5 px-4 font-mono">{e.direction}</td>
                          <td className="py-2.5 px-4 text-right font-mono tabular-nums">{Number(e.amount_kes).toLocaleString()}</td>
                          <td className="py-2.5 px-4 text-neutral-600">{e.description}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {tab === 'settlements' && (
            <div className="space-y-6">
              <div className="bg-white border border-neutral-200 rounded-lg p-5 space-y-4">
                <h2 className="font-display font-bold text-base">Submit Settlement Beneficiary Details (Requires Finance Approval)</h2>
                <div className="grid grid-cols-1 sm:grid-cols-3 lg:grid-cols-4 gap-3">
                  <input
                    placeholder="Beneficiary Legal Name *"
                    value={benForm.beneficiary_name}
                    onChange={(e) => setBenForm({ ...benForm, beneficiary_name: e.target.value })}
                    className="px-3 py-2 text-xs border border-neutral-300 rounded"
                  />
                  <input
                    placeholder="Beneficiary Country *"
                    value={benForm.beneficiary_country}
                    onChange={(e) => setBenForm({ ...benForm, beneficiary_country: e.target.value })}
                    className="px-3 py-2 text-xs border border-neutral-300 rounded"
                  />
                  <select
                    value={benForm.channel}
                    onChange={(e) => setBenForm({ ...benForm, channel: e.target.value })}
                    className="px-3 py-2 text-xs border border-neutral-300 rounded bg-white"
                  >
                    <option value="INTERNATIONAL_BANK">International Bank (SWIFT / IBAN)</option>
                    <option value="LOCAL_BANK">Kenyan Local Bank</option>
                    <option value="MPESA">M-Pesa</option>
                    <option value="EVERSEND">Eversend (Provider Approval Req.)</option>
                    <option value="ALIPAY">Alipay (Provider Approval Req.)</option>
                    <option value="WESTERN_UNION">Western Union (Provider Approval Req.)</option>
                  </select>
                  <select
                    value={benForm.settlement_currency}
                    onChange={(e) => setBenForm({ ...benForm, settlement_currency: e.target.value })}
                    className="px-3 py-2 text-xs border border-neutral-300 rounded bg-white"
                  >
                    <option value="USD">USD</option>
                    <option value="KES">KES</option>
                    <option value="EUR">EUR</option>
                    <option value="GBP">GBP</option>
                    <option value="CNY">CNY</option>
                  </select>
                  <input
                    placeholder="Bank / Provider Name"
                    value={benForm.bank_name}
                    onChange={(e) => setBenForm({ ...benForm, bank_name: e.target.value })}
                    className="px-3 py-2 text-xs border border-neutral-300 rounded"
                  />
                  <input
                    placeholder="Account / IBAN / Mobile No."
                    value={benForm.account_number}
                    onChange={(e) => setBenForm({ ...benForm, account_number: e.target.value })}
                    className="px-3 py-2 text-xs border border-neutral-300 rounded font-mono"
                  />
                  <input
                    placeholder="SWIFT / BIC"
                    value={benForm.swift_bic}
                    onChange={(e) => setBenForm({ ...benForm, swift_bic: e.target.value })}
                    className="px-3 py-2 text-xs border border-neutral-300 rounded font-mono"
                  />
                  <button
                    type="button"
                    onClick={() =>
                      runAction(
                        () => apiFetch('/api/beneficiaries', { method: 'POST', body: JSON.stringify(benForm) }),
                        'Beneficiary submitted for Finance review.'
                      )
                    }
                    className="px-4 py-2 text-xs font-semibold bg-[#101010] text-white rounded hover:bg-[#D58002]"
                  >
                    Submit Beneficiary
                  </button>
                </div>
              </div>

              <div className="bg-white border border-neutral-200 rounded-lg overflow-hidden">
                <div className="p-4 border-b border-neutral-200 font-display font-bold text-sm">Your Beneficiary Accounts</div>
                <div className="divide-y divide-neutral-200 text-xs">
                  {beneficiaries.map((b) => (
                    <div key={b.id} className="p-4 flex justify-between items-center">
                      <div>
                        <p className="font-semibold">{b.beneficiary_name} ({b.beneficiary_country})</p>
                        <p className="text-neutral-500 font-mono">{b.channel} · {b.settlement_currency} · {b.account_number}</p>
                      </div>
                      <span className="font-mono font-semibold">{b.approval_status}</span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="bg-white border border-neutral-200 rounded-lg overflow-hidden">
                <div className="p-4 border-b border-neutral-200 font-display font-bold text-sm">Settlement Statements & Remittances</div>
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse text-xs">
                    <thead>
                      <tr className="bg-[#F5F5F5] border-b border-neutral-200 text-neutral-600 uppercase">
                        <th className="py-3 px-4">Ref</th>
                        <th className="py-3 px-4 text-right">Net KES</th>
                        <th className="py-3 px-4 text-right">FX Rate</th>
                        <th className="py-3 px-4 text-right">Remitted Amount</th>
                        <th className="py-3 px-4">Status & Transfer Ref</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-neutral-200">
                      {settlements.map((s) => (
                        <tr key={s.id}>
                          <td className="py-3 px-4 font-mono font-semibold">{s.settlement_ref}</td>
                          <td className="py-3 px-4 text-right font-mono tabular-nums">{Number(s.net_payable_kes).toLocaleString()}</td>
                          <td className="py-3 px-4 text-right font-mono tabular-nums">{s.exchange_rate}</td>
                          <td className="py-3 px-4 text-right font-mono font-semibold tabular-nums">
                            {s.converted_amount} {s.target_currency}
                          </td>
                          <td className="py-3 px-4 font-mono">
                            {s.status} {s.provider_transfer_ref ? `· ${s.provider_transfer_ref}` : ''}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {tab === 'integrations' && (
            <div className="space-y-6">
              <div className="bg-white border border-neutral-200 rounded-lg p-5 space-y-3">
                <h2 className="font-display font-bold text-base">Merchant REST API Documentation</h2>
                <p className="text-xs text-neutral-600">
                  Submit idempotent orders programmatically using your authenticated Bearer session token:
                </p>
                <pre className="p-4 bg-[#101010] text-neutral-100 rounded-md text-xs font-mono overflow-x-auto">
{`POST /api/orders/import
Authorization: Bearer <YOUR_SESSION_TOKEN>
Content-Type: application/json

{
  "external_order_id": "SHOP-10492",
  "idempotency_key": "SHOP-10492-V1",
  "source": "REST_API",
  "customer_name": "Amina Wanjiku",
  "customer_phone": "+254712345678",
  "delivery_address": "Kimathi Street, Nairobi",
  "delivery_zone": "NBO-CBD",
  "payment_type": "COD",
  "cod_amount_kes": 3200,
  "items": [{ "sku": "YOUR-SKU-01", "quantity": 1 }]
}`}
                </pre>
              </div>

              <div className="bg-white border border-neutral-200 rounded-lg overflow-hidden">
                <div className="p-4 border-b border-neutral-200 font-display font-bold text-sm">Available Connectors</div>
                <div className="divide-y divide-neutral-200 text-xs">
                  {integrations.map((i) => (
                    <div key={i.id} className="p-4 flex justify-between items-center">
                      <div>
                        <p className="font-semibold">{i.provider}</p>
                        <p className="text-neutral-500">{i.config_summary}</p>
                      </div>
                      <span className="font-mono">{i.status}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {tab === 'support' && (
            <div className="space-y-6">
              <div className="bg-white border border-neutral-200 rounded-lg p-5 space-y-3">
                <h2 className="font-display font-bold text-base">Submit Support Ticket</h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <input
                    placeholder="Subject *"
                    value={ticketForm.subject}
                    onChange={(e) => setTicketForm({ ...ticketForm, subject: e.target.value })}
                    className="px-3 py-2 text-xs border border-neutral-300 rounded"
                  />
                  <select
                    value={ticketForm.category}
                    onChange={(e) => setTicketForm({ ...ticketForm, category: e.target.value })}
                    className="px-3 py-2 text-xs border border-neutral-300 rounded bg-white"
                  >
                    <option value="OPERATIONS">Fulfilment Operations</option>
                    <option value="RECEIVING">Inbound & GRN</option>
                    <option value="FINANCE">COD & Settlements</option>
                    <option value="INTEGRATIONS">API & Store Sync</option>
                  </select>
                </div>
                <textarea
                  rows={3}
                  placeholder="Describe your operational request..."
                  value={ticketForm.message}
                  onChange={(e) => setTicketForm({ ...ticketForm, message: e.target.value })}
                  className="w-full px-3 py-2 text-xs border border-neutral-300 rounded"
                />
                <button
                  type="button"
                  onClick={() =>
                    runAction(
                      () => apiFetch('/api/support/tickets', { method: 'POST', body: JSON.stringify(ticketForm) }),
                      'Support ticket submitted.'
                    )
                  }
                  className="px-4 py-2 text-xs font-semibold bg-[#101010] text-white rounded hover:bg-[#D58002]"
                >
                  Open Support Ticket
                </button>
              </div>

              <div className="bg-white border border-neutral-200 rounded-lg divide-y divide-neutral-200 text-xs">
                {tickets.map((t) => (
                  <div key={t.id} className="p-4 flex justify-between">
                    <span>{t.ticket_ref} · {t.subject}</span>
                    <span className="font-mono">{t.status}</span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </main>
      </div>
    </div>
  );
};
