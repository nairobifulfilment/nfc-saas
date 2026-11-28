import React, { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  BarChart3,
  Bell,
  Boxes,
  Building2,
  CheckCircle2,
  ClipboardList,
  Download,
  FileCheck2,
  Gauge,
  Globe2,
  Headset,
  LogOut,
  MapPin,
  PackageCheck,
  Plus,
  RefreshCw,
  RotateCcw,
  Search,
  ShieldAlert,
  Trash2,
  Truck,
  Users,
  Wallet,
  Wrench,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { BrandLogo } from '../components/BrandMark';

type AdminTab =
  | 'executive'
  | 'crm'
  | 'merchants'
  | 'wms'
  | 'inventory'
  | 'orders'
  | 'call_centre'
  | 'notifications'
  | 'courier'
  | 'fleet'
  | 'cod_finance'
  | 'settlements'
  | 'returns'
  | 'governance';

const NAV_ITEMS: Array<{ id: AdminTab; label: string; icon: React.FC<{ className?: string }> }> = [
  { id: 'executive', label: 'Executive Overview', icon: BarChart3 },
  { id: 'crm', label: 'CRM & Onboarding', icon: Users },
  { id: 'merchants', label: 'Merchants & KYC', icon: Building2 },
  { id: 'call_centre', label: 'Call Centre & 360', icon: Headset },
  { id: 'notifications', label: 'Notifications Engine', icon: Bell },
  { id: 'wms', label: 'WMS Receiving & Bins', icon: PackageCheck },
  { id: 'inventory', label: 'Inventory & Ledger', icon: Boxes },
  { id: 'orders', label: 'OMS & Fulfilment', icon: ClipboardList },
  { id: 'courier', label: 'Courier & Dispatch', icon: Truck },
  { id: 'fleet', label: 'Fleet Management', icon: Gauge },
  { id: 'cod_finance', label: 'COD & Double-Entry', icon: Wallet },
  { id: 'settlements', label: 'Intl. Settlements', icon: Globe2 },
  { id: 'returns', label: 'Returns & Quarantine', icon: RotateCcw },
  { id: 'governance', label: 'RBAC, CMS & APIs', icon: ShieldAlert },
];

export const AdminPlatform: React.FC = () => {
  const { user, clearSession, apiFetch } = useAuth();
  const navigate = useNavigate();
  const [tab, setTab] = useState<AdminTab>('executive');
  const [loading, setLoading] = useState(false);
  const [feedback, setFeedback] = useState<{ type: 'ok' | 'err'; msg: string } | null>(null);

  // Operational state from server DB
  const [analytics, setAnalytics] = useState<any>(null);
  const [leads, setLeads] = useState<any[]>([]);
  const [merchants, setMerchants] = useState<any[]>([]);
  const [beneficiaries, setBeneficiaries] = useState<any[]>([]);
  const [locations, setLocations] = useState<any[]>([]);
  const [shipments, setShipments] = useState<any[]>([]);
  const [inventory, setInventory] = useState<any[]>([]);
  const [movements, setMovements] = useState<any[]>([]);
  const [orders, setOrders] = useState<any[]>([]);
  const [callQueue, setCallQueue] = useState<any[]>([]);
  const [callCentreKpis, setCallCentreKpis] = useState<any>({
    new_awaiting: 0,
    address_issues: 0,
    callbacks_no_answer: 0,
    confirmed: 0,
    dispatched: 0,
    delivered: 0,
    cancelled_returned: 0,
    confirm_rate: 100,
  });
  const [callLogs, setCallLogs] = useState<any[]>([]);
  const [courierBookings, setCourierBookings] = useState<any[]>([]);
  const [codCollections, setCodCollections] = useState<any[]>([]);
  const [ledgerData, setLedgerData] = useState<any>({ entries: [], nfc_operating_revenue_kes: 0, total_merchant_payable_kes: 0 });
  const [settlements, setSettlements] = useState<any[]>([]);
  const [returnsList, setReturnsList] = useState<any[]>([]);
  const [integrations, setIntegrations] = useState<any[]>([]);
  const [intLogs, setIntLogs] = useState<any[]>([]);
  const [usersList, setUsersList] = useState<any[]>([]);
  const [cmsPages, setCmsPages] = useState<any[]>([]);
  const [auditLogs, setAuditLogs] = useState<any[]>([]);
  const [tickets, setTickets] = useState<any[]>([]);
  const [fleetData, setFleetData] = useState<any>({
    vehicleClasses: [],
    vehicles: [],
    trips: [],
    maintenanceLogs: [],
    drivers: [],
    kpis: {},
  });
  const [notifEngine, setNotifEngine] = useState<{ channels: any[]; triggers: any[] }>({
    channels: [],
    triggers: [],
  });

  // Inline action forms & Workspace states
  const [screenPopQuery, setScreenPopQuery] = useState('');
  const [screenPopResults, setScreenPopResults] = useState<any[] | null>(null);
  const [queueFilter, setQueueFilter] = useState<'ACTIVE' | 'CALLBACKS' | 'SCREENPOP'>('ACTIVE');
  const [selectedCallOrder, setSelectedCallOrder] = useState<any>(null);
  const [callNote, setCallNote] = useState('');
  const [callEditAddress, setCallEditAddress] = useState('');
  const [callEditZone, setCallEditZone] = useState('');

  // Notifications Engine local states
  const [smsCfg, setSmsCfg] = useState({ sender_id: 'NFC', username: 'NFC' });
  const [waCfg, setWaCfg] = useState({ phone_number_id: '' });
  const [smtpCfg, setSmtpCfg] = useState({ smtp_host: 'smtp.nfc.co.ke', smtp_port: '587', from_email: 'ops@nfc.co.ke', smtp_username: '' });
  const [triggerFilter, setTriggerFilter] = useState<'ALL' | 'ORDER' | 'FLEET' | 'FINANCE'>('ALL');
  const [triggerSearch, setTriggerSearch] = useState('');
  const [showAddTrigger, setShowAddTrigger] = useState(false);
  const [newTrigger, setNewTrigger] = useState({
    trigger_code: '',
    title: '',
    category: 'ORDER',
    audience: 'CUSTOMER',
    template_text: '',
  });

  // Fleet Management local states
  const [fleetSubTab, setFleetSubTab] = useState<'overview' | 'vehicles' | 'allocations' | 'trips' | 'maintenance'>('overview');
  const [fleetCategoryFilter, setFleetCategoryFilter] = useState('ALL');
  const [fleetStatusFilter, setFleetStatusFilter] = useState('ALL');
  const [selectedVehicleId, setSelectedVehicleId] = useState('');
  const [newVehicle, setNewVehicle] = useState({
    plate_number: '',
    vehicle_class_code: 'MOTORBIKE',
    make_model: '',
    branch: 'Nairobi HQ',
    odometer_km: '0',
    insurance_expiry: '',
    inspection_expiry: '',
    assigned_driver_id: '',
  });
  const [newTrip, setNewTrip] = useState({
    booking_id: '',
    vehicle_id: '',
    driver_id: '',
    origin_label: 'Nairobi Fulfilment Hub (Industrial Area)',
    destination_label: '',
    distance_km: '10',
    fuel_spend_kes: '0',
  });
  const [newMaint, setNewMaint] = useState({
    vehicle_id: '',
    maintenance_type: 'ROUTINE_SERVICE',
    description: '',
    cost_kes: '0',
    hold_vehicle: true,
  });
  const [classEdits, setClassEdits] = useState<Record<number, { base_rate_kes: string; base_distance_km: string; extra_per_km_kes: string }>>({});

  const [newMerchant, setNewMerchant] = useState({
    business_name: '',
    country: 'China',
    primary_contact: '',
    email: '',
    phone: '',
    portal_password: '',
  });
  const [newAsn, setNewAsn] = useState({
    merchant_id: '',
    supplier_name: '',
    origin_country: 'China',
    shipment_ref: '',
    customs_clearance_ref: '',
    appointment_date: new Date().toISOString().slice(0, 10),
    sku: '',
    barcode: '',
    product_name: '',
    expected_qty: '50',
    unit_value_kes: '1500',
  });
  const [receiveBinId, setReceiveBinId] = useState('1');
  const [newOrder, setNewOrder] = useState({
    merchant_id: '',
    external_order_id: '',
    customer_name: '',
    customer_phone: '+254712345678',
    delivery_address: '',
    delivery_zone: 'NBO-CBD',
    payment_type: 'COD',
    cod_amount_kes: '2500',
    sku: '',
    quantity: '1',
  });
  const [selectedDriverId, setSelectedDriverId] = useState('');
  const [settlementForm, setSettlementForm] = useState({
    merchant_id: '',
    beneficiary_id: '',
    exchange_rate: '0.00775',
    transfer_fee_kes: '500',
  });
  const [remitInputs, setRemitInputs] = useState<Record<number, { ref: string; evidence: string }>>({});
  const [newUser, setNewUser] = useState({
    full_name: '',
    email: '',
    password: '',
    role: 'DRIVER',
    merchant_id: '',
  });
  const [adjForm, setAdjForm] = useState({ inventory_item_id: '', qty_delta: '0', notes: '' });

  useEffect(() => {
    document.title = 'NFC Enterprise Operations Platform | Nairobi Fulfilment Center';
    if (!user) {
      navigate('/login', { replace: true });
    } else if (user.merchant_id) {
      navigate('/merchant', { replace: true });
    }
  }, [user, navigate]);

  const loadAll = useCallback(async () => {
    if (!user) return;
    setLoading(true);
    try {
      const results = await Promise.allSettled([
        apiFetch('/api/analytics/executive'),
        apiFetch('/api/crm/leads'),
        apiFetch('/api/merchants'),
        apiFetch('/api/beneficiaries'),
        apiFetch('/api/warehouse/locations'),
        apiFetch('/api/wms/shipments'),
        apiFetch('/api/inventory'),
        apiFetch('/api/inventory/movements'),
        apiFetch('/api/orders'),
        apiFetch('/api/call-centre/queue'),
        apiFetch('/api/courier/bookings'),
        apiFetch('/api/finance/cod'),
        apiFetch('/api/finance/ledger'),
        apiFetch('/api/finance/settlements'),
        apiFetch('/api/returns'),
        apiFetch('/api/integrations'),
        apiFetch('/api/users'),
        apiFetch('/api/cms/pages'),
        apiFetch('/api/audit-logs'),
        apiFetch('/api/support/tickets'),
        apiFetch('/api/fleet/overview'),
        apiFetch('/api/notifications/engine'),
      ]);

      const pick = <T,>(idx: number, fallback: T): T =>
        results[idx].status === 'fulfilled' ? (results[idx] as PromiseFulfilledResult<any>).value : fallback;

      setAnalytics(pick(0, null));
      setLeads(pick(1, { leads: [] }).leads || []);
      setMerchants(pick(2, { merchants: [] }).merchants || []);
      setBeneficiaries(pick(3, { beneficiaries: [] }).beneficiaries || []);
      setLocations(pick(4, { locations: [] }).locations || []);
      setShipments(pick(5, { shipments: [] }).shipments || []);
      setInventory(pick(6, { items: [] }).items || []);
      setMovements(pick(7, { movements: [] }).movements || []);
      setOrders(pick(8, { orders: [] }).orders || []);
      const ccData = pick(9, { queue: [], kpis: null, call_logs: [] });
      setCallQueue(ccData.queue || []);
      if (ccData.kpis) setCallCentreKpis(ccData.kpis);
      setCallLogs(ccData.call_logs || []);
      setCourierBookings(pick(10, { bookings: [] }).bookings || []);
      setCodCollections(pick(11, { collections: [] }).collections || []);
      setLedgerData(pick(12, { entries: [], nfc_operating_revenue_kes: 0, total_merchant_payable_kes: 0 }));
      setSettlements(pick(13, { settlements: [] }).settlements || []);
      setReturnsList(pick(14, { returns: [] }).returns || []);
      const intData = pick(15, { integrations: [], logs: [] });
      setIntegrations(intData.integrations || []);
      setIntLogs(intData.logs || []);
      setUsersList(pick(16, { users: [] }).users || []);
      setCmsPages(pick(17, { pages: [] }).pages || []);
      setAuditLogs(pick(18, { logs: [] }).logs || []);
      setTickets(pick(19, { tickets: [] }).tickets || []);

      const fl = pick<any>(20, { vehicleClasses: [], vehicles: [], trips: [], maintenanceLogs: [], drivers: [], kpis: {} });
      setFleetData(fl);
      const nextEdits: Record<number, { base_rate_kes: string; base_distance_km: string; extra_per_km_kes: string }> = {};
      for (const vc of fl.vehicleClasses || []) {
        nextEdits[vc.id] = {
          base_rate_kes: String(vc.base_rate_kes),
          base_distance_km: String(vc.base_distance_km),
          extra_per_km_kes: String(vc.extra_per_km_kes),
        };
      }
      setClassEdits(nextEdits);

      const notif = pick<any>(21, { channels: [], triggers: [] });
      setNotifEngine(notif);
      for (const ch of notif.channels || []) {
        if (ch.channel_key === 'SMS') {
          setSmsCfg({ sender_id: ch.config?.sender_id || 'NFC', username: ch.config?.username || 'NFC' });
        } else if (ch.channel_key === 'WHATSAPP') {
          setWaCfg({ phone_number_id: ch.config?.phone_number_id || '' });
        } else if (ch.channel_key === 'SMTP') {
          setSmtpCfg({
            smtp_host: ch.config?.smtp_host || 'smtp.nfc.co.ke',
            smtp_port: ch.config?.smtp_port || '587',
            from_email: ch.config?.from_email || 'ops@nfc.co.ke',
            smtp_username: ch.config?.smtp_username || '',
          });
        }
      }
    } finally {
      setLoading(false);
    }
  }, [user, apiFetch]);

  useEffect(() => {
    void loadAll();
  }, [loadAll]);

  const notify = (type: 'ok' | 'err', msg: string) => {
    setFeedback({ type, msg });
  };

  const runAction = async (fn: () => Promise<void>, successMsg: string) => {
    setFeedback(null);
    try {
      await fn();
      notify('ok', successMsg);
      await loadAll();
    } catch (err: any) {
      notify('err', err.message || 'Operation failed');
    }
  };

  const drivers = usersList.filter((u) => u.role === 'DRIVER');

  if (!user) return null;

  return (
    <div className="min-h-screen bg-[#F5F5F5] text-[#101010] flex flex-col lg:flex-row">
      {/* Left Workspace Sidebar */}
      <aside className="w-full lg:w-[260px] shrink-0 bg-[#101010] text-neutral-200 flex flex-col border-b lg:border-b-0 lg:border-r border-neutral-800">
        <div className="p-5 border-b border-neutral-800 flex items-center justify-between lg:block space-y-2">
          <Link to="/" className="inline-block">
            <BrandLogo className="h-9 w-auto" />
          </Link>
          <p className="text-[11px] font-mono text-[#FCC002] truncate">
            {user.role} · {user.full_name}
          </p>
        </div>

        <nav className="flex-1 p-3 flex lg:flex-col gap-1 overflow-x-auto lg:overflow-visible">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = tab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setTab(item.id)}
                className={`flex items-center gap-2.5 px-3 py-2.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 text-left ${
                  active ? 'bg-[#D58002] text-white' : 'text-neutral-300 hover:bg-neutral-800 hover:text-white'
                }`}
              >
                <Icon className="w-4 h-4 shrink-0" />
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>

        <div className="p-4 border-t border-neutral-800 flex items-center justify-between gap-2 text-xs">
          <Link to="/driver" className="text-neutral-400 hover:text-[#FCC002]">
            Driver App
          </Link>
          <button
            type="button"
            onClick={() => {
              clearSession();
              navigate('/login');
            }}
            className="inline-flex items-center gap-1.5 text-neutral-300 hover:text-white"
          >
            <LogOut className="w-3.5 h-3.5" />
            Sign Out
          </button>
        </div>
      </aside>

      {/* Main Operations Canvas */}
      <div className="flex-1 min-w-0 flex flex-col">
        <header className="bg-white border-b border-neutral-200 px-6 h-14 flex items-center justify-between gap-4">
          <div className="flex items-center gap-2 text-sm">
            <span className="text-neutral-500">NFC Operations</span>
            <span className="text-neutral-400">/</span>
            <span className="font-display font-semibold text-[#101010]">
              {NAV_ITEMS.find((i) => i.id === tab)?.label}
            </span>
          </div>
          <div className="flex items-center gap-3">
            <Link to="/" className="text-xs font-medium text-neutral-600 hover:text-[#101010] whitespace-nowrap">
              Public Site
            </Link>
            <button
              type="button"
              onClick={() => loadAll()}
              disabled={loading}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold border border-neutral-300 rounded-md hover:bg-neutral-50 whitespace-nowrap"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
              Refresh
            </button>
          </div>
        </header>

        <main className="p-6 space-y-6 flex-1 overflow-x-hidden">
          {feedback && (
            <div
              className={`p-3.5 rounded-md border text-sm flex items-center justify-between ${
                feedback.type === 'ok'
                  ? 'bg-emerald-50 border-emerald-200 text-emerald-900'
                  : 'bg-red-50 border-red-200 text-[#C9232C]'
              }`}
            >
              <span>{feedback.msg}</span>
              <button type="button" onClick={() => setFeedback(null)} className="text-xs underline ml-4">
                Dismiss
              </button>
            </div>
          )}

          {/* TAB 1: EXECUTIVE OVERVIEW (Strictly Verified DB Totals) */}
          {tab === 'executive' && (
            <div className="space-y-6">
              <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
                <div className="bg-white border border-neutral-200 rounded-lg p-5">
                  <p className="text-xs text-neutral-500">CRM Leads / Active Merchants</p>
                  <p className="font-mono text-2xl font-bold mt-1 tabular-nums">
                    {analytics?.leadsCount?.total ?? 0} / {analytics?.merchantsCount?.active ?? 0}
                  </p>
                </div>
                <div className="bg-white border border-neutral-200 rounded-lg p-5">
                  <p className="text-xs text-neutral-500">Orders (Total / Delivered)</p>
                  <p className="font-mono text-2xl font-bold mt-1 tabular-nums">
                    {analytics?.orderStats?.total_orders ?? 0} / {analytics?.orderStats?.delivered ?? 0}
                  </p>
                </div>
                <div className="bg-white border border-neutral-200 rounded-lg p-5">
                  <p className="text-xs text-neutral-500">Warehouse Units (Available / Reserved)</p>
                  <p className="font-mono text-2xl font-bold mt-1 tabular-nums">
                    {analytics?.invStats?.available_units ?? 0} / {analytics?.invStats?.reserved_units ?? 0}
                  </p>
                </div>
                <div className="bg-white border border-neutral-200 rounded-lg p-5">
                  <p className="text-xs text-neutral-500">Verified COD / NFC Revenue (KES)</p>
                  <p className="font-mono text-2xl font-bold mt-1 tabular-nums text-[#A85F00]">
                    {Number(analytics?.financeStats?.verified_cod_kes ?? 0).toLocaleString()} /{' '}
                    {Number(analytics?.nfcRev?.revenue_kes ?? 0).toLocaleString()}
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <div className="bg-white border border-neutral-200 rounded-lg p-5 space-y-3">
                  <h2 className="font-display font-bold text-base">Fulfilment Queue Snapshot</h2>
                  <div className="divide-y divide-neutral-100 text-sm">
                    <div className="py-2.5 flex justify-between">
                      <span className="text-neutral-600">Awaiting Call Confirmation</span>
                      <span className="font-mono font-semibold tabular-nums">{analytics?.orderStats?.awaiting_confirmation ?? 0}</span>
                    </div>
                    <div className="py-2.5 flex justify-between">
                      <span className="text-neutral-600">In Warehouse Fulfilment (Picking/Packing)</span>
                      <span className="font-mono font-semibold tabular-nums">{analytics?.orderStats?.in_fulfilment ?? 0}</span>
                    </div>
                    <div className="py-2.5 flex justify-between">
                      <span className="text-neutral-600">Dispatched / Out for Delivery</span>
                      <span className="font-mono font-semibold tabular-nums">{analytics?.orderStats?.in_transit ?? 0}</span>
                    </div>
                    <div className="py-2.5 flex justify-between">
                      <span className="text-neutral-600">Failed Delivery / Returned</span>
                      <span className="font-mono font-semibold tabular-nums text-[#C9232C]">
                        {analytics?.orderStats?.failed_or_returned ?? 0}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="bg-white border border-neutral-200 rounded-lg p-5 space-y-3">
                  <h2 className="font-display font-bold text-base">Financial Segregation Summary</h2>
                  <div className="divide-y divide-neutral-100 text-sm">
                    <div className="py-2.5 flex justify-between">
                      <span className="text-neutral-600">Pending COD Verification (KES)</span>
                      <span className="font-mono font-semibold tabular-nums">
                        {Number(analytics?.financeStats?.pending_cod_kes ?? 0).toLocaleString()}
                      </span>
                    </div>
                    <div className="py-2.5 flex justify-between">
                      <span className="text-neutral-600">Merchant Payable Liability (KES)</span>
                      <span className="font-mono font-semibold tabular-nums">
                        {Number(ledgerData.total_merchant_payable_kes ?? 0).toLocaleString()}
                      </span>
                    </div>
                    <div className="py-2.5 flex justify-between">
                      <span className="text-neutral-600">Pending Settlements (KES)</span>
                      <span className="font-mono font-semibold tabular-nums">
                        {Number(analytics?.settlementStats?.pending_remittance_kes ?? 0).toLocaleString()}
                      </span>
                    </div>
                    <div className="py-2.5 flex justify-between">
                      <span className="text-neutral-600">Verified Remitted Settlements (KES)</span>
                      <span className="font-mono font-semibold tabular-nums text-[#16A34A]">
                        {Number(analytics?.settlementStats?.remitted_kes ?? 0).toLocaleString()}
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* TAB 2: CRM & ONBOARDING */}
          {tab === 'crm' && (
            <div className="bg-white border border-neutral-200 rounded-lg overflow-hidden">
              <div className="p-5 border-b border-neutral-200 flex items-center justify-between">
                <div>
                  <h2 className="font-display font-bold text-base">International Merchant CRM Leads</h2>
                  <p className="text-xs text-neutral-500">Leads submitted via public website forms appear here automatically.</p>
                </div>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse text-xs">
                  <thead>
                    <tr className="bg-[#F5F5F5] border-b border-neutral-200 text-neutral-600 uppercase">
                      <th className="py-3 px-4">Lead Ref</th>
                      <th className="py-3 px-4">Business & Country</th>
                      <th className="py-3 px-4">Contact</th>
                      <th className="py-3 px-4">Est. Orders/Mo</th>
                      <th className="py-3 px-4">Pipeline Stage</th>
                      <th className="py-3 px-4">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-neutral-200">
                    {leads.length === 0 ? (
                      <tr>
                        <td colSpan={6} className="py-8 text-center text-neutral-500">
                          No CRM leads recorded yet. Enquiries submitted on /international-ecommerce-fulfilment/ appear here.
                        </td>
                      </tr>
                    ) : (
                      leads.map((lead) => (
                        <tr key={lead.id} className="hover:bg-neutral-50">
                          <td className="py-3 px-4 font-mono font-semibold">{lead.lead_ref}</td>
                          <td className="py-3 px-4">
                            <p className="font-semibold text-[#101010]">{lead.business_name}</p>
                            <p className="text-neutral-500">{lead.country} · {lead.product_categories}</p>
                          </td>
                          <td className="py-3 px-4">
                            <p>{lead.contact_person}</p>
                            <p className="text-neutral-500">{lead.email}</p>
                          </td>
                          <td className="py-3 px-4 font-mono tabular-nums">{lead.estimated_monthly_orders}</td>
                          <td className="py-3 px-4">
                            <select
                              value={lead.pipeline_stage}
                              onChange={(e) =>
                                runAction(
                                  () =>
                                    apiFetch(`/api/crm/leads/${lead.id}`, {
                                      method: 'PATCH',
                                      body: JSON.stringify({ pipeline_stage: e.target.value }),
                                    }),
                                  `Updated ${lead.lead_ref} stage.`
                                )
                              }
                              className="px-2 py-1 border border-neutral-300 rounded bg-white"
                            >
                              {['New Lead', 'Contacted', 'Qualified', 'Quotation', 'Negotiation', 'Agreement', 'Verification', 'Onboarding', 'Active Merchant'].map(
                                (st) => (
                                  <option key={st} value={st}>{st}</option>
                                )
                              )}
                            </select>
                          </td>
                          <td className="py-3 px-4">
                            {lead.converted_merchant_id ? (
                              <span className="font-mono text-[#16A34A]">Merchant #{lead.converted_merchant_id}</span>
                            ) : (
                              <button
                                type="button"
                                onClick={() => {
                                  const pwd = window.prompt('Set initial Merchant Portal password (min 8 characters):');
                                  if (!pwd || pwd.length < 8) return;
                                  void runAction(
                                    () =>
                                      apiFetch(`/api/crm/leads/${lead.id}/convert`, {
                                        method: 'POST',
                                        body: JSON.stringify({ portal_password: pwd }),
                                      }),
                                    `Converted ${lead.business_name} to Merchant Account.`
                                  );
                                }}
                                className="px-2.5 py-1 bg-[#101010] text-white rounded hover:bg-[#D58002] whitespace-nowrap"
                              >
                                Convert to Merchant
                              </button>
                            )}
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* TAB 3: MERCHANTS & KYC / BENEFICIARIES */}
          {tab === 'merchants' && (
            <div className="space-y-6">
              <div className="bg-white border border-neutral-200 rounded-lg p-5 space-y-4">
                <h2 className="font-display font-bold text-base">Register Direct Merchant Account</h2>
                <div className="grid grid-cols-1 sm:grid-cols-3 lg:grid-cols-6 gap-3">
                  <input
                    placeholder="Business Name *"
                    value={newMerchant.business_name}
                    onChange={(e) => setNewMerchant({ ...newMerchant, business_name: e.target.value })}
                    className="px-3 py-2 text-xs border border-neutral-300 rounded"
                  />
                  <input
                    placeholder="Country *"
                    value={newMerchant.country}
                    onChange={(e) => setNewMerchant({ ...newMerchant, country: e.target.value })}
                    className="px-3 py-2 text-xs border border-neutral-300 rounded"
                  />
                  <input
                    placeholder="Contact Name *"
                    value={newMerchant.primary_contact}
                    onChange={(e) => setNewMerchant({ ...newMerchant, primary_contact: e.target.value })}
                    className="px-3 py-2 text-xs border border-neutral-300 rounded"
                  />
                  <input
                    placeholder="Email *"
                    value={newMerchant.email}
                    onChange={(e) => setNewMerchant({ ...newMerchant, email: e.target.value })}
                    className="px-3 py-2 text-xs border border-neutral-300 rounded"
                  />
                  <input
                    placeholder="Phone *"
                    value={newMerchant.phone}
                    onChange={(e) => setNewMerchant({ ...newMerchant, phone: e.target.value })}
                    className="px-3 py-2 text-xs border border-neutral-300 rounded"
                  />
                  <input
                    type="password"
                    placeholder="Portal Password (8+ chars)"
                    value={newMerchant.portal_password}
                    onChange={(e) => setNewMerchant({ ...newMerchant, portal_password: e.target.value })}
                    className="px-3 py-2 text-xs border border-neutral-300 rounded"
                  />
                </div>
                <button
                  type="button"
                  onClick={() =>
                    runAction(
                      () =>
                        apiFetch('/api/merchants', {
                          method: 'POST',
                          body: JSON.stringify(newMerchant),
                        }),
                      'Merchant account registered.'
                    )
                  }
                  className="px-4 py-2 text-xs font-semibold bg-[#101010] text-white rounded hover:bg-[#D58002]"
                >
                  Create Merchant Account
                </button>
              </div>

              <div className="bg-white border border-neutral-200 rounded-lg overflow-hidden">
                <div className="p-4 border-b border-neutral-200 font-display font-bold text-sm">
                  Registered Merchants & KYC/KYB Status
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse text-xs">
                    <thead>
                      <tr className="bg-[#F5F5F5] border-b border-neutral-200 text-neutral-600 uppercase">
                        <th className="py-3 px-4">Code</th>
                        <th className="py-3 px-4">Business & Country</th>
                        <th className="py-3 px-4">KYC Status</th>
                        <th className="py-3 px-4">Sanctions & Agreement</th>
                        <th className="py-3 px-4">Status</th>
                        <th className="py-3 px-4">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-neutral-200">
                      {merchants.map((m) => (
                        <tr key={m.id}>
                          <td className="py-3 px-4 font-mono font-semibold">{m.merchant_code}</td>
                          <td className="py-3 px-4">
                            <p className="font-semibold">{m.business_name}</p>
                            <p className="text-neutral-500">{m.country} · {m.email}</p>
                          </td>
                          <td className="py-3 px-4 font-mono">{m.kyc_status}</td>
                          <td className="py-3 px-4 font-mono">
                            Sanctions: {m.sanctions_screened ? 'CLEARED' : 'PENDING'} · Agr: {m.agreement_signed ? 'SIGNED' : 'PENDING'}
                          </td>
                          <td className="py-3 px-4 font-mono font-semibold">{m.status}</td>
                          <td className="py-3 px-4">
                            {m.status !== 'ACTIVE' && (
                              <button
                                type="button"
                                onClick={() =>
                                  runAction(
                                    () =>
                                      apiFetch(`/api/merchants/${m.id}/verify`, {
                                        method: 'PATCH',
                                        body: JSON.stringify({
                                          kyc_status: 'VERIFIED',
                                          sanctions_screened: true,
                                          agreement_signed: true,
                                          status: 'ACTIVE',
                                        }),
                                      }),
                                    `${m.business_name} verified and activated.`
                                  )
                                }
                                className="px-2.5 py-1 bg-[#16A34A] text-white rounded hover:opacity-90 whitespace-nowrap"
                              >
                                Verify KYC & Activate
                              </button>
                            )}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              <div className="bg-white border border-neutral-200 rounded-lg overflow-hidden">
                <div className="p-4 border-b border-neutral-200 font-display font-bold text-sm">
                  Beneficiary Remittance Accounts Pending Finance Approval
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse text-xs">
                    <thead>
                      <tr className="bg-[#F5F5F5] border-b border-neutral-200 text-neutral-600 uppercase">
                        <th className="py-3 px-4">Merchant</th>
                        <th className="py-3 px-4">Beneficiary</th>
                        <th className="py-3 px-4">Channel & Currency</th>
                        <th className="py-3 px-4">Availability</th>
                        <th className="py-3 px-4">Approval Status</th>
                        <th className="py-3 px-4">Review</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-neutral-200">
                      {beneficiaries.map((b) => (
                        <tr key={b.id}>
                          <td className="py-3 px-4 font-mono">{b.merchant_code}</td>
                          <td className="py-3 px-4">
                            <p className="font-semibold">{b.beneficiary_name}</p>
                            <p className="text-neutral-500">{b.beneficiary_country} · {b.bank_name || b.mobile_money_number}</p>
                          </td>
                          <td className="py-3 px-4 font-mono">{b.channel} ({b.settlement_currency})</td>
                          <td className="py-3 px-4 font-mono">{b.channel_availability}</td>
                          <td className="py-3 px-4 font-mono">{b.approval_status}</td>
                          <td className="py-3 px-4 flex gap-2">
                            {b.approval_status === 'PENDING_FINANCE_APPROVAL' && (
                              <>
                                <button
                                  type="button"
                                  onClick={() =>
                                    runAction(
                                      () =>
                                        apiFetch(`/api/beneficiaries/${b.id}/approve`, {
                                          method: 'PATCH',
                                          body: JSON.stringify({ approval_status: 'APPROVED' }),
                                        }),
                                      'Beneficiary approved.'
                                    )
                                  }
                                  className="px-2 py-1 bg-[#16A34A] text-white rounded"
                                >
                                  Approve
                                </button>
                                <button
                                  type="button"
                                  onClick={() =>
                                    runAction(
                                      () =>
                                        apiFetch(`/api/beneficiaries/${b.id}/approve`, {
                                          method: 'PATCH',
                                          body: JSON.stringify({ approval_status: 'REJECTED' }),
                                        }),
                                      'Beneficiary rejected.'
                                    )
                                  }
                                  className="px-2 py-1 bg-[#C9232C] text-white rounded"
                                >
                                  Reject
                                </button>
                              </>
                            )}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {/* TAB 4: WMS RECEIVING & BINS */}
          {tab === 'wms' && (
            <div className="space-y-6">
              <div className="bg-white border border-neutral-200 rounded-lg p-5 space-y-4">
                <h2 className="font-display font-bold text-base">Register Inbound Shipment (ASN)</h2>
                <div className="grid grid-cols-1 sm:grid-cols-3 lg:grid-cols-5 gap-3">
                  <select
                    value={newAsn.merchant_id}
                    onChange={(e) => setNewAsn({ ...newAsn, merchant_id: e.target.value })}
                    className="px-3 py-2 text-xs border border-neutral-300 rounded bg-white"
                  >
                    <option value="">Select Merchant *</option>
                    {merchants.map((m) => (
                      <option key={m.id} value={m.id}>{m.merchant_code} — {m.business_name}</option>
                    ))}
                  </select>
                  <input
                    placeholder="Supplier Name *"
                    value={newAsn.supplier_name}
                    onChange={(e) => setNewAsn({ ...newAsn, supplier_name: e.target.value })}
                    className="px-3 py-2 text-xs border border-neutral-300 rounded"
                  />
                  <input
                    placeholder="Origin Country *"
                    value={newAsn.origin_country}
                    onChange={(e) => setNewAsn({ ...newAsn, origin_country: e.target.value })}
                    className="px-3 py-2 text-xs border border-neutral-300 rounded"
                  />
                  <input
                    placeholder="AWB / BL Shipment Ref *"
                    value={newAsn.shipment_ref}
                    onChange={(e) => setNewAsn({ ...newAsn, shipment_ref: e.target.value })}
                    className="px-3 py-2 text-xs border border-neutral-300 rounded"
                  />
                  <input
                    placeholder="Customs Clearance Ref"
                    value={newAsn.customs_clearance_ref}
                    onChange={(e) => setNewAsn({ ...newAsn, customs_clearance_ref: e.target.value })}
                    className="px-3 py-2 text-xs border border-neutral-300 rounded"
                  />
                  <input
                    placeholder="SKU *"
                    value={newAsn.sku}
                    onChange={(e) => setNewAsn({ ...newAsn, sku: e.target.value })}
                    className="px-3 py-2 text-xs border border-neutral-300 rounded font-mono"
                  />
                  <input
                    placeholder="Barcode *"
                    value={newAsn.barcode}
                    onChange={(e) => setNewAsn({ ...newAsn, barcode: e.target.value })}
                    className="px-3 py-2 text-xs border border-neutral-300 rounded font-mono"
                  />
                  <input
                    placeholder="Product Name *"
                    value={newAsn.product_name}
                    onChange={(e) => setNewAsn({ ...newAsn, product_name: e.target.value })}
                    className="px-3 py-2 text-xs border border-neutral-300 rounded"
                  />
                  <input
                    type="number"
                    placeholder="Expected Qty"
                    value={newAsn.expected_qty}
                    onChange={(e) => setNewAsn({ ...newAsn, expected_qty: e.target.value })}
                    className="px-3 py-2 text-xs border border-neutral-300 rounded font-mono tabular-nums"
                  />
                  <input
                    type="number"
                    placeholder="Unit Value (KES)"
                    value={newAsn.unit_value_kes}
                    onChange={(e) => setNewAsn({ ...newAsn, unit_value_kes: e.target.value })}
                    className="px-3 py-2 text-xs border border-neutral-300 rounded font-mono tabular-nums"
                  />
                </div>
                <button
                  type="button"
                  onClick={() =>
                    runAction(
                      () =>
                        apiFetch('/api/wms/shipments', {
                          method: 'POST',
                          body: JSON.stringify({
                            merchant_id: Number(newAsn.merchant_id),
                            supplier_name: newAsn.supplier_name,
                            origin_country: newAsn.origin_country,
                            shipment_ref: newAsn.shipment_ref,
                            customs_clearance_ref: newAsn.customs_clearance_ref,
                            appointment_date: newAsn.appointment_date,
                            items: [
                              {
                                sku: newAsn.sku,
                                barcode: newAsn.barcode,
                                product_name: newAsn.product_name,
                                expected_qty: Number(newAsn.expected_qty),
                                unit_value_kes: Number(newAsn.unit_value_kes),
                              },
                            ],
                          }),
                        }),
                      'Inbound ASN registered.'
                    )
                  }
                  className="px-4 py-2 text-xs font-semibold bg-[#101010] text-white rounded hover:bg-[#D58002]"
                >
                  Register ASN
                </button>
              </div>

              <div className="bg-white border border-neutral-200 rounded-lg overflow-hidden">
                <div className="p-4 border-b border-neutral-200 flex flex-wrap items-center justify-between gap-3">
                  <h3 className="font-display font-bold text-sm">Inbound Shipments & Goods Received Notes (GRN)</h3>
                  <div className="flex items-center gap-2 text-xs">
                    <span className="text-neutral-600">Put-Away Bin:</span>
                    <select
                      value={receiveBinId}
                      onChange={(e) => setReceiveBinId(e.target.value)}
                      className="px-2 py-1 border border-neutral-300 rounded bg-white font-mono"
                    >
                      {locations.map((l) => (
                        <option key={l.id} value={l.id}>{l.bin_code} ({l.zone})</option>
                      ))}
                    </select>
                  </div>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse text-xs">
                    <thead>
                      <tr className="bg-[#F5F5F5] border-b border-neutral-200 text-neutral-600 uppercase">
                        <th className="py-3 px-4">ASN Ref</th>
                        <th className="py-3 px-4">Merchant</th>
                        <th className="py-3 px-4">Items</th>
                        <th className="py-3 px-4">Status / GRN</th>
                        <th className="py-3 px-4">Receiving Action</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-neutral-200">
                      {shipments.map((s) => (
                        <tr key={s.id}>
                          <td className="py-3 px-4 font-mono font-semibold">
                            {s.asn_ref}
                            <p className="text-neutral-500 font-normal">{s.origin_country} · {s.shipment_ref}</p>
                          </td>
                          <td className="py-3 px-4">{s.merchant_code} · {s.business_name}</td>
                          <td className="py-3 px-4 font-mono">
                            {(s.items || []).map((it: any) => `${it.sku} (${it.expected_qty} exp / ${it.received_qty} rcv)`).join(', ')}
                          </td>
                          <td className="py-3 px-4 font-mono">
                            {s.status} {s.grn_number ? `· ${s.grn_number}` : ''}
                          </td>
                          <td className="py-3 px-4">
                            {s.status !== 'RECEIVED_GRN_ISSUED' && (
                              <button
                                type="button"
                                onClick={() =>
                                  runAction(
                                    () =>
                                      apiFetch(`/api/wms/shipments/${s.id}/receive`, {
                                        method: 'POST',
                                        body: JSON.stringify({ location_id: Number(receiveBinId) }),
                                      }),
                                    `Goods received and GRN generated for ${s.asn_ref}.`
                                  )
                                }
                                className="px-2.5 py-1 bg-[#D58002] text-white rounded hover:bg-[#A85F00] whitespace-nowrap"
                              >
                                Inspect & Issue GRN
                              </button>
                            )}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {/* TAB 5: INVENTORY & MOVEMENTS */}
          {tab === 'inventory' && (
            <div className="space-y-6">
              <div className="bg-white border border-neutral-200 rounded-lg p-5 space-y-3">
                <h2 className="font-display font-bold text-base">Authorized Stock Adjustment (Zero Negative-Stock Policy)</h2>
                <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
                  <select
                    value={adjForm.inventory_item_id}
                    onChange={(e) => setAdjForm({ ...adjForm, inventory_item_id: e.target.value })}
                    className="px-3 py-2 text-xs border border-neutral-300 rounded bg-white"
                  >
                    <option value="">Select SKU *</option>
                    {inventory.map((it) => (
                      <option key={it.id} value={it.id}>
                        {it.merchant_code} · {it.sku} (Avail: {it.available_qty})
                      </option>
                    ))}
                  </select>
                  <input
                    type="number"
                    placeholder="Qty Delta (+/-)"
                    value={adjForm.qty_delta}
                    onChange={(e) => setAdjForm({ ...adjForm, qty_delta: e.target.value })}
                    className="px-3 py-2 text-xs border border-neutral-300 rounded font-mono tabular-nums"
                  />
                  <input
                    placeholder="Mandatory Audit Reason *"
                    value={adjForm.notes}
                    onChange={(e) => setAdjForm({ ...adjForm, notes: e.target.value })}
                    className="px-3 py-2 text-xs border border-neutral-300 rounded"
                  />
                  <button
                    type="button"
                    onClick={() =>
                      runAction(
                        () =>
                          apiFetch('/api/inventory/adjust', {
                            method: 'POST',
                            body: JSON.stringify({
                              inventory_item_id: Number(adjForm.inventory_item_id),
                              qty_delta: Number(adjForm.qty_delta),
                              notes: adjForm.notes,
                            }),
                          }),
                        'Stock adjustment recorded.'
                      )
                    }
                    className="px-4 py-2 text-xs font-semibold bg-[#101010] text-white rounded hover:bg-[#D58002]"
                  >
                    Apply Adjustment
                  </button>
                </div>
              </div>

              <div className="bg-white border border-neutral-200 rounded-lg overflow-hidden">
                <div className="p-4 border-b border-neutral-200 font-display font-bold text-sm">
                  Merchant-Isolated Warehouse Stock Catalogue
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse text-xs">
                    <thead>
                      <tr className="bg-[#F5F5F5] border-b border-neutral-200 text-neutral-600 uppercase">
                        <th className="py-3 px-4">Merchant</th>
                        <th className="py-3 px-4">SKU / Product</th>
                        <th className="py-3 px-4">Bin</th>
                        <th className="py-3 px-4 text-right">Available</th>
                        <th className="py-3 px-4 text-right">Reserved</th>
                        <th className="py-3 px-4 text-right">Picked</th>
                        <th className="py-3 px-4 text-right">Quarantine / Damaged</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-neutral-200">
                      {inventory.map((it) => (
                        <tr key={it.id}>
                          <td className="py-3 px-4 font-mono">{it.merchant_code}</td>
                          <td className="py-3 px-4">
                            <p className="font-mono font-semibold">{it.sku}</p>
                            <p className="text-neutral-600">{it.product_name}</p>
                          </td>
                          <td className="py-3 px-4 font-mono">{it.bin_code || '-'}</td>
                          <td className="py-3 px-4 text-right font-mono font-semibold tabular-nums">{it.available_qty}</td>
                          <td className="py-3 px-4 text-right font-mono tabular-nums">{it.reserved_qty}</td>
                          <td className="py-3 px-4 text-right font-mono tabular-nums">{it.picked_qty}</td>
                          <td className="py-3 px-4 text-right font-mono tabular-nums">
                            {it.quarantined_qty} / {it.damaged_qty}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              <div className="bg-white border border-neutral-200 rounded-lg overflow-hidden">
                <div className="p-4 border-b border-neutral-200 font-display font-bold text-sm">
                  Immutable Stock Movement Ledger
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse text-xs">
                    <thead>
                      <tr className="bg-[#F5F5F5] border-b border-neutral-200 text-neutral-600 uppercase">
                        <th className="py-2.5 px-4">Timestamp</th>
                        <th className="py-2.5 px-4">Merchant · SKU</th>
                        <th className="py-2.5 px-4">Movement</th>
                        <th className="py-2.5 px-4 text-right">Delta</th>
                        <th className="py-2.5 px-4 text-right">Avail. Balance</th>
                        <th className="py-2.5 px-4">Reference & Notes</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-neutral-200">
                      {movements.slice(0, 40).map((mv) => (
                        <tr key={mv.id}>
                          <td className="py-2.5 px-4 font-mono text-neutral-500 tabular-nums">{mv.created_at}</td>
                          <td className="py-2.5 px-4 font-mono">{mv.merchant_code} · {mv.sku}</td>
                          <td className="py-2.5 px-4 font-mono font-semibold">{mv.movement_type}</td>
                          <td className="py-2.5 px-4 text-right font-mono tabular-nums">{mv.qty_delta}</td>
                          <td className="py-2.5 px-4 text-right font-mono tabular-nums">{mv.balance_after}</td>
                          <td className="py-2.5 px-4 text-neutral-600">{mv.reference_id} — {mv.notes}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {/* TAB 6: OMS & FULFILMENT PIPELINE */}
          {tab === 'orders' && (
            <div className="space-y-6">
              <div className="bg-white border border-neutral-200 rounded-lg p-5 space-y-3">
                <h2 className="font-display font-bold text-base">Import Idempotent Order (OMS)</h2>
                <div className="grid grid-cols-1 sm:grid-cols-3 lg:grid-cols-5 gap-3">
                  <select
                    value={newOrder.merchant_id}
                    onChange={(e) => setNewOrder({ ...newOrder, merchant_id: e.target.value })}
                    className="px-3 py-2 text-xs border border-neutral-300 rounded bg-white"
                  >
                    <option value="">Merchant *</option>
                    {merchants.map((m) => (
                      <option key={m.id} value={m.id}>{m.merchant_code} — {m.business_name}</option>
                    ))}
                  </select>
                  <input
                    placeholder="External Order ID *"
                    value={newOrder.external_order_id}
                    onChange={(e) => setNewOrder({ ...newOrder, external_order_id: e.target.value })}
                    className="px-3 py-2 text-xs border border-neutral-300 rounded font-mono"
                  />
                  <input
                    placeholder="Customer Name *"
                    value={newOrder.customer_name}
                    onChange={(e) => setNewOrder({ ...newOrder, customer_name: e.target.value })}
                    className="px-3 py-2 text-xs border border-neutral-300 rounded"
                  />
                  <input
                    placeholder="Kenyan Phone *"
                    value={newOrder.customer_phone}
                    onChange={(e) => setNewOrder({ ...newOrder, customer_phone: e.target.value })}
                    className="px-3 py-2 text-xs border border-neutral-300 rounded font-mono"
                  />
                  <input
                    placeholder="Delivery Address *"
                    value={newOrder.delivery_address}
                    onChange={(e) => setNewOrder({ ...newOrder, delivery_address: e.target.value })}
                    className="px-3 py-2 text-xs border border-neutral-300 rounded"
                  />
                  <input
                    placeholder="SKU (Merchant Owned) *"
                    value={newOrder.sku}
                    onChange={(e) => setNewOrder({ ...newOrder, sku: e.target.value })}
                    className="px-3 py-2 text-xs border border-neutral-300 rounded font-mono"
                  />
                  <input
                    type="number"
                    min={1}
                    placeholder="Qty"
                    value={newOrder.quantity}
                    onChange={(e) => setNewOrder({ ...newOrder, quantity: e.target.value })}
                    className="px-3 py-2 text-xs border border-neutral-300 rounded font-mono"
                  />
                  <select
                    value={newOrder.delivery_zone}
                    onChange={(e) => setNewOrder({ ...newOrder, delivery_zone: e.target.value })}
                    className="px-3 py-2 text-xs border border-neutral-300 rounded bg-white"
                  >
                    <option value="NBO-CBD">NBO-CBD</option>
                    <option value="NBO-WEST">NBO-WEST</option>
                    <option value="NBO-EAST">NBO-EAST</option>
                    <option value="NBO-METRO">NBO-METRO</option>
                    <option value="MSA-CITY">MSA-CITY</option>
                  </select>
                  <input
                    type="number"
                    placeholder="COD Amount (KES)"
                    value={newOrder.cod_amount_kes}
                    onChange={(e) => setNewOrder({ ...newOrder, cod_amount_kes: e.target.value })}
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
                              merchant_id: Number(newOrder.merchant_id),
                              external_order_id: newOrder.external_order_id,
                              customer_name: newOrder.customer_name,
                              customer_phone: newOrder.customer_phone,
                              delivery_address: newOrder.delivery_address,
                              delivery_zone: newOrder.delivery_zone,
                              payment_type: newOrder.payment_type,
                              cod_amount_kes: Number(newOrder.cod_amount_kes),
                              items: [{ sku: newOrder.sku, quantity: Number(newOrder.quantity) }],
                            }),
                          }),
                        'Order import processed.'
                      )
                    }
                    className="px-4 py-2 text-xs font-semibold bg-[#101010] text-white rounded hover:bg-[#D58002]"
                  >
                    Import Order
                  </button>
                </div>
              </div>

              <div className="bg-white border border-neutral-200 rounded-lg overflow-hidden">
                <div className="p-4 border-b border-neutral-200 flex flex-wrap items-center justify-between gap-3">
                  <span className="font-display font-bold text-sm">Fulfilment Pipeline (Pick → Pack → Dispatch)</span>
                  <div className="flex items-center gap-2 text-xs">
                    <span>Assign Driver on Dispatch:</span>
                    <select
                      value={selectedDriverId}
                      onChange={(e) => setSelectedDriverId(e.target.value)}
                      className="px-2 py-1 border border-neutral-300 rounded bg-white"
                    >
                      <option value="">Select Driver...</option>
                      {drivers.map((d) => (
                        <option key={d.id} value={d.id}>{d.full_name} ({d.email})</option>
                      ))}
                    </select>
                  </div>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse text-xs">
                    <thead>
                      <tr className="bg-[#F5F5F5] border-b border-neutral-200 text-neutral-600 uppercase">
                        <th className="py-3 px-4">Order / Tracking</th>
                        <th className="py-3 px-4">Merchant</th>
                        <th className="py-3 px-4">Recipient & Zone</th>
                        <th className="py-3 px-4 text-right">COD (KES)</th>
                        <th className="py-3 px-4">Status</th>
                        <th className="py-3 px-4">Advance Stage</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-neutral-200">
                      {orders.map((o) => (
                        <tr key={o.id}>
                          <td className="py-3 px-4 font-mono">
                            <p className="font-semibold">{o.order_ref}</p>
                            <p className="text-neutral-500">{o.tracking_number}</p>
                          </td>
                          <td className="py-3 px-4 font-mono">{o.merchant_code}</td>
                          <td className="py-3 px-4">
                            <p className="font-semibold">{o.customer_name}</p>
                            <p className="text-neutral-500">{o.delivery_zone} · {o.driver_name ? `Driver: ${o.driver_name}` : 'Unassigned'}</p>
                          </td>
                          <td className="py-3 px-4 text-right font-mono tabular-nums">{Number(o.cod_amount_kes).toLocaleString()}</td>
                          <td className="py-3 px-4 font-mono font-semibold">{o.status}</td>
                          <td className="py-3 px-4">
                            {['STOCK_RESERVED', 'PICKING', 'PICKED', 'PACKING', 'PACKED', 'READY_FOR_DISPATCH', 'DISPATCHED'].includes(o.status) && (
                              <button
                                type="button"
                                onClick={() =>
                                  runAction(
                                    () =>
                                      apiFetch(`/api/fulfilment/orders/${o.id}/advance`, {
                                        method: 'POST',
                                        body: JSON.stringify({
                                          driver_id: selectedDriverId ? Number(selectedDriverId) : undefined,
                                        }),
                                      }),
                                    `Order ${o.order_ref} advanced.`
                                  )
                                }
                                className="px-2.5 py-1 bg-[#101010] text-white rounded hover:bg-[#D58002] whitespace-nowrap"
                              >
                                {o.status === 'READY_FOR_DISPATCH' ? 'Dispatch to Driver' : 'Advance Stage'}
                              </button>
                            )}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {/* TAB 7: CALL CENTRE & CUSTOMER 360 VERIFICATION DESK */}
          {tab === 'call_centre' && (
            <div className="space-y-6">
              {/* Top Verification Desk Banner & Screen-Pop Lookup */}
              <div className="bg-[#101010] text-white rounded-xl p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4 border border-neutral-800">
                <div className="flex items-start gap-3.5">
                  <div className="w-10 h-10 rounded-lg bg-[#D58002]/20 border border-[#D58002]/40 flex items-center justify-center shrink-0">
                    <Headset className="w-5 h-5 text-[#FCC002]" />
                  </div>
                  <div>
                    <h2 className="font-display font-bold text-base">Call Centre &amp; Customer 360 Verification Desk</h2>
                    <p className="text-xs text-neutral-300 mt-0.5">
                      Confirmation-gated order verification, Kenyan address normalization, and omnichannel call logging.
                    </p>
                  </div>
                </div>

                <form
                  onSubmit={async (e) => {
                    e.preventDefault();
                    if (!screenPopQuery.trim()) return;
                    try {
                      const res = await apiFetch(`/api/call-centre/screen-pop?q=${encodeURIComponent(screenPopQuery.trim())}`);
                      setScreenPopResults(res.matches || []);
                      setQueueFilter('SCREENPOP');
                      if (res.matches?.[0]) {
                        setSelectedCallOrder(res.matches[0]);
                        setCallEditAddress(res.matches[0].delivery_address || '');
                        setCallEditZone(res.matches[0].delivery_zone || 'NBO-CBD');
                      }
                    } catch (err: any) {
                      notify('err', err.message || 'Screen-Pop lookup failed');
                    }
                  }}
                  className="flex items-center gap-2"
                >
                  <input
                    value={screenPopQuery}
                    onChange={(e) => setScreenPopQuery(e.target.value)}
                    placeholder="Screen-Pop: +2547... or ORD-NBO-..."
                    className="px-3.5 py-2 text-xs bg-white text-[#101010] rounded-lg w-60 sm:w-72 font-mono outline-none"
                  />
                  <button
                    type="submit"
                    className="px-4 py-2 text-xs font-semibold bg-[#D58002] text-white rounded-lg hover:bg-[#FCC002] hover:text-[#101010] transition-colors whitespace-nowrap"
                  >
                    Screen-Pop Lookup
                  </button>
                </form>
              </div>

              {/* 8 Call Centre KPI Cards */}
              <div className="grid grid-cols-2 sm:grid-cols-4 xl:grid-cols-8 gap-3">
                {[
                  { label: 'New Awaiting', value: callCentreKpis.new_awaiting, color: 'text-[#101010]' },
                  { label: 'Address Issues', value: callCentreKpis.address_issues, color: 'text-[#D58002]' },
                  { label: 'Callbacks / No Ans', value: callCentreKpis.callbacks_no_answer, color: 'text-[#A85F00]' },
                  { label: 'Confirmed', value: callCentreKpis.confirmed, color: 'text-[#16A34A]' },
                  { label: 'Dispatched', value: callCentreKpis.dispatched, color: 'text-[#101010]' },
                  { label: 'Delivered', value: callCentreKpis.delivered, color: 'text-[#16A34A]' },
                  { label: 'Cancelled / Ret', value: callCentreKpis.cancelled_returned, color: 'text-[#C9232C]' },
                  { label: 'Confirm Rate', value: `${callCentreKpis.confirm_rate}%`, color: 'text-[#101010]' },
                ].map((k) => (
                  <div key={k.label} className="bg-white border border-neutral-200 rounded-xl p-4">
                    <p className="text-[11px] text-neutral-500 truncate">{k.label}</p>
                    <p className={`font-mono text-2xl font-bold mt-1.5 tabular-nums ${k.color}`}>{k.value ?? 0}</p>
                  </div>
                ))}
              </div>

              {/* Split Workspace: Verification Queue + Customer 360 Workspace */}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
                <div className="lg:col-span-5 bg-white border border-neutral-200 rounded-xl p-5 space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h3 className="font-display font-bold text-sm text-[#101010]">
                      Verification Queue (
                      {queueFilter === 'SCREENPOP'
                        ? screenPopResults?.length || 0
                        : queueFilter === 'CALLBACKS'
                        ? callQueue.filter((q) => ['RESCHEDULED', 'CUSTOMER_UNREACHABLE', 'FAILED_DELIVERY'].includes(q.status)).length
                        : callQueue.length}
                      )
                    </h3>
                    <select
                      value={queueFilter}
                      onChange={(e) => setQueueFilter(e.target.value as any)}
                      className="px-2.5 py-1.5 text-[11px] font-mono border border-neutral-300 rounded-lg bg-white"
                    >
                      <option value="ACTIVE">ACTIVE TIMELINE (NEW &amp; PENDING)</option>
                      <option value="CALLBACKS">UNREACHABLE / RESCHEDULED</option>
                      {screenPopResults && <option value="SCREENPOP">SCREEN-POP MATCHES</option>}
                    </select>
                  </div>

                  {(() => {
                    const list =
                      queueFilter === 'SCREENPOP'
                        ? screenPopResults || []
                        : queueFilter === 'CALLBACKS'
                        ? callQueue.filter((q) => ['RESCHEDULED', 'CUSTOMER_UNREACHABLE', 'FAILED_DELIVERY'].includes(q.status))
                        : callQueue;

                    if (list.length === 0) {
                      return (
                        <div className="border border-dashed border-neutral-300 rounded-lg p-8 text-center text-xs text-neutral-500">
                          Active agent timeline is clear — all pending orders have been confirmed or dispositioned.
                        </div>
                      );
                    }

                    return (
                      <div className="divide-y divide-neutral-200 max-h-[460px] overflow-y-auto border border-neutral-200 rounded-lg">
                        {list.map((q: any) => {
                          const selected = selectedCallOrder?.id === q.id;
                          return (
                            <button
                              key={q.id}
                              type="button"
                              onClick={() => {
                                setSelectedCallOrder(q);
                                setCallEditAddress(q.delivery_address || '');
                                setCallEditZone(q.delivery_zone || 'NBO-CBD');
                                setCallNote('');
                              }}
                              className={`w-full text-left p-3.5 transition-colors space-y-1 ${
                                selected ? 'bg-[#FFF8EB] border-l-4 border-l-[#D58002]' : 'hover:bg-neutral-50'
                              }`}
                            >
                              <div className="flex items-center justify-between gap-2">
                                <span className="font-mono text-xs font-bold text-[#101010]">{q.order_ref}</span>
                                <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-neutral-100 text-neutral-700">
                                  {q.status}
                                </span>
                              </div>
                              <p className="text-xs font-semibold text-neutral-800">
                                {q.customer_name} · <span className="font-mono">{q.customer_phone}</span>
                              </p>
                              <p className="text-[11px] text-neutral-500">
                                {q.merchant_code} · KES {Number(q.cod_amount_kes || 0).toLocaleString()} · {(q.calls || []).length} call(s)
                              </p>
                            </button>
                          );
                        })}
                      </div>
                    );
                  })()}
                </div>

                {/* Right: Customer 360 Workspace */}
                <div className="lg:col-span-7 bg-white border border-neutral-200 rounded-xl p-6 min-h-[260px]">
                  {!selectedCallOrder ? (
                    <div className="h-full min-h-[210px] flex items-center justify-center text-center text-xs text-neutral-500">
                      Select an order from the Verification Queue or use Screen-Pop Lookup to open the Customer 360 Omnichannel Workspace.
                    </div>
                  ) : (
                    <div className="space-y-5">
                      <div className="flex flex-wrap items-start justify-between gap-3 border-b border-neutral-200 pb-4">
                        <div>
                          <p className="text-[11px] font-mono text-[#A85F00] uppercase">
                            Customer 360 Profile · {selectedCallOrder.merchant_code}
                          </p>
                          <h3 className="font-display font-bold text-lg text-[#101010]">
                            {selectedCallOrder.customer_name} — <span className="font-mono">{selectedCallOrder.customer_phone}</span>
                          </h3>
                          <p className="text-xs font-mono text-neutral-500 mt-0.5">
                            Order: {selectedCallOrder.order_ref} · Tracking: {selectedCallOrder.tracking_number} · Status: {selectedCallOrder.status}
                          </p>
                        </div>
                        <div className="text-right">
                          <p className="text-[11px] text-neutral-500">{selectedCallOrder.payment_type}</p>
                          <p className="font-mono font-bold text-base text-[#101010] tabular-nums">
                            KES {Number(selectedCallOrder.cod_amount_kes || 0).toLocaleString()}
                          </p>
                        </div>
                      </div>

                      <div className="bg-[#F5F5F5] rounded-lg p-3 text-xs space-y-1">
                        <p className="font-semibold text-neutral-700">Order Items:</p>
                        <p className="font-mono text-[#101010]">
                          {(selectedCallOrder.items || []).map((it: any) => `${it.sku} (${it.product_name}) × ${it.quantity}`).join(', ') || 'No item breakdown'}
                        </p>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                        <div className="sm:col-span-2">
                          <label className="block text-[11px] font-semibold text-neutral-600 mb-1">Normalized Delivery Address</label>
                          <input
                            value={callEditAddress}
                            onChange={(e) => setCallEditAddress(e.target.value)}
                            className="w-full px-3 py-2 text-xs border border-neutral-300 rounded-lg"
                          />
                        </div>
                        <div>
                          <label className="block text-[11px] font-semibold text-neutral-600 mb-1">Delivery Zone</label>
                          <input
                            value={callEditZone}
                            onChange={(e) => setCallEditZone(e.target.value)}
                            className="w-full px-3 py-2 text-xs border border-neutral-300 rounded-lg font-mono"
                          />
                        </div>
                      </div>

                      <div>
                        <label className="block text-[11px] font-semibold text-neutral-600 mb-1">Agent Call Notes / Disposition Reason</label>
                        <input
                          value={callNote}
                          onChange={(e) => setCallNote(e.target.value)}
                          placeholder="e.g. Verified estate gate code and M-Pesa readiness"
                          className="w-full px-3 py-2 text-xs border border-neutral-300 rounded-lg"
                        />
                      </div>

                      <div className="flex flex-wrap gap-2">
                        <button
                          type="button"
                          onClick={() =>
                            runAction(
                              async () => {
                                await apiFetch(`/api/call-centre/orders/${selectedCallOrder.id}/call`, {
                                  method: 'POST',
                                  body: JSON.stringify({
                                    outcome: 'CONFIRMED',
                                    notes: callNote || 'Customer confirmed address and COD amount',
                                    updated_address: callEditAddress,
                                    updated_zone: callEditZone,
                                  }),
                                });
                                setSelectedCallOrder(null);
                              },
                              `Order ${selectedCallOrder.order_ref} confirmed and stock reserved.`
                            )
                          }
                          className="px-3.5 py-2 text-xs font-semibold bg-[#16A34A] text-white rounded-lg hover:opacity-90"
                        >
                          Confirm &amp; Reserve Stock
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            runAction(
                              () =>
                                apiFetch(`/api/call-centre/orders/${selectedCallOrder.id}/call`, {
                                  method: 'POST',
                                  body: JSON.stringify({
                                    outcome: 'ADDRESS_UPDATED',
                                    notes: callNote || 'Address normalized by agent',
                                    updated_address: callEditAddress,
                                    updated_zone: callEditZone,
                                  }),
                                }),
                              'Normalized address saved.'
                            )
                          }
                          className="px-3 py-2 text-xs font-semibold bg-[#101010] text-white rounded-lg hover:bg-[#D58002]"
                        >
                          Save Address Only
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            runAction(
                              () =>
                                apiFetch(`/api/call-centre/orders/${selectedCallOrder.id}/call`, {
                                  method: 'POST',
                                  body: JSON.stringify({ outcome: 'RESCHEDULED', notes: callNote || 'Customer requested callback / reschedule' }),
                                }),
                              'Logged reschedule request.'
                            )
                          }
                          className="px-3 py-2 text-xs font-semibold border border-neutral-300 rounded-lg hover:bg-neutral-50"
                        >
                          Reschedule
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            runAction(
                              () =>
                                apiFetch(`/api/call-centre/orders/${selectedCallOrder.id}/call`, {
                                  method: 'POST',
                                  body: JSON.stringify({ outcome: 'UNREACHABLE', notes: callNote || 'No answer on call attempt' }),
                                }),
                              'Logged unreachable attempt.'
                            )
                          }
                          className="px-3 py-2 text-xs font-semibold border border-neutral-300 rounded-lg hover:bg-neutral-50"
                        >
                          Unreachable
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            runAction(
                              async () => {
                                await apiFetch(`/api/call-centre/orders/${selectedCallOrder.id}/call`, {
                                  method: 'POST',
                                  body: JSON.stringify({ outcome: 'CANCELLED', notes: callNote || 'Customer cancelled order' }),
                                });
                                setSelectedCallOrder(null);
                              },
                              'Order cancelled.'
                            )
                          }
                          className="px-3 py-2 text-xs font-semibold bg-[#C9232C] text-white rounded-lg hover:opacity-90"
                        >
                          Cancel Order
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              </div>

              {/* Bottom: Omnichannel Support & Call Log */}
              <div className="bg-white border border-neutral-200 rounded-xl overflow-hidden">
                <div className="p-4 border-b border-neutral-200 font-display font-bold text-sm">
                  Omnichannel Support &amp; Call Log ({callLogs.length + tickets.length})
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse text-xs">
                    <thead>
                      <tr className="bg-[#F5F5F5] border-b border-neutral-200 text-neutral-600 uppercase">
                        <th className="py-3 px-4">Order / Ticket Ref</th>
                        <th className="py-3 px-4">Channel &amp; Customer</th>
                        <th className="py-3 px-4">Notes / Outcome</th>
                        <th className="py-3 px-4">Status</th>
                        <th className="py-3 px-4">Timestamp</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-neutral-200">
                      {callLogs.length === 0 && tickets.length === 0 ? (
                        <tr>
                          <td colSpan={5} className="py-8 text-center text-neutral-500">
                            No call attempts or omnichannel support logs recorded yet.
                          </td>
                        </tr>
                      ) : (
                        <>
                          {callLogs.map((cl) => (
                            <tr key={`call-${cl.id}`}>
                              <td className="py-3 px-4 font-mono font-semibold">{cl.order_ref}</td>
                              <td className="py-3 px-4">
                                CALL ATTEMPT #{cl.attempt_number} · {cl.customer_name} ({cl.customer_phone})
                              </td>
                              <td className="py-3 px-4 text-neutral-600">
                                {cl.agent_name || 'Agent'}: {cl.notes}
                              </td>
                              <td className="py-3 px-4 font-mono font-semibold">{cl.outcome}</td>
                              <td className="py-3 px-4 font-mono text-neutral-500">{cl.created_at}</td>
                            </tr>
                          ))}
                          {tickets.map((t) => (
                            <tr key={`tkt-${t.id}`}>
                              <td className="py-3 px-4 font-mono font-semibold">{t.ticket_ref}</td>
                              <td className="py-3 px-4">SUPPORT TICKET · {t.subject}</td>
                              <td className="py-3 px-4 text-neutral-600">{t.message || '-'}</td>
                              <td className="py-3 px-4 font-mono">{t.status}</td>
                              <td className="py-3 px-4 font-mono text-neutral-500">{t.created_at}</td>
                            </tr>
                          ))}
                        </>
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {/* TAB 8: CENTRAL NOTIFICATION & LIFECYCLE ENGINE */}
          {tab === 'notifications' && (
            <div className="space-y-6">
              <div className="bg-white border border-neutral-200 rounded-xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <h2 className="font-display font-bold text-lg text-[#101010]">Central Notification &amp; Lifecycle Engine</h2>
                  <p className="text-xs text-neutral-500 mt-0.5">
                    Non-secret provider routing metadata &amp; lifecycle notification rules. Secret API tokens/passwords are never stored in browser-readable storage.
                  </p>
                </div>
                <span className="text-[11px] font-mono px-3 py-1.5 bg-[#F5F5F5] border border-neutral-200 rounded-lg text-neutral-700">
                  {notifEngine.triggers.length} Rules Persisted in SQLite
                </span>
              </div>

              {/* 3 Provider Metadata Cards */}
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
                {/* SMS Gateway */}
                {(() => {
                  const smsCh = notifEngine.channels.find((c) => c.channel_key === 'SMS');
                  return (
                    <div className="bg-white border border-neutral-200 rounded-xl p-5 flex flex-col justify-between space-y-4">
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <h3 className="font-display font-bold text-sm text-[#101010]">SMS Gateway (Africa&apos;s Talking)</h3>
                          <p className="text-[11px] text-neutral-500">Kenyan &amp; East African SMS Alerts</p>
                        </div>
                        <span className={`text-[10px] font-mono px-2 py-1 rounded ${smsCh?.status === 'CONFIGURED' ? 'bg-emerald-50 text-emerald-700' : 'bg-neutral-100 text-neutral-600'}`}>
                          {smsCh?.status || 'AWAITING_CREDENTIALS'}
                        </span>
                      </div>
                      <div className="space-y-3 text-xs">
                        <div>
                          <label className="block text-[11px] font-semibold text-neutral-600 mb-1">Sender ID / Username</label>
                          <input
                            value={smsCfg.sender_id}
                            onChange={(e) => setSmsCfg({ ...smsCfg, sender_id: e.target.value, username: e.target.value })}
                            className="w-full px-3 py-2 border border-neutral-300 rounded-lg font-mono"
                          />
                        </div>
                        <div className="p-2.5 bg-[#F5F5F5] border border-neutral-200 rounded-lg text-[11px] text-neutral-600 font-mono">
                          API Key: Managed server-side via process.env.AFRICASTALKING_API_KEY
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() =>
                          runAction(
                            () =>
                              apiFetch('/api/notifications/channels/SMS', {
                                method: 'PUT',
                                body: JSON.stringify(smsCfg),
                              }),
                            'SMS routing metadata saved.'
                          )
                        }
                        className="w-full py-2.5 text-xs font-semibold bg-[#101010] text-white rounded-lg hover:bg-[#D58002] transition-colors"
                      >
                        Save SMS Sender Config
                      </button>
                    </div>
                  );
                })()}

                {/* WhatsApp Business Cloud API */}
                {(() => {
                  const waCh = notifEngine.channels.find((c) => c.channel_key === 'WHATSAPP');
                  return (
                    <div className="bg-white border border-neutral-200 rounded-xl p-5 flex flex-col justify-between space-y-4">
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <h3 className="font-display font-bold text-sm text-[#101010]">WhatsApp Business Cloud API</h3>
                          <p className="text-[11px] text-neutral-500">Order &amp; Delivery Confirmations</p>
                        </div>
                        <span className={`text-[10px] font-mono px-2 py-1 rounded ${waCh?.status === 'CONFIGURED' ? 'bg-emerald-50 text-emerald-700' : 'bg-neutral-100 text-neutral-600'}`}>
                          {waCh?.status || 'NOT_CONFIGURED'}
                        </span>
                      </div>
                      <div className="space-y-3 text-xs">
                        <div>
                          <label className="block text-[11px] font-semibold text-neutral-600 mb-1">Meta Phone Number ID</label>
                          <input
                            value={waCfg.phone_number_id}
                            onChange={(e) => setWaCfg({ phone_number_id: e.target.value })}
                            placeholder="e.g. 1049281749201"
                            className="w-full px-3 py-2 border border-neutral-300 rounded-lg font-mono"
                          />
                        </div>
                        <div className="p-2.5 bg-[#F5F5F5] border border-neutral-200 rounded-lg text-[11px] text-neutral-600 font-mono">
                          System Token &amp; App Secret: Managed server-side via process.env.META_WA_TOKEN
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() =>
                          runAction(
                            () =>
                              apiFetch('/api/notifications/channels/WHATSAPP', {
                                method: 'PUT',
                                body: JSON.stringify(waCfg),
                              }),
                            'WhatsApp Phone Number ID saved.'
                          )
                        }
                        className="w-full py-2.5 text-xs font-semibold bg-[#101010] text-white rounded-lg hover:bg-[#D58002] transition-colors"
                      >
                        Save WhatsApp Endpoint ID
                      </button>
                    </div>
                  );
                })()}

                {/* Transactional Email SMTP */}
                {(() => {
                  const smtpCh = notifEngine.channels.find((c) => c.channel_key === 'SMTP');
                  return (
                    <div className="bg-white border border-neutral-200 rounded-xl p-5 flex flex-col justify-between space-y-4">
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <h3 className="font-display font-bold text-sm text-[#101010]">Transactional Email (SMTP)</h3>
                          <p className="text-[11px] text-neutral-500">Merchant &amp; Settlement Statements</p>
                        </div>
                        <span className={`text-[10px] font-mono px-2 py-1 rounded ${smtpCh?.status === 'CONFIGURED' ? 'bg-emerald-50 text-emerald-700' : 'bg-neutral-100 text-neutral-600'}`}>
                          {smtpCh?.status || 'AWAITING_CREDENTIALS'}
                        </span>
                      </div>
                      <div className="space-y-2.5 text-xs">
                        <div className="grid grid-cols-3 gap-2">
                          <input
                            value={smtpCfg.smtp_host}
                            onChange={(e) => setSmtpCfg({ ...smtpCfg, smtp_host: e.target.value })}
                            placeholder="smtp.nfc.co.ke"
                            className="col-span-2 px-3 py-2 border border-neutral-300 rounded-lg font-mono"
                          />
                          <input
                            value={smtpCfg.smtp_port}
                            onChange={(e) => setSmtpCfg({ ...smtpCfg, smtp_port: e.target.value })}
                            placeholder="587"
                            className="px-3 py-2 border border-neutral-300 rounded-lg font-mono"
                          />
                        </div>
                        <input
                          value={smtpCfg.from_email}
                          onChange={(e) => setSmtpCfg({ ...smtpCfg, from_email: e.target.value })}
                          placeholder="ops@nfc.co.ke"
                          className="w-full px-3 py-2 border border-neutral-300 rounded-lg font-mono"
                        />
                      </div>
                      <button
                        type="button"
                        onClick={() =>
                          runAction(
                            () =>
                              apiFetch('/api/notifications/channels/SMTP', {
                                method: 'PUT',
                                body: JSON.stringify(smtpCfg),
                              }),
                            'SMTP routing metadata saved.'
                          )
                        }
                        className="w-full py-2.5 text-xs font-semibold bg-[#101010] text-white rounded-lg hover:bg-[#D58002] transition-colors"
                      >
                        Save SMTP Routing Config
                      </button>
                    </div>
                  );
                })()}
              </div>

              {/* Lifecycle Notification Trigger Matrix */}
              <div className="bg-white border border-neutral-200 rounded-xl p-5 space-y-4">
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
                  <div>
                    <h3 className="font-display font-bold text-base text-[#101010]">
                      Lifecycle Notification Trigger Matrix ({notifEngine.triggers.length} Triggers)
                    </h3>
                    <p className="text-xs text-neutral-500">
                      Control master activation, In-App / SMS / WhatsApp / Email channels, and recipient audience per operational state transition.
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <div className="relative">
                      <Search className="w-3.5 h-3.5 text-neutral-400 absolute left-2.5 top-2.5" />
                      <input
                        value={triggerSearch}
                        onChange={(e) => setTriggerSearch(e.target.value)}
                        placeholder="Filter triggers..."
                        className="pl-8 pr-3 py-1.5 text-xs border border-neutral-300 rounded-lg w-44"
                      />
                    </div>
                    {(['ALL', 'ORDER', 'FLEET', 'FINANCE'] as const).map((cat) => (
                      <button
                        key={cat}
                        type="button"
                        onClick={() => setTriggerFilter(cat)}
                        className={`px-3 py-1.5 text-xs font-semibold rounded-lg border transition-colors ${
                          triggerFilter === cat
                            ? 'bg-[#101010] text-white border-[#101010]'
                            : 'bg-white text-neutral-700 border-neutral-300 hover:bg-neutral-50'
                        }`}
                      >
                        {cat}
                      </button>
                    ))}
                    <button
                      type="button"
                      onClick={() => setShowAddTrigger((v) => !v)}
                      className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-semibold bg-[#D58002] text-white rounded-lg hover:bg-[#101010]"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      <span>Add Trigger</span>
                    </button>
                  </div>
                </div>

                {showAddTrigger && (
                  <div className="bg-[#F5F5F5] border border-neutral-200 rounded-lg p-4 grid grid-cols-1 sm:grid-cols-5 gap-3 items-end">
                    <input
                      placeholder="Trigger Code (e.g. POD_SIGNED)"
                      value={newTrigger.trigger_code}
                      onChange={(e) => setNewTrigger({ ...newTrigger, trigger_code: e.target.value })}
                      className="px-3 py-2 text-xs bg-white border border-neutral-300 rounded font-mono"
                    />
                    <input
                      placeholder="Rule Title *"
                      value={newTrigger.title}
                      onChange={(e) => setNewTrigger({ ...newTrigger, title: e.target.value })}
                      className="px-3 py-2 text-xs bg-white border border-neutral-300 rounded"
                    />
                    <select
                      value={newTrigger.category}
                      onChange={(e) => setNewTrigger({ ...newTrigger, category: e.target.value })}
                      className="px-3 py-2 text-xs bg-white border border-neutral-300 rounded"
                    >
                      <option value="ORDER">ORDER</option>
                      <option value="FLEET">FLEET</option>
                      <option value="FINANCE">FINANCE</option>
                    </select>
                    <select
                      value={newTrigger.audience}
                      onChange={(e) => setNewTrigger({ ...newTrigger, audience: e.target.value })}
                      className="px-3 py-2 text-xs bg-white border border-neutral-300 rounded"
                    >
                      <option value="CUSTOMER">CUSTOMER</option>
                      <option value="MERCHANT">MERCHANT</option>
                      <option value="DRIVER">DRIVER</option>
                      <option value="OPS_ADMIN">OPS_ADMIN</option>
                      <option value="FINANCE">FINANCE</option>
                    </select>
                    <button
                      type="button"
                      onClick={() =>
                        runAction(
                          async () => {
                            await apiFetch('/api/notifications/triggers', {
                              method: 'POST',
                              body: JSON.stringify(newTrigger),
                            });
                            setNewTrigger({ trigger_code: '', title: '', category: 'ORDER', audience: 'CUSTOMER', template_text: '' });
                            setShowAddTrigger(false);
                          },
                          'Lifecycle notification trigger created.'
                        )
                      }
                      className="px-4 py-2 text-xs font-semibold bg-[#101010] text-white rounded hover:bg-[#D58002]"
                    >
                      Save Rule
                    </button>
                  </div>
                )}

                <div className="overflow-x-auto border border-neutral-200 rounded-lg">
                  <table className="w-full text-left border-collapse text-xs">
                    <thead>
                      <tr className="bg-[#F5F5F5] border-b border-neutral-200 text-neutral-600 uppercase">
                        <th className="py-3 px-4">Lifecycle Trigger</th>
                        <th className="py-3 px-4">Master Rule</th>
                        <th className="py-3 px-4 text-center">In-App</th>
                        <th className="py-3 px-4 text-center">SMS</th>
                        <th className="py-3 px-4 text-center">WhatsApp</th>
                        <th className="py-3 px-4 text-center">Email</th>
                        <th className="py-3 px-4">Audience</th>
                        <th className="py-3 px-4 text-right">Del</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-neutral-200">
                      {notifEngine.triggers
                        .filter((t) => triggerFilter === 'ALL' || t.category === triggerFilter)
                        .filter(
                          (t) =>
                            !triggerSearch.trim() ||
                            t.title.toLowerCase().includes(triggerSearch.toLowerCase()) ||
                            t.trigger_code.toLowerCase().includes(triggerSearch.toLowerCase())
                        )
                        .map((t, idx) => (
                          <tr key={t.id} className="hover:bg-neutral-50">
                            <td className="py-3 px-4">
                              <p className="font-semibold text-[#101010]">
                                {idx + 1}. {t.title}
                              </p>
                              <p className="font-mono text-[10px] text-neutral-500">
                                {t.trigger_code} · {t.category}
                              </p>
                            </td>
                            <td className="py-3 px-4">
                              <button
                                type="button"
                                onClick={() =>
                                  runAction(
                                    () =>
                                      apiFetch(`/api/notifications/triggers/${t.id}`, {
                                        method: 'PATCH',
                                        body: JSON.stringify({ is_active: t.is_active !== 1 }),
                                      }),
                                    `${t.trigger_code} rule ${t.is_active === 1 ? 'paused' : 'activated'}.`
                                  )
                                }
                                className={`px-2.5 py-1 font-mono text-[10px] font-bold rounded ${
                                  t.is_active === 1 ? 'bg-[#101010] text-white' : 'bg-neutral-200 text-neutral-600'
                                }`}
                              >
                                {t.is_active === 1 ? 'ACTIVE' : 'PAUSED'}
                              </button>
                            </td>
                            {(['in_app', 'sms', 'whatsapp', 'email'] as const).map((field) => (
                              <td key={field} className="py-3 px-4 text-center">
                                <button
                                  type="button"
                                  onClick={() =>
                                    runAction(
                                      () =>
                                        apiFetch(`/api/notifications/triggers/${t.id}`, {
                                          method: 'PATCH',
                                          body: JSON.stringify({ [field]: t[field] !== 1 }),
                                        }),
                                      `Updated ${t.trigger_code} ${field.toUpperCase()} channel.`
                                    )
                                  }
                                  className={`px-2.5 py-1 font-mono text-[10px] font-bold rounded ${
                                    t[field] === 1
                                      ? 'bg-[#D58002] text-white'
                                      : 'bg-white border border-neutral-300 text-neutral-500'
                                  }`}
                                >
                                  {t[field] === 1 ? 'ON' : 'OFF'}
                                </button>
                              </td>
                            ))}
                            <td className="py-3 px-4">
                              <select
                                value={t.audience}
                                onChange={(e) =>
                                  runAction(
                                    () =>
                                      apiFetch(`/api/notifications/triggers/${t.id}`, {
                                        method: 'PATCH',
                                        body: JSON.stringify({ audience: e.target.value }),
                                      }),
                                    `Audience updated for ${t.trigger_code}.`
                                  )
                                }
                                className="px-2 py-1 text-[11px] font-mono border border-neutral-300 rounded bg-white"
                              >
                                <option value="CUSTOMER">CUSTOMER</option>
                                <option value="MERCHANT">MERCHANT</option>
                                <option value="DRIVER">DRIVER</option>
                                <option value="OPS_ADMIN">OPS_ADMIN</option>
                                <option value="FINANCE">FINANCE</option>
                              </select>
                            </td>
                            <td className="py-3 px-4 text-right">
                              <button
                                type="button"
                                onClick={() =>
                                  runAction(
                                    () => apiFetch(`/api/notifications/triggers/${t.id}`, { method: 'DELETE' }),
                                    `Removed trigger ${t.trigger_code}.`
                                  )
                                }
                                title="Delete trigger"
                                className="p-1 text-neutral-400 hover:text-[#C9232C]"
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                            </td>
                          </tr>
                        ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {/* TAB 9: COURIER BOOKINGS & DISPATCH */}
          {tab === 'courier' && (
            <div className="bg-white border border-neutral-200 rounded-xl overflow-hidden">
              <div className="p-4 border-b border-neutral-200 flex flex-wrap items-center justify-between gap-3">
                <div>
                  <span className="font-display font-bold text-sm">On-Demand &amp; Standalone Courier Bookings</span>
                  <p className="text-xs text-neutral-500">Assign rider &amp; fleet vehicle to automatically dispatch trips.</p>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <select
                    value={selectedDriverId}
                    onChange={(e) => setSelectedDriverId(e.target.value)}
                    className="px-2.5 py-1.5 text-xs border border-neutral-300 rounded-lg bg-white"
                  >
                    <option value="">Select Rider / Driver...</option>
                    {drivers.map((d) => (
                      <option key={d.id} value={d.id}>{d.full_name}</option>
                    ))}
                  </select>
                  <select
                    value={selectedVehicleId}
                    onChange={(e) => setSelectedVehicleId(e.target.value)}
                    className="px-2.5 py-1.5 text-xs border border-neutral-300 rounded-lg bg-white font-mono"
                  >
                    <option value="">Optional: Attach Fleet Vehicle...</option>
                    {(fleetData.vehicles || [])
                      .filter((v: any) => v.status === 'AVAILABLE')
                      .map((v: any) => (
                        <option key={v.id} value={v.id}>
                          {v.plate_number} ({v.vehicle_class_code})
                        </option>
                      ))}
                  </select>
                </div>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse text-xs">
                  <thead>
                    <tr className="bg-[#F5F5F5] border-b border-neutral-200 text-neutral-600 uppercase">
                      <th className="py-3 px-4">Booking / Tracking</th>
                      <th className="py-3 px-4">Route (Pickup → Dropoff)</th>
                      <th className="py-3 px-4">Vehicle &amp; Window</th>
                      <th className="py-3 px-4 text-right">Fee (KES)</th>
                      <th className="py-3 px-4">Status / Allocation</th>
                      <th className="py-3 px-4">Dispatch</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-neutral-200">
                    {courierBookings.length === 0 ? (
                      <tr>
                        <td colSpan={6} className="py-8 text-center text-neutral-500">
                          No on-demand courier bookings recorded yet. Public requests via /book-courier appear here immediately.
                        </td>
                      </tr>
                    ) : (
                      courierBookings.map((b) => (
                        <tr key={b.id}>
                          <td className="py-3 px-4 font-mono">
                            <p className="font-semibold">{b.booking_ref}</p>
                            <p className="text-neutral-500">{b.tracking_number}</p>
                          </td>
                          <td className="py-3 px-4">
                            <p className="font-semibold">{b.sender_name} → {b.recipient_name}</p>
                            <p className="text-neutral-500">{b.pickup_location} → {b.destination}</p>
                          </td>
                          <td className="py-3 px-4 font-mono">
                            <p className="font-semibold text-[#A85F00]">{b.vehicle_class || 'MOTORBIKE'} · {b.distance_km || 5} km</p>
                            <p className="text-neutral-500">
                              {b.pickup_mode === 'SCHEDULED' ? `Sched: ${b.scheduled_at}` : 'Pickup Now'} · {b.delivery_zone}
                            </p>
                          </td>
                          <td className="py-3 px-4 text-right font-mono font-bold tabular-nums">
                            {Number(b.quoted_fee_kes).toLocaleString()}
                          </td>
                          <td className="py-3 px-4 font-mono">
                            <p>{b.status}</p>
                            <p className="text-[10px] text-neutral-500">
                              {b.driver_name || 'No rider'} {b.plate_number ? `· ${b.plate_number}` : ''} {b.trip_ref ? `· ${b.trip_ref}` : ''}
                            </p>
                          </td>
                          <td className="py-3 px-4">
                            <button
                              type="button"
                              onClick={() =>
                                runAction(
                                  () =>
                                    apiFetch(`/api/courier/bookings/${b.id}/assign`, {
                                      method: 'PATCH',
                                      body: JSON.stringify({
                                        driver_id: selectedDriverId ? Number(selectedDriverId) : undefined,
                                        vehicle_id: selectedVehicleId ? Number(selectedVehicleId) : undefined,
                                        status: 'OUT_FOR_DELIVERY',
                                      }),
                                    }),
                                  `Dispatched ${b.booking_ref}.`
                                )
                              }
                              className="px-2.5 py-1.5 bg-[#101010] text-white rounded hover:bg-[#D58002] whitespace-nowrap"
                            >
                              Assign &amp; Dispatch
                            </button>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* TAB 10: FLEET MANAGEMENT, VEHICLE CLASSES & TRIP DISPATCH */}
          {tab === 'fleet' && (
            <div className="space-y-6">
              {/* Header + Export Fleet CSV */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <p className="text-[11px] font-mono font-semibold uppercase tracking-wider text-[#C9232C]">
                    NFC FLEET GOVERNANCE
                  </p>
                  <h2 className="font-display font-bold text-2xl text-[#101010]">
                    Fleet Management, Vehicle Classes &amp; Trip Dispatch
                  </h2>
                  <p className="text-xs text-neutral-500 mt-0.5">
                    5 configurable vehicle categories, driver-vehicle allocations, payload capacity enforcement, maintenance release gates, and double-entry costing.
                  </p>
                </div>

                <div className="flex items-center gap-2.5 shrink-0">
                  <button
                    type="button"
                    onClick={() => {
                      const rows = [
                        ['Plate', 'Class', 'MakeModel', 'Branch', 'Status', 'Driver', 'OdometerKm', 'InsuranceExpiry', 'InspectionExpiry'],
                        ...(fleetData.vehicles || []).map((v: any) => [
                          v.plate_number,
                          v.vehicle_class_code,
                          v.make_model,
                          v.branch,
                          v.status,
                          v.driver_name || 'Unassigned',
                          v.odometer_km,
                          v.insurance_expiry || '',
                          v.inspection_expiry || '',
                        ]),
                      ];
                      const csv = rows.map((r) => r.map((c: any) => `"${String(c).replace(/"/g, '""')}"`).join(',')).join('\n');
                      const blob = new Blob([csv], { type: 'text/csv' });
                      const url = URL.createObjectURL(blob);
                      const a = document.createElement('a');
                      a.href = url;
                      a.download = `nfc-fleet-export-${new Date().toISOString().slice(0, 10)}.csv`;
                      a.click();
                      URL.revokeObjectURL(url);
                    }}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold bg-white border border-neutral-300 rounded-lg hover:border-[#101010]"
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span>Export Fleet CSV</span>
                  </button>
                </div>
              </div>

              {/* 5 Fleet Sub-Tabs */}
              <div className="flex flex-wrap items-center gap-2 border-b border-neutral-200 pb-3">
                {[
                  { id: 'overview', label: 'Fleet BI & Overview' },
                  { id: 'vehicles', label: `Vehicles & Classes (${(fleetData.vehicles || []).length})` },
                  { id: 'allocations', label: `Allocations (${(fleetData.vehicles || []).filter((v: any) => v.assigned_driver_id).length})` },
                  { id: 'trips', label: `Fleet Dispatch & Trips (${(fleetData.trips || []).length})` },
                  { id: 'maintenance', label: `Maintenance & Expiries (${(fleetData.maintenanceLogs || []).length})` },
                ].map((st) => (
                  <button
                    key={st.id}
                    type="button"
                    onClick={() => setFleetSubTab(st.id as any)}
                    className={`px-4 py-2 text-xs font-semibold rounded-full transition-colors ${
                      fleetSubTab === st.id
                        ? 'bg-[#C9232C] text-white'
                        : 'bg-white border border-neutral-200 text-neutral-700 hover:border-neutral-400'
                    }`}
                  >
                    {st.label}
                  </button>
                ))}
              </div>

              {/* 4 KPI Cards */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                <div className="bg-white border border-neutral-200 rounded-xl p-5">
                  <p className="text-xs text-neutral-500">Total Registered Fleet</p>
                  <p className="font-mono text-2xl font-bold mt-1 tabular-nums">{fleetData.kpis?.total_fleet ?? 0}</p>
                  <p className="text-[11px] text-neutral-500 mt-1">
                    Available: {fleetData.kpis?.available_vehicles ?? 0} · On Trip: {fleetData.kpis?.on_trip_vehicles ?? 0}
                  </p>
                </div>
                <div className="bg-white border border-neutral-200 rounded-xl p-5">
                  <p className="text-xs text-neutral-500">Active Dispatch Drivers</p>
                  <p className="font-mono text-2xl font-bold mt-1 text-[#C9232C] tabular-nums">
                    {fleetData.kpis?.active_drivers ?? 0}
                  </p>
                  <p className="text-[11px] text-neutral-500 mt-1">Licensed NFC Riders &amp; Truck Drivers</p>
                </div>
                <div className="bg-white border border-neutral-200 rounded-xl p-5">
                  <p className="text-xs text-neutral-500">Active / Completed Trips</p>
                  <p className="font-mono text-2xl font-bold mt-1 tabular-nums">
                    {fleetData.kpis?.active_trips ?? 0} / {fleetData.kpis?.completed_trips ?? 0}
                  </p>
                  <p className="text-[11px] text-neutral-500 mt-1">
                    Total Distance: {fleetData.kpis?.total_distance_km ?? 0} km
                  </p>
                </div>
                <div className="bg-white border border-neutral-200 rounded-xl p-5">
                  <p className="text-xs text-neutral-500">Total Fleet Spend (Ledger)</p>
                  <p className="font-mono text-2xl font-bold mt-1 tabular-nums">
                    KES {Number(fleetData.kpis?.total_fleet_spend_kes ?? 0).toLocaleString()}
                  </p>
                  <p className="text-[11px] text-neutral-500 mt-1">
                    Fuel: {Number(fleetData.kpis?.fuel_spend_kes ?? 0).toLocaleString()} · Maint:{' '}
                    {Number(fleetData.kpis?.maint_spend_kes ?? 0).toLocaleString()}
                  </p>
                </div>
              </div>

              {/* SUB-TAB 1: FLEET BI & OVERVIEW */}
              {fleetSubTab === 'overview' && (
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                  <div className="lg:col-span-7 bg-white border border-neutral-200 rounded-xl p-5 space-y-4">
                    <div className="flex items-center justify-between">
                      <h3 className="font-display font-bold text-base text-[#101010]">
                        Fleet Distribution by Configurable Vehicle Class
                      </h3>
                      <span className="text-xs font-mono text-neutral-500">5 Core Classes Active</span>
                    </div>
                    <div className="overflow-x-auto">
                      <table className="w-full text-left border-collapse text-xs">
                        <thead>
                          <tr className="border-b border-neutral-200 text-neutral-500 uppercase">
                            <th className="py-2.5 pr-3">Class Code</th>
                            <th className="py-2.5 pr-3">Category Name</th>
                            <th className="py-2.5 pr-3 text-right">Base Tariff</th>
                            <th className="py-2.5 pr-3 text-right">Total</th>
                            <th className="py-2.5 pr-3 text-right">Ready</th>
                            <th className="py-2.5 text-right">On Trip</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-neutral-100">
                          {(fleetData.vehicleClasses || []).map((vc: any) => (
                            <tr key={vc.class_code}>
                              <td className="py-3 pr-3 font-mono font-semibold text-[#C9232C]">{vc.class_code}</td>
                              <td className="py-3 pr-3 font-medium text-[#101010]">{vc.category_name}</td>
                              <td className="py-3 pr-3 text-right font-mono tabular-nums text-neutral-600">
                                KSh {Number(vc.base_rate_kes).toLocaleString()} ({vc.base_distance_km}km) + {vc.extra_per_km_kes}/km
                              </td>
                              <td className="py-3 pr-3 text-right font-mono font-bold tabular-nums">{vc.total}</td>
                              <td className="py-3 pr-3 text-right font-mono text-[#16A34A] tabular-nums">{vc.ready}</td>
                              <td className="py-3 text-right font-mono text-[#D58002] tabular-nums">{vc.on_trip}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>

                  <div className="lg:col-span-5 space-y-4">
                    <div className="bg-white border border-neutral-200 rounded-xl p-5 space-y-3">
                      <div className="flex items-start justify-between gap-2">
                        <div className="flex items-center gap-2">
                          <MapPin className="w-4 h-4 text-[#C9232C]" />
                          <h3 className="font-display font-bold text-sm text-[#101010]">GPS Telematics Readiness</h3>
                        </div>
                        <span className="text-[10px] font-mono font-semibold text-[#C9232C] bg-red-50 px-2 py-0.5 rounded">
                          NOT_CONFIGURED
                        </span>
                      </div>
                      <p className="text-xs text-neutral-600 leading-relaxed">
                        Nairobi Fulfilment Center never simulates or fabricates GPS telemetry coordinates. Configure a
                        certified Kenya telematics provider webhook to ingest live vehicle pings.
                      </p>
                      <div className="bg-[#F5F5F5] border border-neutral-200 rounded-lg p-3.5 space-y-1">
                        <p className="text-xs font-semibold text-[#101010]">Compliance &amp; Risk Watch</p>
                        <p className="text-xs font-mono text-neutral-600">
                          Expired Docs: <span className="font-bold text-[#C9232C]">{fleetData.kpis?.expired_docs ?? 0}</span> · Expiring Soon (30d):{' '}
                          <span className="font-bold text-[#D58002]">{fleetData.kpis?.expiring_soon_docs ?? 0}</span>
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* SUB-TAB 2: VEHICLES & CLASS TARIFF CONFIG */}
              {fleetSubTab === 'vehicles' && (
                <div className="space-y-6">
                  <div className="bg-white border border-neutral-200 rounded-xl p-5 space-y-4">
                    <h3 className="font-display font-bold text-sm text-[#101010]">Register Fleet Vehicle</h3>
                    <div className="grid grid-cols-1 sm:grid-cols-3 lg:grid-cols-6 gap-3 text-xs">
                      <input
                        placeholder="Plate (e.g. KDM 412B) *"
                        value={newVehicle.plate_number}
                        onChange={(e) => setNewVehicle({ ...newVehicle, plate_number: e.target.value })}
                        className="px-3 py-2 border border-neutral-300 rounded font-mono uppercase"
                      />
                      <select
                        value={newVehicle.vehicle_class_code}
                        onChange={(e) => setNewVehicle({ ...newVehicle, vehicle_class_code: e.target.value })}
                        className="px-3 py-2 border border-neutral-300 rounded bg-white"
                      >
                        <option value="MOTORBIKE">MOTORBIKE</option>
                        <option value="VAN">VAN</option>
                        <option value="TRUCK_3T">TRUCK_3T</option>
                        <option value="TRUCK_5T">TRUCK_5T</option>
                        <option value="TRUCK_10T">TRUCK_10T</option>
                      </select>
                      <input
                        placeholder="Make / Model (e.g. Boxer 150) *"
                        value={newVehicle.make_model}
                        onChange={(e) => setNewVehicle({ ...newVehicle, make_model: e.target.value })}
                        className="px-3 py-2 border border-neutral-300 rounded"
                      />
                      <input
                        placeholder="Insurance Expiry (YYYY-MM-DD)"
                        type="date"
                        value={newVehicle.insurance_expiry}
                        onChange={(e) => setNewVehicle({ ...newVehicle, insurance_expiry: e.target.value })}
                        className="px-3 py-2 border border-neutral-300 rounded font-mono"
                      />
                      <select
                        value={newVehicle.assigned_driver_id}
                        onChange={(e) => setNewVehicle({ ...newVehicle, assigned_driver_id: e.target.value })}
                        className="px-3 py-2 border border-neutral-300 rounded bg-white"
                      >
                        <option value="">Assign Driver (Optional)</option>
                        {drivers.map((d) => (
                          <option key={d.id} value={d.id}>{d.full_name}</option>
                        ))}
                      </select>
                      <button
                        type="button"
                        onClick={() =>
                          runAction(
                            async () => {
                              await apiFetch('/api/fleet/vehicles', {
                                method: 'POST',
                                body: JSON.stringify({
                                  ...newVehicle,
                                  odometer_km: Number(newVehicle.odometer_km || 0),
                                  assigned_driver_id: newVehicle.assigned_driver_id ? Number(newVehicle.assigned_driver_id) : null,
                                }),
                              });
                              setNewVehicle({
                                plate_number: '',
                                vehicle_class_code: 'MOTORBIKE',
                                make_model: '',
                                branch: 'Nairobi HQ',
                                odometer_km: '0',
                                insurance_expiry: '',
                                inspection_expiry: '',
                                assigned_driver_id: '',
                              });
                            },
                            'Fleet vehicle registered.'
                          )
                        }
                        className="px-4 py-2 font-semibold bg-[#101010] text-white rounded hover:bg-[#D58002]"
                      >
                        Register Vehicle
                      </button>
                    </div>
                  </div>

                  {/* Filters & Vehicles List */}
                  <div className="bg-white border border-neutral-200 rounded-xl overflow-hidden">
                    <div className="p-4 border-b border-neutral-200 flex flex-wrap items-center justify-between gap-3">
                      <span className="font-display font-bold text-sm">Registered Vehicles</span>
                      <div className="flex flex-wrap gap-2 text-xs">
                        <select
                          value={fleetCategoryFilter}
                          onChange={(e) => setFleetCategoryFilter(e.target.value)}
                          className="px-2.5 py-1.5 border border-neutral-300 rounded bg-white"
                        >
                          <option value="ALL">All Vehicle Categories (5 Classes)</option>
                          <option value="MOTORBIKE">MOTORBIKE</option>
                          <option value="VAN">VAN</option>
                          <option value="TRUCK_3T">TRUCK_3T</option>
                          <option value="TRUCK_5T">TRUCK_5T</option>
                          <option value="TRUCK_10T">TRUCK_10T</option>
                        </select>
                        <select
                          value={fleetStatusFilter}
                          onChange={(e) => setFleetStatusFilter(e.target.value)}
                          className="px-2.5 py-1.5 border border-neutral-300 rounded bg-white"
                        >
                          <option value="ALL">All Vehicle Statuses</option>
                          <option value="AVAILABLE">AVAILABLE</option>
                          <option value="ON_TRIP">ON_TRIP</option>
                          <option value="MAINTENANCE">MAINTENANCE</option>
                        </select>
                      </div>
                    </div>
                    <div className="overflow-x-auto">
                      <table className="w-full text-left border-collapse text-xs">
                        <thead>
                          <tr className="bg-[#F5F5F5] border-b border-neutral-200 text-neutral-600 uppercase">
                            <th className="py-3 px-4">Plate &amp; Model</th>
                            <th className="py-3 px-4">Class</th>
                            <th className="py-3 px-4">Branch</th>
                            <th className="py-3 px-4">Assigned Driver</th>
                            <th className="py-3 px-4 text-right">Odometer</th>
                            <th className="py-3 px-4">Status</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-neutral-200">
                          {(fleetData.vehicles || [])
                            .filter((v: any) => fleetCategoryFilter === 'ALL' || v.vehicle_class_code === fleetCategoryFilter)
                            .filter((v: any) => fleetStatusFilter === 'ALL' || v.status === fleetStatusFilter)
                            .map((v: any) => (
                              <tr key={v.id}>
                                <td className="py-3 px-4">
                                  <p className="font-mono font-bold text-[#101010]">{v.plate_number}</p>
                                  <p className="text-neutral-500">{v.make_model}</p>
                                </td>
                                <td className="py-3 px-4 font-mono text-[#A85F00]">{v.vehicle_class_code}</td>
                                <td className="py-3 px-4">{v.branch}</td>
                                <td className="py-3 px-4">{v.driver_name || 'Unassigned'}</td>
                                <td className="py-3 px-4 text-right font-mono tabular-nums">{v.odometer_km} km</td>
                                <td className="py-3 px-4 font-mono font-semibold">{v.status}</td>
                              </tr>
                            ))}
                        </tbody>
                      </table>
                    </div>
                  </div>

                  {/* Configurable Vehicle Class Tariffs */}
                  <div className="bg-white border border-neutral-200 rounded-xl overflow-hidden">
                    <div className="p-4 border-b border-neutral-200 font-display font-bold text-sm">
                      Configurable Courier Vehicle Class Tariffs (Live Public Quote Rates)
                    </div>
                    <div className="overflow-x-auto">
                      <table className="w-full text-left border-collapse text-xs">
                        <thead>
                          <tr className="bg-[#F5F5F5] border-b border-neutral-200 text-neutral-600 uppercase">
                            <th className="py-3 px-4">Class Code</th>
                            <th className="py-3 px-4">Category</th>
                            <th className="py-3 px-4">Base Rate (KES)</th>
                            <th className="py-3 px-4">Base Distance (km)</th>
                            <th className="py-3 px-4">Extra / km (KES)</th>
                            <th className="py-3 px-4">Save Tariff</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-neutral-200">
                          {(fleetData.vehicleClasses || []).map((vc: any) => (
                            <tr key={vc.id}>
                              <td className="py-3 px-4 font-mono font-bold text-[#C9232C]">{vc.class_code}</td>
                              <td className="py-3 px-4 font-semibold">{vc.category_name}</td>
                              <td className="py-3 px-4">
                                <input
                                  type="number"
                                  value={classEdits[vc.id]?.base_rate_kes ?? vc.base_rate_kes}
                                  onChange={(e) =>
                                    setClassEdits({
                                      ...classEdits,
                                      [vc.id]: { ...classEdits[vc.id], base_rate_kes: e.target.value },
                                    })
                                  }
                                  className="w-24 px-2 py-1 border border-neutral-300 rounded font-mono tabular-nums"
                                />
                              </td>
                              <td className="py-3 px-4">
                                <input
                                  type="number"
                                  value={classEdits[vc.id]?.base_distance_km ?? vc.base_distance_km}
                                  onChange={(e) =>
                                    setClassEdits({
                                      ...classEdits,
                                      [vc.id]: { ...classEdits[vc.id], base_distance_km: e.target.value },
                                    })
                                  }
                                  className="w-20 px-2 py-1 border border-neutral-300 rounded font-mono tabular-nums"
                                />
                              </td>
                              <td className="py-3 px-4">
                                <input
                                  type="number"
                                  value={classEdits[vc.id]?.extra_per_km_kes ?? vc.extra_per_km_kes}
                                  onChange={(e) =>
                                    setClassEdits({
                                      ...classEdits,
                                      [vc.id]: { ...classEdits[vc.id], extra_per_km_kes: e.target.value },
                                    })
                                  }
                                  className="w-20 px-2 py-1 border border-neutral-300 rounded font-mono tabular-nums"
                                />
                              </td>
                              <td className="py-3 px-4">
                                <button
                                  type="button"
                                  onClick={() =>
                                    runAction(
                                      () =>
                                        apiFetch(`/api/fleet/classes/${vc.id}`, {
                                          method: 'PATCH',
                                          body: JSON.stringify({
                                            base_rate_kes: Number(classEdits[vc.id]?.base_rate_kes),
                                            base_distance_km: Number(classEdits[vc.id]?.base_distance_km),
                                            extra_per_km_kes: Number(classEdits[vc.id]?.extra_per_km_kes),
                                          }),
                                        }),
                                      `Updated ${vc.class_code} tariff.`
                                    )
                                  }
                                  className="px-3 py-1 bg-[#101010] text-white rounded hover:bg-[#D58002]"
                                >
                                  Save Rate
                                </button>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                </div>
              )}

              {/* SUB-TAB 3: DRIVER-VEHICLE ALLOCATIONS */}
              {fleetSubTab === 'allocations' && (
                <div className="bg-white border border-neutral-200 rounded-xl overflow-hidden">
                  <div className="p-4 border-b border-neutral-200 font-display font-bold text-sm">
                    Driver-to-Vehicle Allocations
                  </div>
                  <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse text-xs">
                      <thead>
                        <tr className="bg-[#F5F5F5] border-b border-neutral-200 text-neutral-600 uppercase">
                          <th className="py-3 px-4">Vehicle</th>
                          <th className="py-3 px-4">Class</th>
                          <th className="py-3 px-4">Assigned Driver</th>
                          <th className="py-3 px-4">Status</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-neutral-200">
                        {(fleetData.vehicles || []).map((v: any) => (
                          <tr key={v.id}>
                            <td className="py-3 px-4 font-mono font-semibold">{v.plate_number} ({v.make_model})</td>
                            <td className="py-3 px-4 font-mono">{v.vehicle_class_code}</td>
                            <td className="py-3 px-4">
                              <select
                                value={v.assigned_driver_id || ''}
                                onChange={(e) =>
                                  runAction(
                                    () =>
                                      apiFetch(`/api/fleet/vehicles/${v.id}`, {
                                        method: 'PATCH',
                                        body: JSON.stringify({ assigned_driver_id: e.target.value ? Number(e.target.value) : null }),
                                      }),
                                    `Updated driver allocation for ${v.plate_number}.`
                                  )
                                }
                                className="px-2.5 py-1 border border-neutral-300 rounded bg-white"
                              >
                                <option value="">Unassigned</option>
                                {drivers.map((d) => (
                                  <option key={d.id} value={d.id}>{d.full_name}</option>
                                ))}
                              </select>
                            </td>
                            <td className="py-3 px-4 font-mono">{v.status}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}

              {/* SUB-TAB 4: FLEET DISPATCH & TRIPS */}
              {fleetSubTab === 'trips' && (
                <div className="space-y-6">
                  <div className="bg-white border border-neutral-200 rounded-xl p-5 space-y-4">
                    <h3 className="font-display font-bold text-sm text-[#101010]">Dispatch Fleet Trip &amp; Record Fuel Spend</h3>
                    <div className="grid grid-cols-1 sm:grid-cols-3 lg:grid-cols-6 gap-3 text-xs">
                      <select
                        value={newTrip.vehicle_id}
                        onChange={(e) => setNewTrip({ ...newTrip, vehicle_id: e.target.value })}
                        className="px-3 py-2 border border-neutral-300 rounded bg-white font-mono"
                      >
                        <option value="">Select Vehicle *</option>
                        {(fleetData.vehicles || []).map((v: any) => (
                          <option key={v.id} value={v.id}>
                            {v.plate_number} ({v.vehicle_class_code})
                          </option>
                        ))}
                      </select>
                      <select
                        value={newTrip.driver_id}
                        onChange={(e) => setNewTrip({ ...newTrip, driver_id: e.target.value })}
                        className="px-3 py-2 border border-neutral-300 rounded bg-white"
                      >
                        <option value="">Select Driver...</option>
                        {drivers.map((d) => (
                          <option key={d.id} value={d.id}>{d.full_name}</option>
                        ))}
                      </select>
                      <input
                        placeholder="Origin *"
                        value={newTrip.origin_label}
                        onChange={(e) => setNewTrip({ ...newTrip, origin_label: e.target.value })}
                        className="px-3 py-2 border border-neutral-300 rounded"
                      />
                      <input
                        placeholder="Destination *"
                        value={newTrip.destination_label}
                        onChange={(e) => setNewTrip({ ...newTrip, destination_label: e.target.value })}
                        className="px-3 py-2 border border-neutral-300 rounded"
                      />
                      <input
                        type="number"
                        placeholder="Fuel Spend (KES)"
                        value={newTrip.fuel_spend_kes}
                        onChange={(e) => setNewTrip({ ...newTrip, fuel_spend_kes: e.target.value })}
                        className="px-3 py-2 border border-neutral-300 rounded font-mono"
                      />
                      <button
                        type="button"
                        onClick={() =>
                          runAction(
                            () =>
                              apiFetch('/api/fleet/trips', {
                                method: 'POST',
                                body: JSON.stringify({
                                  ...newTrip,
                                  vehicle_id: Number(newTrip.vehicle_id),
                                  driver_id: newTrip.driver_id ? Number(newTrip.driver_id) : undefined,
                                  distance_km: Number(newTrip.distance_km || 5),
                                  fuel_spend_kes: Number(newTrip.fuel_spend_kes || 0),
                                }),
                              }),
                            'Fleet trip dispatched.'
                          )
                        }
                        className="px-4 py-2 font-semibold bg-[#101010] text-white rounded hover:bg-[#D58002]"
                      >
                        Dispatch Trip
                      </button>
                    </div>
                  </div>

                  <div className="bg-white border border-neutral-200 rounded-xl overflow-hidden">
                    <div className="overflow-x-auto">
                      <table className="w-full text-left border-collapse text-xs">
                        <thead>
                          <tr className="bg-[#F5F5F5] border-b border-neutral-200 text-neutral-600 uppercase">
                            <th className="py-3 px-4">Trip Ref</th>
                            <th className="py-3 px-4">Vehicle &amp; Driver</th>
                            <th className="py-3 px-4">Route</th>
                            <th className="py-3 px-4 text-right">Distance / Fuel</th>
                            <th className="py-3 px-4">Status</th>
                            <th className="py-3 px-4">Action</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-neutral-200">
                          {(fleetData.trips || []).map((t: any) => (
                            <tr key={t.id}>
                              <td className="py-3 px-4 font-mono font-semibold">{t.trip_ref}</td>
                              <td className="py-3 px-4">
                                <span className="font-mono font-semibold">{t.plate_number}</span> · {t.driver_name || 'Unassigned'}
                              </td>
                              <td className="py-3 px-4">{t.origin_label} → {t.destination_label}</td>
                              <td className="py-3 px-4 text-right font-mono tabular-nums">
                                {t.distance_km} km · KES {Number(t.fuel_spend_kes || 0).toLocaleString()}
                              </td>
                              <td className="py-3 px-4 font-mono">{t.status}</td>
                              <td className="py-3 px-4">
                                {t.status !== 'COMPLETED' && (
                                  <button
                                    type="button"
                                    onClick={() =>
                                      runAction(
                                        () => apiFetch(`/api/fleet/trips/${t.id}/complete`, { method: 'PATCH' }),
                                        `Trip ${t.trip_ref} completed.`
                                      )
                                    }
                                    className="px-2.5 py-1 bg-[#16A34A] text-white rounded"
                                  >
                                    Complete Trip
                                  </button>
                                )}
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                </div>
              )}

              {/* SUB-TAB 5: MAINTENANCE & EXPIRIES */}
              {fleetSubTab === 'maintenance' && (
                <div className="space-y-6">
                  <div className="bg-white border border-neutral-200 rounded-xl p-5 space-y-4">
                    <h3 className="font-display font-bold text-sm text-[#101010] flex items-center gap-2">
                      <Wrench className="w-4 h-4 text-[#C9232C]" />
                      <span>Log Vehicle Maintenance &amp; Hold Release Gate</span>
                    </h3>
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3 text-xs">
                      <select
                        value={newMaint.vehicle_id}
                        onChange={(e) => setNewMaint({ ...newMaint, vehicle_id: e.target.value })}
                        className="px-3 py-2 border border-neutral-300 rounded bg-white font-mono"
                      >
                        <option value="">Select Vehicle *</option>
                        {(fleetData.vehicles || []).map((v: any) => (
                          <option key={v.id} value={v.id}>{v.plate_number}</option>
                        ))}
                      </select>
                      <select
                        value={newMaint.maintenance_type}
                        onChange={(e) => setNewMaint({ ...newMaint, maintenance_type: e.target.value })}
                        className="px-3 py-2 border border-neutral-300 rounded bg-white"
                      >
                        <option value="ROUTINE_SERVICE">ROUTINE_SERVICE</option>
                        <option value="BRAKE_TYRES">BRAKE_TYRES</option>
                        <option value="NTSA_INSPECTION">NTSA_INSPECTION</option>
                        <option value="REPAIR">REPAIR</option>
                      </select>
                      <input
                        placeholder="Work Description *"
                        value={newMaint.description}
                        onChange={(e) => setNewMaint({ ...newMaint, description: e.target.value })}
                        className="px-3 py-2 border border-neutral-300 rounded"
                      />
                      <input
                        type="number"
                        placeholder="Cost (KES)"
                        value={newMaint.cost_kes}
                        onChange={(e) => setNewMaint({ ...newMaint, cost_kes: e.target.value })}
                        className="px-3 py-2 border border-neutral-300 rounded font-mono"
                      />
                      <button
                        type="button"
                        onClick={() =>
                          runAction(
                            () =>
                              apiFetch('/api/fleet/maintenance', {
                                method: 'POST',
                                body: JSON.stringify({
                                  ...newMaint,
                                  vehicle_id: Number(newMaint.vehicle_id),
                                  cost_kes: Number(newMaint.cost_kes || 0),
                                }),
                              }),
                            'Maintenance record logged.'
                          )
                        }
                        className="px-4 py-2 font-semibold bg-[#101010] text-white rounded hover:bg-[#D58002]"
                      >
                        Log Maintenance
                      </button>
                    </div>
                  </div>

                  <div className="bg-white border border-neutral-200 rounded-xl overflow-hidden">
                    <div className="overflow-x-auto">
                      <table className="w-full text-left border-collapse text-xs">
                        <thead>
                          <tr className="bg-[#F5F5F5] border-b border-neutral-200 text-neutral-600 uppercase">
                            <th className="py-3 px-4">Vehicle</th>
                            <th className="py-3 px-4">Type &amp; Notes</th>
                            <th className="py-3 px-4 text-right">Cost (KES)</th>
                            <th className="py-3 px-4">Status</th>
                            <th className="py-3 px-4">Release Gate</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-neutral-200">
                          {(fleetData.maintenanceLogs || []).map((m: any) => (
                            <tr key={m.id}>
                              <td className="py-3 px-4 font-mono font-semibold">{m.plate_number}</td>
                              <td className="py-3 px-4">{m.maintenance_type}: {m.description}</td>
                              <td className="py-3 px-4 text-right font-mono tabular-nums">{Number(m.cost_kes).toLocaleString()}</td>
                              <td className="py-3 px-4 font-mono">{m.status}</td>
                              <td className="py-3 px-4">
                                {m.status === 'OPEN' && (
                                  <button
                                    type="button"
                                    onClick={() =>
                                      runAction(
                                        () => apiFetch(`/api/fleet/maintenance/${m.id}/release`, { method: 'PATCH' }),
                                        `Released ${m.plate_number} back to AVAILABLE fleet.`
                                      )
                                    }
                                    className="px-2.5 py-1 bg-[#16A34A] text-white rounded"
                                  >
                                    Release Vehicle
                                  </button>
                                )}
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* TAB 9: COD VERIFICATION & DOUBLE-ENTRY LEDGER */}
          {tab === 'cod_finance' && (
            <div className="space-y-6">
              <div className="bg-white border border-neutral-200 rounded-lg overflow-hidden">
                <div className="p-4 border-b border-neutral-200 font-display font-bold text-sm">
                  COD Collections & Finance Verification Queue
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse text-xs">
                    <thead>
                      <tr className="bg-[#F5F5F5] border-b border-neutral-200 text-neutral-600 uppercase">
                        <th className="py-3 px-4">Order · Merchant</th>
                        <th className="py-3 px-4">Driver & Method</th>
                        <th className="py-3 px-4 text-right">Expected / Collected</th>
                        <th className="py-3 px-4">Handover</th>
                        <th className="py-3 px-4">Finance Verification</th>
                        <th className="py-3 px-4">Action</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-neutral-200">
                      {codCollections.map((c) => (
                        <tr key={c.id}>
                          <td className="py-3 px-4 font-mono">
                            {c.order_ref} · {c.merchant_code}
                          </td>
                          <td className="py-3 px-4">
                            {c.driver_name || 'Driver'} · {c.collection_method} ({c.payment_reference})
                          </td>
                          <td className="py-3 px-4 text-right font-mono tabular-nums">
                            {Number(c.expected_amount_kes).toLocaleString()} / {Number(c.collected_amount_kes).toLocaleString()}
                          </td>
                          <td className="py-3 px-4 font-mono">{c.driver_handover_status}</td>
                          <td className="py-3 px-4 font-mono">{c.finance_verification_status}</td>
                          <td className="py-3 px-4">
                            {c.finance_verification_status !== 'VERIFIED' && c.driver_handover_status === 'HANDED_OVER' && (
                              <button
                                type="button"
                                onClick={() =>
                                  runAction(
                                    () =>
                                      apiFetch(`/api/finance/cod/${c.id}/verify`, {
                                        method: 'POST',
                                        body: JSON.stringify({ verification_status: 'VERIFIED' }),
                                      }),
                                    `Verified COD collection and posted double-entry ledger entries for ${c.order_ref}.`
                                  )
                                }
                                className="px-2.5 py-1 bg-[#16A34A] text-white rounded whitespace-nowrap"
                              >
                                Verify & Post Ledger
                              </button>
                            )}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              <div className="bg-white border border-neutral-200 rounded-lg overflow-hidden">
                <div className="p-4 border-b border-neutral-200 flex justify-between items-center text-sm">
                  <span className="font-display font-bold">Immutable Double-Entry Financial Ledger</span>
                  <span className="font-mono text-xs text-neutral-600">
                    NFC Revenue: KES {Number(ledgerData.nfc_operating_revenue_kes || 0).toLocaleString()} · Merchant Payable: KES{' '}
                    {Number(ledgerData.total_merchant_payable_kes || 0).toLocaleString()}
                  </span>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse text-xs">
                    <thead>
                      <tr className="bg-[#F5F5F5] border-b border-neutral-200 text-neutral-600 uppercase">
                        <th className="py-2.5 px-4">Entry Ref</th>
                        <th className="py-2.5 px-4">Account</th>
                        <th className="py-2.5 px-4">Merchant</th>
                        <th className="py-2.5 px-4">Dir</th>
                        <th className="py-2.5 px-4 text-right">Amount (KES)</th>
                        <th className="py-2.5 px-4">Description</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-neutral-200">
                      {(ledgerData.entries || []).slice(0, 60).map((e: any) => (
                        <tr key={e.id}>
                          <td className="py-2.5 px-4 font-mono">{e.entry_ref}</td>
                          <td className="py-2.5 px-4 font-mono font-semibold">{e.account_code}</td>
                          <td className="py-2.5 px-4 font-mono">{e.merchant_code || 'NFC_OPERATING'}</td>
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

          {/* TAB 10: INTERNATIONAL SETTLEMENTS */}
          {tab === 'settlements' && (
            <div className="space-y-6">
              <div className="bg-white border border-neutral-200 rounded-lg p-5 space-y-4">
                <h2 className="font-display font-bold text-base">Generate Merchant Settlement Batch</h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
                  <select
                    value={settlementForm.merchant_id}
                    onChange={(e) => setSettlementForm({ ...settlementForm, merchant_id: e.target.value })}
                    className="px-3 py-2 text-xs border border-neutral-300 rounded bg-white"
                  >
                    <option value="">Select Merchant *</option>
                    {merchants.map((m) => (
                      <option key={m.id} value={m.id}>{m.merchant_code} — {m.business_name}</option>
                    ))}
                  </select>
                  <select
                    value={settlementForm.beneficiary_id}
                    onChange={(e) => setSettlementForm({ ...settlementForm, beneficiary_id: e.target.value })}
                    className="px-3 py-2 text-xs border border-neutral-300 rounded bg-white"
                  >
                    <option value="">Select Approved Beneficiary *</option>
                    {beneficiaries
                      .filter((b) => !settlementForm.merchant_id || String(b.merchant_id) === settlementForm.merchant_id)
                      .filter((b) => b.approval_status === 'APPROVED')
                      .map((b) => (
                        <option key={b.id} value={b.id}>
                          {b.beneficiary_name} ({b.channel} · {b.settlement_currency})
                        </option>
                      ))}
                  </select>
                  <input
                    placeholder="Recorded FX Rate (1 KES -> Target)"
                    value={settlementForm.exchange_rate}
                    onChange={(e) => setSettlementForm({ ...settlementForm, exchange_rate: e.target.value })}
                    className="px-3 py-2 text-xs border border-neutral-300 rounded font-mono tabular-nums"
                  />
                  <input
                    type="number"
                    placeholder="Transfer Fee (KES)"
                    value={settlementForm.transfer_fee_kes}
                    onChange={(e) => setSettlementForm({ ...settlementForm, transfer_fee_kes: e.target.value })}
                    className="px-3 py-2 text-xs border border-neutral-300 rounded font-mono tabular-nums"
                  />
                  <button
                    type="button"
                    onClick={() =>
                      runAction(
                        () =>
                          apiFetch('/api/finance/settlements/generate', {
                            method: 'POST',
                            body: JSON.stringify({
                              merchant_id: Number(settlementForm.merchant_id),
                              beneficiary_id: Number(settlementForm.beneficiary_id),
                              exchange_rate: Number(settlementForm.exchange_rate),
                              transfer_fee_kes: Number(settlementForm.transfer_fee_kes),
                            }),
                          }),
                        'Settlement statement batch generated.'
                      )
                    }
                    className="px-4 py-2 text-xs font-semibold bg-[#101010] text-white rounded hover:bg-[#D58002]"
                  >
                    Generate Batch
                  </button>
                </div>
              </div>

              <div className="bg-white border border-neutral-200 rounded-lg overflow-hidden">
                <div className="p-4 border-b border-neutral-200 font-display font-bold text-sm">
                  Settlement Batches & Evidence-Gated Remittance
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse text-xs">
                    <thead>
                      <tr className="bg-[#F5F5F5] border-b border-neutral-200 text-neutral-600 uppercase">
                        <th className="py-3 px-4">Settlement Ref</th>
                        <th className="py-3 px-4">Merchant · Channel</th>
                        <th className="py-3 px-4 text-right">Net KES</th>
                        <th className="py-3 px-4 text-right">Converted Payout</th>
                        <th className="py-3 px-4">Status</th>
                        <th className="py-3 px-4">Approval / Remittance Evidence</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-neutral-200">
                      {settlements.map((s) => (
                        <tr key={s.id}>
                          <td className="py-3 px-4 font-mono font-semibold">{s.settlement_ref}</td>
                          <td className="py-3 px-4">
                            <p className="font-semibold">{s.merchant_code} · {s.business_name}</p>
                            <p className="text-neutral-500">{s.channel} · FX {s.exchange_rate}</p>
                          </td>
                          <td className="py-3 px-4 text-right font-mono tabular-nums">{Number(s.net_payable_kes).toLocaleString()}</td>
                          <td className="py-3 px-4 text-right font-mono font-semibold tabular-nums">
                            {s.converted_amount} {s.target_currency}
                          </td>
                          <td className="py-3 px-4 font-mono">{s.status}</td>
                          <td className="py-3 px-4 space-y-2">
                            {s.status === 'PENDING_APPROVAL' && (
                              <button
                                type="button"
                                onClick={() =>
                                  runAction(
                                    () => apiFetch(`/api/finance/settlements/${s.id}/approve`, { method: 'POST' }),
                                    `Approved ${s.settlement_ref}.`
                                  )
                                }
                                className="px-2.5 py-1 bg-[#D58002] text-white rounded"
                              >
                                Finance Approve
                              </button>
                            )}
                            {s.status === 'APPROVED' && (
                              <div className="flex flex-wrap gap-1.5 items-center">
                                <input
                                  placeholder="Provider Transfer Ref *"
                                  value={remitInputs[s.id]?.ref || ''}
                                  onChange={(e) =>
                                    setRemitInputs({
                                      ...remitInputs,
                                      [s.id]: { ref: e.target.value, evidence: remitInputs[s.id]?.evidence || '' },
                                    })
                                  }
                                  className="px-2 py-1 border border-neutral-300 rounded font-mono w-36"
                                />
                                <input
                                  placeholder="Transfer Evidence Note *"
                                  value={remitInputs[s.id]?.evidence || ''}
                                  onChange={(e) =>
                                    setRemitInputs({
                                      ...remitInputs,
                                      [s.id]: { ref: remitInputs[s.id]?.ref || '', evidence: e.target.value },
                                    })
                                  }
                                  className="px-2 py-1 border border-neutral-300 rounded w-40"
                                />
                                <button
                                  type="button"
                                  onClick={() =>
                                    runAction(
                                      () =>
                                        apiFetch(`/api/finance/settlements/${s.id}/remit`, {
                                          method: 'POST',
                                          body: JSON.stringify({
                                            provider_transfer_ref: remitInputs[s.id]?.ref || '',
                                            transfer_evidence_note: remitInputs[s.id]?.evidence || '',
                                          }),
                                        }),
                                      `Remittance confirmed for ${s.settlement_ref}.`
                                    )
                                  }
                                  className="px-2.5 py-1 bg-[#16A34A] text-white rounded"
                                >
                                  Record Remittance
                                </button>
                              </div>
                            )}
                            {s.status === 'REMITTED' && (
                              <span className="font-mono text-[#16A34A]">
                                Ref: {s.provider_transfer_ref}
                              </span>
                            )}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {/* TAB 11: RETURNS & QUARANTINE */}
          {tab === 'returns' && (
            <div className="bg-white border border-neutral-200 rounded-lg overflow-hidden">
              <div className="p-4 border-b border-neutral-200 font-display font-bold text-sm">
                Returns Inspection & Quarantine Control (No Auto-Restock Without QC Approval)
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse text-xs">
                  <thead>
                    <tr className="bg-[#F5F5F5] border-b border-neutral-200 text-neutral-600 uppercase">
                      <th className="py-3 px-4">Return Ref</th>
                      <th className="py-3 px-4">Order · Merchant</th>
                      <th className="py-3 px-4">Reason</th>
                      <th className="py-3 px-4">Status / Grade</th>
                      <th className="py-3 px-4">Inspection Decision</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-neutral-200">
                    {returnsList.map((r) => (
                      <tr key={r.id}>
                        <td className="py-3 px-4 font-mono font-semibold">{r.return_ref}</td>
                        <td className="py-3 px-4 font-mono">{r.order_ref} · {r.merchant_code}</td>
                        <td className="py-3 px-4">{r.reason}</td>
                        <td className="py-3 px-4 font-mono">{r.status} {r.condition_grade ? `(${r.condition_grade})` : ''}</td>
                        <td className="py-3 px-4 flex flex-wrap gap-1.5">
                          {!['RESTOCKED', 'QUARANTINED', 'DAMAGED_WRITEOFF'].includes(r.status) && (
                            <>
                              <button
                                type="button"
                                onClick={() =>
                                  runAction(
                                    () =>
                                      apiFetch(`/api/returns/${r.id}/inspect`, {
                                        method: 'POST',
                                        body: JSON.stringify({
                                          decision: 'RESTOCK',
                                          condition_grade: 'A_RESELLABLE',
                                          inspection_notes: 'Sealed intact; approved for available stock restock',
                                        }),
                                      }),
                                    `${r.return_ref} restocked after QC.`
                                  )
                                }
                                className="px-2 py-1 bg-[#16A34A] text-white rounded"
                              >
                                Approve Restock
                              </button>
                              <button
                                type="button"
                                onClick={() =>
                                  runAction(
                                    () =>
                                      apiFetch(`/api/returns/${r.id}/inspect`, {
                                        method: 'POST',
                                        body: JSON.stringify({
                                          decision: 'QUARANTINE',
                                          condition_grade: 'B_REPACK_REQUIRED',
                                          inspection_notes: 'Held in Quarantine Zone Q',
                                        }),
                                      }),
                                    `${r.return_ref} moved to Quarantine.`
                                  )
                                }
                                className="px-2 py-1 bg-[#D58002] text-white rounded"
                              >
                                Quarantine
                              </button>
                            </>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* TAB 12: GOVERNANCE, RBAC, INTEGRATIONS, CMS, AUDIT LOGS */}
          {tab === 'governance' && (
            <div className="space-y-6">
              <div className="bg-white border border-neutral-200 rounded-lg p-5 space-y-4">
                <h2 className="font-display font-bold text-base">Create Staff / Driver / Merchant User (21 RBAC Roles)</h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
                  <input
                    placeholder="Full Name *"
                    value={newUser.full_name}
                    onChange={(e) => setNewUser({ ...newUser, full_name: e.target.value })}
                    className="px-3 py-2 text-xs border border-neutral-300 rounded"
                  />
                  <input
                    placeholder="Email *"
                    value={newUser.email}
                    onChange={(e) => setNewUser({ ...newUser, email: e.target.value })}
                    className="px-3 py-2 text-xs border border-neutral-300 rounded"
                  />
                  <input
                    type="password"
                    placeholder="Password (8+ chars) *"
                    value={newUser.password}
                    onChange={(e) => setNewUser({ ...newUser, password: e.target.value })}
                    className="px-3 py-2 text-xs border border-neutral-300 rounded"
                  />
                  <select
                    value={newUser.role}
                    onChange={(e) => setNewUser({ ...newUser, role: e.target.value })}
                    className="px-3 py-2 text-xs border border-neutral-300 rounded bg-white"
                  >
                    {[
                      'COMPANY_ADMIN', 'OPERATIONS_MANAGER', 'WAREHOUSE_MANAGER', 'RECEIVING_OFFICER',
                      'INVENTORY_CONTROLLER', 'PICKER', 'PACKER', 'DISPATCH_MANAGER', 'DISPATCHER',
                      'COURIER_MANAGER', 'DRIVER', 'CALL_CENTRE_MANAGER', 'CALL_CENTRE_AGENT',
                      'FINANCE_MANAGER', 'FINANCE_OFFICER', 'MERCHANT_ACCOUNT_MANAGER',
                      'MERCHANT_ADMIN', 'MERCHANT_STAFF', 'MERCHANT_FINANCE', 'AUDITOR',
                    ].map((r) => (
                      <option key={r} value={r}>{r}</option>
                    ))}
                  </select>
                  <button
                    type="button"
                    onClick={() =>
                      runAction(
                        () =>
                          apiFetch('/api/users', {
                            method: 'POST',
                            body: JSON.stringify({
                              full_name: newUser.full_name,
                              email: newUser.email,
                              password: newUser.password,
                              role: newUser.role,
                              merchant_id: newUser.merchant_id ? Number(newUser.merchant_id) : null,
                            }),
                          }),
                        'User account created.'
                      )
                    }
                    className="px-4 py-2 text-xs font-semibold bg-[#101010] text-white rounded hover:bg-[#D58002]"
                  >
                    Create User
                  </button>
                </div>
              </div>

              <div className="bg-white border border-neutral-200 rounded-lg overflow-hidden">
                <div className="p-4 border-b border-neutral-200 font-display font-bold text-sm">
                  Integration Adapters & Live Status (Honest Credential State)
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse text-xs">
                    <thead>
                      <tr className="bg-[#F5F5F5] border-b border-neutral-200 text-neutral-600 uppercase">
                        <th className="py-2.5 px-4">Provider</th>
                        <th className="py-2.5 px-4">Category</th>
                        <th className="py-2.5 px-4">Status</th>
                        <th className="py-2.5 px-4">Configuration Notes</th>
                        <th className="py-2.5 px-4">Test</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-neutral-200">
                      {integrations.map((intg) => (
                        <tr key={intg.id}>
                          <td className="py-2.5 px-4 font-semibold">{intg.provider}</td>
                          <td className="py-2.5 px-4 font-mono">{intg.category}</td>
                          <td className="py-2.5 px-4 font-mono">{intg.status}</td>
                          <td className="py-2.5 px-4 text-neutral-600">{intg.config_summary}</td>
                          <td className="py-2.5 px-4">
                            <button
                              type="button"
                              onClick={() =>
                                runAction(
                                  () => apiFetch(`/api/integrations/${intg.id}/test`, { method: 'POST' }),
                                  `${intg.provider} test completed.`
                                )
                              }
                              className="px-2.5 py-1 border border-neutral-300 rounded hover:bg-neutral-50"
                            >
                              Test Connection
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <div className="bg-white border border-neutral-200 rounded-lg overflow-hidden">
                  <div className="p-4 border-b border-neutral-200 font-display font-bold text-sm">
                    Integration Sync & Error Logs (Retryable)
                  </div>
                  <div className="divide-y divide-neutral-100 text-xs max-h-72 overflow-y-auto">
                    {intLogs.length === 0 ? (
                      <p className="p-4 text-neutral-500">No integration tests or webhook failures logged yet.</p>
                    ) : (
                      intLogs.map((l) => (
                        <div key={l.id} className="p-3 flex items-center justify-between gap-3">
                          <div>
                            <p className="font-mono font-semibold">{l.provider} · {l.status}</p>
                            <p className="text-neutral-600">{l.message}</p>
                          </div>
                          {l.status === 'FAILED' && l.retryable === 1 && (
                            <button
                              type="button"
                              onClick={() =>
                                runAction(
                                  () => apiFetch(`/api/integrations/logs/${l.id}/retry`, { method: 'POST' }),
                                  'Retry attempted.'
                                )
                              }
                              className="px-2 py-1 bg-[#101010] text-white rounded shrink-0"
                            >
                              Retry
                            </button>
                          )}
                        </div>
                      ))
                    )}
                  </div>
                </div>

                <div className="bg-white border border-neutral-200 rounded-lg overflow-hidden">
                  <div className="p-4 border-b border-neutral-200 font-display font-bold text-sm">
                    Security & Operational Audit Logs
                  </div>
                  <div className="divide-y divide-neutral-100 text-xs max-h-72 overflow-y-auto">
                    {auditLogs.slice(0, 30).map((a) => (
                      <div key={a.id} className="p-3 flex items-start justify-between gap-3">
                        <div>
                          <p className="font-mono font-semibold">{a.action}</p>
                          <p className="text-neutral-600">
                            {a.actor_email} ({a.actor_role}) · {a.resource_type} #{a.resource_id}
                          </p>
                        </div>
                        <span className="font-mono text-neutral-400 shrink-0">{a.created_at}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <div className="bg-white border border-neutral-200 rounded-lg p-4 space-y-2 text-xs">
                  <h3 className="font-display font-bold text-sm">CMS Managed Pages ({cmsPages.length})</h3>
                  {cmsPages.map((p) => (
                    <div key={p.id} className="py-2 border-b border-neutral-100 flex justify-between items-center">
                      <div>
                        <p className="font-semibold">/{p.slug} — {p.title}</p>
                        <p className="text-neutral-500">{p.hero_headline}</p>
                      </div>
                      <span className="font-mono text-[#16A34A]">{p.status}</span>
                    </div>
                  ))}
                </div>
                <div className="bg-white border border-neutral-200 rounded-lg p-4 space-y-2 text-xs">
                  <h3 className="font-display font-bold text-sm">Merchant Support Tickets ({tickets.length})</h3>
                  {tickets.length === 0 ? (
                    <p className="text-neutral-500 py-2">No open support tickets.</p>
                  ) : (
                    tickets.map((t) => (
                      <div key={t.id} className="py-2 border-b border-neutral-100 flex justify-between">
                        <span>{t.ticket_ref} · {t.subject}</span>
                        <span className="font-mono">{t.status}</span>
                      </div>
                    ))
                  )}
                </div>
              </div>
            </div>
          )}
        </main>
      </div>
    </div>
  );
};
