import React, { useCallback, useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Check, CheckCircle2, Clock, Copy, History, PackageSearch, Printer, Truck } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { SeoHead } from '../components/SeoHead';
import {
  CourierRouteMap,
  OptionalMapsProvider,
  PlaceAddressInput,
  SelectedLocation,
  VehicleIcon,
  VehicleQuote,
} from '../components/CourierBookingComponents';

export const TrackShipmentPage: React.FC = () => {
  const [searchParams] = useSearchParams();
  const initialCode = searchParams.get('code') || '';
  const [code, setCode] = useState(initialCode);
  const [phoneLast4, setPhoneLast4] = useState('');
  const [loading, setLoading] = useState(false);
  const [shipment, setShipment] = useState<any>(null);
  const [error, setError] = useState<string | null>(null);

  const runTrackLookup = useCallback(async (lookupCode: string, last4: string) => {
    if (!lookupCode.trim()) return;
    setLoading(true);
    setError(null);
    setShipment(null);
    try {
      const params = new URLSearchParams({ code: lookupCode.trim() });
      if (last4.trim()) params.set('phoneLast4', last4.trim());
      const res = await fetch(`/api/public/track?${params.toString()}`);
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || 'Shipment not found');
      setShipment(json.shipment);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    document.title = 'Track a Shipment | Nairobi Fulfilment Center';
    if (initialCode) {
      void runTrackLookup(initialCode, '');
    }
  }, [initialCode, runTrackLookup]);

  const handleTrack = async (e: React.FormEvent) => {
    e.preventDefault();
    await runTrackLookup(code, phoneLast4);
  };

  return (
    <div className="bg-white py-16 min-h-[70vh]">
      <SeoHead routeKey="track" />
      <div className="max-w-3xl mx-auto px-4 sm:px-6 space-y-8">
        <div className="space-y-2">
          <p className="text-xs font-semibold uppercase tracking-wider text-[#A85F00]">Public Shipment Tracking</p>
          <h1 className="font-display font-bold text-3xl sm:text-4xl tracking-tight">Track Your NFC Shipment</h1>
          <p className="text-sm text-neutral-600">
            Enter your NFC tracking number or order reference. For recipient privacy, merchant identity, internal
            warehouse bins, and financial records are never exposed publicly.
          </p>
        </div>

        <form
          onSubmit={handleTrack}
          className="p-6 border border-neutral-200 rounded-lg bg-[#F5F5F5] grid grid-cols-1 sm:grid-cols-12 gap-4 items-end"
        >
          <div className="sm:col-span-6">
            <label className="block text-xs font-semibold text-neutral-700 mb-1.5">Tracking Number or Reference *</label>
            <input
              required
              value={code}
              onChange={(e) => setCode(e.target.value)}
              placeholder="e.g. NFCTRK... or ORD-NBO-..."
              className="w-full px-3 py-2.5 text-sm bg-white border border-neutral-300 rounded-md font-mono"
            />
          </div>
          <div className="sm:col-span-3">
            <label className="block text-xs font-semibold text-neutral-700 mb-1.5">Recipient Phone Last 4</label>
            <input
              maxLength={4}
              value={phoneLast4}
              onChange={(e) => setPhoneLast4(e.target.value)}
              placeholder="Optional"
              className="w-full px-3 py-2.5 text-sm bg-white border border-neutral-300 rounded-md font-mono"
            />
          </div>
          <div className="sm:col-span-3">
            <button
              type="submit"
              disabled={loading}
              className="w-full py-2.5 px-4 text-sm font-semibold bg-[#101010] text-white rounded-md hover:bg-[#D58002] transition-colors inline-flex items-center justify-center gap-2"
            >
              <PackageSearch className="w-4 h-4" />
              {loading ? 'Checking...' : 'Track'}
            </button>
          </div>
        </form>

        {error && <div className="p-4 text-sm text-[#C9232C] bg-red-50 border border-red-200 rounded-md">{error}</div>}

        {shipment && (
          <div className="border border-neutral-200 rounded-lg p-6 space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-4 border-b border-neutral-200 pb-4">
              <div>
                <p className="text-xs font-mono text-neutral-500">TRACKING NUMBER</p>
                <p className="font-mono text-lg font-bold text-[#101010]">{shipment.tracking_number}</p>
                <p className="text-xs text-neutral-500 mt-0.5">
                  Ref: {shipment.reference} · Zone: {shipment.destination_zone} ({shipment.county})
                </p>
              </div>
              <div className="text-right">
                <p className="text-xs font-mono text-neutral-500">CURRENT STATUS</p>
                <p className="font-mono text-sm font-bold text-[#A85F00]">
                  {String(shipment.current_status).replaceAll('_', ' ')}
                </p>
              </div>
            </div>

            <div className="space-y-4">
              <h2 className="font-display font-semibold text-sm uppercase tracking-wider text-neutral-600">
                Milestone History
              </h2>
              <div className="space-y-3">
                {(shipment.timeline || []).map((ev: any, idx: number) => (
                  <div key={idx} className="flex items-start justify-between gap-4 py-2 border-b border-neutral-100 text-sm">
                    <div>
                      <p className="font-semibold text-[#101010]">{String(ev.status).replaceAll('_', ' ')}</p>
                      <p className="text-neutral-600 text-xs mt-0.5">{ev.public_note}</p>
                    </div>
                    <span className="font-mono text-xs text-neutral-500 whitespace-nowrap tabular-nums">
                      {ev.created_at}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export const BookCourierPage: React.FC = () => {
  const [searchParams] = useSearchParams();
  const { user, apiFetch } = useAuth();

  const parseCoord = (v: string | null): number | null => {
    if (!v) return null;
    const n = Number(v);
    return Number.isFinite(n) ? n : null;
  };

  const [zones, setZones] = useState<any[]>([]);
  const [pickupMode, setPickupMode] = useState<'PICKUP_NOW' | 'SCHEDULED'>(
    searchParams.get('mode') === 'SCHEDULED' ? 'SCHEDULED' : 'PICKUP_NOW'
  );
  const [scheduledAt, setScheduledAt] = useState(searchParams.get('sched') || '');
  const [pickup, setPickup] = useState<SelectedLocation>({
    label: searchParams.get('pickup') || '',
    lat: parseCoord(searchParams.get('pLat')),
    lng: parseCoord(searchParams.get('pLng')),
  });
  const [dropoff, setDropoff] = useState<SelectedLocation>({
    label: searchParams.get('dropoff') || '',
    lat: parseCoord(searchParams.get('dLat')),
    lng: parseCoord(searchParams.get('dLng')),
  });
  const [distanceKm, setDistanceKm] = useState<string>(searchParams.get('km') || '5');
  const [durationMins, setDurationMins] = useState<number | null>(null);
  const [selectedVehicle, setSelectedVehicle] = useState<'MOTORBIKE' | 'VAN' | 'TRUCK_3T' | 'TRUCK_5T' | 'TRUCK_10T'>(
    (['MOTORBIKE', 'VAN', 'TRUCK_3T', 'TRUCK_5T', 'TRUCK_10T'].includes(searchParams.get('vehicle') || '')
      ? searchParams.get('vehicle')
      : 'MOTORBIKE') as any
  );

  const [quotes, setQuotes] = useState<VehicleQuote[]>([]);
  const [loadingQuotes, setLoadingQuotes] = useState(false);

  const [form, setForm] = useState({
    sender_name: user?.full_name || '',
    sender_phone: '',
    recipient_name: '',
    recipient_phone: '',
    delivery_zone: 'NBO-CBD',
    parcel_description: '',
    quantity: '1',
    weight_kg: '2',
    urgency: 'SAME_DAY',
    cod_required: false,
    cod_amount_kes: '0',
    special_instructions: '',
  });

  const [submitting, setSubmitting] = useState(false);
  const [booking, setBooking] = useState<any>(null);
  const [error, setError] = useState<string | null>(null);
  const [activityOpen, setActivityOpen] = useState(false);
  const [myActivity, setMyActivity] = useState<any[]>([]);
  const [copiedTracking, setCopiedTracking] = useState(false);

  useEffect(() => {
    document.title = 'Book On-Demand Courier | Nairobi Fulfilment Center';
    fetch('/api/public/zones')
      .then((r) => (r.ok ? r.json() : { zones: [] }))
      .then((d) => setZones(d.zones || []))
      .catch(() => undefined);
  }, []);

  const refreshQuotes = useCallback(
    async (explicitKm?: number) => {
      setLoadingQuotes(true);
      try {
        const res = await fetch('/api/public/courier-quote', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            distance_km: explicitKm ?? (Number(distanceKm) > 0 ? Number(distanceKm) : undefined),
            pickup_lat: pickup.lat,
            pickup_lng: pickup.lng,
            dropoff_lat: dropoff.lat,
            dropoff_lng: dropoff.lng,
            cod_required: form.cod_required,
            cod_amount_kes: Number(form.cod_amount_kes || 0),
          }),
        });
        const json = await res.json();
        if (res.ok) {
          setQuotes(json.quotes || []);
          if (!explicitKm && json.distance_source === 'COORDINATE_ESTIMATE' && json.distance_km) {
            setDistanceKm(String(json.distance_km));
          }
        }
      } catch {
        // ignore network hiccups
      } finally {
        setLoadingQuotes(false);
      }
    },
    [distanceKm, pickup.lat, pickup.lng, dropoff.lat, dropoff.lng, form.cod_required, form.cod_amount_kes]
  );

  useEffect(() => {
    const t = setTimeout(() => {
      void refreshQuotes();
    }, 200);
    return () => clearTimeout(t);
  }, [refreshQuotes]);

  const handleRouteComputed = useCallback(
    (computedKm: number, computedMins: number) => {
      setDistanceKm(String(computedKm));
      setDurationMins(computedMins);
      void refreshQuotes(computedKm);
    },
    [refreshQuotes]
  );

  const loadMyActivity = async () => {
    if (!user) return;
    setActivityOpen((prev) => !prev);
    try {
      const res = await apiFetch('/api/courier/my-activity');
      setMyActivity(res.bookings || []);
    } catch {
      setMyActivity([]);
    }
  };

  const activeQuote = quotes.find((q) => q.class_code === selectedVehicle) || quotes[0];

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!pickup.label.trim() || !dropoff.label.trim()) {
      setError('Please enter both Pickup and Dropoff locations.');
      return;
    }
    setSubmitting(true);
    setError(null);
    try {
      const res = await fetch('/api/public/courier-booking', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...form,
          pickup_location: pickup.label.trim(),
          pickup_lat: pickup.lat,
          pickup_lng: pickup.lng,
          destination: dropoff.label.trim(),
          dropoff_lat: dropoff.lat,
          dropoff_lng: dropoff.lng,
          vehicle_class: selectedVehicle,
          distance_km: Math.max(1, Number(distanceKm) || 5),
          pickup_mode: pickupMode,
          scheduled_at: pickupMode === 'SCHEDULED' ? scheduledAt : '',
          quantity: Number(form.quantity),
          weight_kg: Number(form.weight_kg),
          cod_amount_kes: Number(form.cod_amount_kes),
        }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || 'Booking failed');
      setBooking(json);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <OptionalMapsProvider>
      <SeoHead routeKey="book-courier" />
      <div className="bg-[#F5F5F5] py-12 min-h-[85vh]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 space-y-6">
          {/* Header Bar */}
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-neutral-200 pb-5">
            <div className="space-y-1.5">
              <p className="text-xs font-mono font-semibold uppercase tracking-wider text-[#A85F00]">
                On-Demand Kenyan Courier &amp; Fleet Dispatch
              </p>
              <h1 className="font-display font-bold text-3xl sm:text-4xl tracking-tight text-[#101010]">
                Request a Courier Delivery
              </h1>
              <p className="text-sm text-neutral-600">
                Choose pickup and dropoff addresses, compare exact vehicle tariffs across Motorbike, Van, and 3T–10T
                trucks, and dispatch immediately or on schedule.
              </p>
            </div>

            <div className="flex items-center gap-3 shrink-0">
              {user ? (
                <button
                  type="button"
                  onClick={loadMyActivity}
                  className="inline-flex items-center gap-2 px-4 py-2.5 text-xs font-semibold bg-white border border-neutral-300 rounded-lg hover:border-[#101010] transition-colors"
                >
                  <History className="w-4 h-4 text-[#D58002]" />
                  <span>{activityOpen ? 'Hide My Activity' : 'Check My Courier Activity'}</span>
                </button>
              ) : (
                <Link
                  to="/login"
                  className="inline-flex items-center gap-2 px-4 py-2.5 text-xs font-semibold bg-white border border-neutral-300 rounded-lg hover:border-[#101010] transition-colors"
                >
                  <History className="w-4 h-4 text-[#D58002]" />
                  <span>Log in to check your activity</span>
                </Link>
              )}
            </div>
          </div>

          {user && activityOpen && (
            <div className="bg-white border border-neutral-200 rounded-xl p-5 space-y-3">
              <div className="flex items-center justify-between">
                <h2 className="font-display font-bold text-sm text-[#101010]">Recent Courier Dispatch Activity</h2>
                <span className="text-xs font-mono text-neutral-500">{myActivity.length} recent bookings</span>
              </div>
              {myActivity.length === 0 ? (
                <p className="text-xs text-neutral-500">No recent courier dispatches found.</p>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs border-collapse">
                    <thead>
                      <tr className="border-b border-neutral-200 text-neutral-500 uppercase">
                        <th className="py-2 pr-4">Ref / Tracking</th>
                        <th className="py-2 pr-4">Route</th>
                        <th className="py-2 pr-4">Vehicle</th>
                        <th className="py-2 pr-4 text-right">Fee (KES)</th>
                        <th className="py-2">Status</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-neutral-100">
                      {myActivity.map((act) => (
                        <tr key={act.id}>
                          <td className="py-2 pr-4 font-mono">
                            <span className="font-semibold">{act.booking_ref}</span> · {act.tracking_number}
                          </td>
                          <td className="py-2 pr-4">
                            {act.pickup_location} → {act.destination} ({act.distance_km} km)
                          </td>
                          <td className="py-2 pr-4 font-mono">{act.vehicle_class}</td>
                          <td className="py-2 pr-4 text-right font-mono tabular-nums">
                            {Number(act.quoted_fee_kes).toLocaleString()}
                          </td>
                          <td className="py-2 font-mono text-[#A85F00]">{act.status}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          )}

          {booking ? (
            <div className="bg-white border border-neutral-200 rounded-xl p-8 space-y-6 max-w-3xl mx-auto">
              <div className="flex items-center gap-3 text-[#16A34A]">
                <CheckCircle2 className="w-7 h-7" />
                <div>
                  <h2 className="font-display font-bold text-2xl text-[#101010]">Courier Dispatch Confirmed</h2>
                  <p className="text-xs text-neutral-600">{booking.sla_window}</p>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 text-sm">
                <div className="bg-[#F5F5F5] p-4 rounded-lg border border-neutral-200">
                  <p className="text-xs text-neutral-500">Booking Reference</p>
                  <p className="font-mono font-bold text-[#101010] mt-1">{booking.booking_ref}</p>
                </div>
                <div className="bg-[#F5F5F5] p-4 rounded-lg border border-neutral-200">
                  <p className="text-xs text-neutral-500">Tracking Number</p>
                  <p className="font-mono font-bold text-[#A85F00] mt-1">{booking.tracking_number}</p>
                </div>
                <div className="bg-[#F5F5F5] p-4 rounded-lg border border-neutral-200">
                  <p className="text-xs text-neutral-500">Vehicle &amp; Distance</p>
                  <p className="font-mono font-bold text-[#101010] mt-1">
                    {booking.vehicle_class} · {booking.distance_km} km
                  </p>
                </div>
                <div className="bg-[#F5F5F5] p-4 rounded-lg border border-neutral-200">
                  <p className="text-xs text-neutral-500">Total Courier Fare</p>
                  <p className="font-mono font-bold text-[#16A34A] mt-1 tabular-nums">
                    KSh {Number(booking.quoted_fee_kes).toLocaleString()}
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap gap-3">
                <Link
                  to={`/track?code=${encodeURIComponent(booking.tracking_number)}`}
                  className="px-5 py-2.5 text-xs font-semibold bg-[#D58002] text-white rounded-md hover:bg-[#101010] transition-colors"
                >
                  Track This Shipment Live
                </Link>
                <button
                  type="button"
                  onClick={() => {
                    navigator.clipboard?.writeText(booking.tracking_number).then(() => {
                      setCopiedTracking(true);
                      setTimeout(() => setCopiedTracking(false), 2000);
                    }).catch(() => undefined);
                  }}
                  className="inline-flex items-center gap-1.5 px-4 py-2.5 text-xs font-semibold border border-neutral-300 text-[#101010] rounded-md hover:border-[#101010] transition-colors"
                >
                  {copiedTracking ? <Check className="w-3.5 h-3.5 text-[#16A34A]" /> : <Copy className="w-3.5 h-3.5" />}
                  <span>{copiedTracking ? 'Copied Tracking Code' : 'Copy Tracking Number'}</span>
                </button>
                <button
                  type="button"
                  onClick={() => window.print()}
                  className="inline-flex items-center gap-1.5 px-4 py-2.5 text-xs font-semibold border border-neutral-300 text-[#101010] rounded-md hover:border-[#101010] transition-colors"
                >
                  <Printer className="w-3.5 h-3.5" />
                  <span>Print Waybill / Receipt</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setCopiedTracking(false);
                    setBooking(null);
                  }}
                  className="px-5 py-2.5 text-xs font-semibold bg-[#101010] text-white rounded-md"
                >
                  Book Another Delivery
                </button>
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
              {/* LEFT COLUMN: UBER-STYLE ROUTE INPUTS, 5 VEHICLE SELECTOR & DISPATCH FORM */}
              <form onSubmit={handleSubmit} className="lg:col-span-7 space-y-6 bg-white border border-neutral-200 rounded-xl p-6">
                {error && <div className="p-3 text-sm text-[#C9232C] bg-red-50 border border-red-200 rounded-lg">{error}</div>}

                {/* Step 1: Route & Pickup Window */}
                <div className="space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <h2 className="font-display font-bold text-base text-[#101010]">1. Pickup &amp; Dropoff Route</h2>
                    <div className="inline-flex rounded-full bg-[#F5F5F5] p-1 border border-neutral-200 text-xs">
                      <button
                        type="button"
                        onClick={() => setPickupMode('PICKUP_NOW')}
                        className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full font-semibold transition-colors ${
                          pickupMode === 'PICKUP_NOW' ? 'bg-[#101010] text-white' : 'text-neutral-600'
                        }`}
                      >
                        <Clock className="w-3.5 h-3.5" />
                        <span>Pickup now</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => setPickupMode('SCHEDULED')}
                        className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full font-semibold transition-colors ${
                          pickupMode === 'SCHEDULED' ? 'bg-[#101010] text-white' : 'text-neutral-600'
                        }`}
                      >
                        <span>Schedule</span>
                      </button>
                    </div>
                  </div>

                  {pickupMode === 'SCHEDULED' && (
                    <div>
                      <label className="block text-xs font-semibold text-neutral-700 mb-1">Scheduled Pickup Date &amp; Time *</label>
                      <input
                        type="datetime-local"
                        required
                        value={scheduledAt}
                        onChange={(e) => setScheduledAt(e.target.value)}
                        className="w-full px-3 py-2 text-sm border border-neutral-300 rounded-lg"
                      />
                    </div>
                  )}

                  <div className="relative space-y-3">
                    <div className="hidden sm:block absolute left-[18px] top-[26px] bottom-[26px] w-[1.5px] bg-neutral-400 z-20 pointer-events-none" />
                    <PlaceAddressInput
                      value={pickup}
                      onChange={setPickup}
                      placeholder="Pickup location (e.g. Industrial Area, Enterprise Rd)"
                      markerKind="pickup"
                      showGpsButton
                    />
                    <PlaceAddressInput
                      value={dropoff}
                      onChange={setDropoff}
                      placeholder="Dropoff location (e.g. Westlands, Mombasa Rd, Thika)"
                      markerKind="dropoff"
                    />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-end">
                    <div>
                      <label className="block text-xs font-semibold text-neutral-700 mb-1">
                        Route Distance (km) {durationMins ? `· ~${durationMins} mins drive` : ''}
                      </label>
                      <input
                        type="number"
                        min={1}
                        step="0.5"
                        value={distanceKm}
                        onChange={(e) => setDistanceKm(e.target.value)}
                        className="w-full px-3 py-2 text-sm border border-neutral-300 rounded-lg font-mono tabular-nums"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-neutral-700 mb-1">Dispatch Zone *</label>
                      <select
                        value={form.delivery_zone}
                        onChange={(e) => setForm({ ...form, delivery_zone: e.target.value })}
                        className="w-full px-3 py-2 text-sm border border-neutral-300 rounded-lg bg-white"
                      >
                        {zones.map((z) => (
                          <option key={z.zone_code} value={z.zone_code}>
                            {z.zone_name} ({z.county})
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>
                </div>

                {/* Step 2: 5-Vehicle Interactive Price Selector */}
                <div className="space-y-3 border-t border-neutral-200 pt-5">
                  <div className="flex items-center justify-between">
                    <h2 className="font-display font-bold text-base text-[#101010]">2. Choose Vehicle Class</h2>
                    {loadingQuotes && <span className="text-xs font-mono text-[#A85F00]">Refreshing rates...</span>}
                  </div>

                  <div className="space-y-2.5">
                    {quotes.map((q) => {
                      const active = selectedVehicle === q.class_code;
                      return (
                        <button
                          key={q.class_code}
                          type="button"
                          onClick={() => setSelectedVehicle(q.class_code)}
                          className={`w-full text-left p-4 rounded-xl border transition-all flex items-center justify-between gap-4 ${
                            active
                              ? 'border-[#D58002] bg-[#FFF8EB] ring-2 ring-[#D58002]/20'
                              : 'border-neutral-200 bg-white hover:border-neutral-400'
                          }`}
                        >
                          <div className="flex items-start gap-3.5 min-w-0">
                            <div
                              className={`p-2.5 rounded-lg shrink-0 ${
                                active ? 'bg-[#D58002] text-white' : 'bg-[#F5F5F5] text-[#101010]'
                              }`}
                            >
                              <VehicleIcon code={q.class_code} className="w-5 h-5" />
                            </div>
                            <div className="min-w-0">
                              <div className="flex items-center gap-2">
                                <span className="font-display font-bold text-sm text-[#101010]">{q.category_name}</span>
                                <span className="text-[10px] font-mono px-1.5 py-0.5 bg-neutral-100 rounded text-neutral-600">
                                  Max {q.max_payload_kg.toLocaleString()} kg
                                </span>
                              </div>
                              <p className="text-xs text-neutral-600 mt-0.5">{q.description}</p>
                              <p className="text-[11px] font-mono text-neutral-500 mt-1">
                                KSh {q.base_rate_kes.toLocaleString()} up to {q.base_distance_km} km · +KSh{' '}
                                {q.extra_per_km_kes}/km extra
                                {q.extra_km > 0 ? ` (${q.extra_km} extra km = +KSh ${q.distance_surcharge_kes.toLocaleString()})` : ''}
                              </p>
                            </div>
                          </div>

                          <div className="text-right shrink-0">
                            <p className="font-mono font-bold text-base text-[#101010] tabular-nums">
                              KSh {q.total_fee_kes.toLocaleString()}
                            </p>
                            <p className="text-[10px] font-mono text-[#A85F00]">
                              {active ? 'Selected' : 'Select'}
                            </p>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Step 3: Sender, Recipient & Cargo Details */}
                <div className="space-y-4 border-t border-neutral-200 pt-5">
                  <h2 className="font-display font-bold text-base text-[#101010]">3. Sender, Recipient &amp; Parcel Details</h2>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-semibold text-neutral-700 mb-1">Sender Name *</label>
                      <input
                        required
                        value={form.sender_name}
                        onChange={(e) => setForm({ ...form, sender_name: e.target.value })}
                        className="w-full px-3 py-2 text-sm border border-neutral-300 rounded-lg"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-neutral-700 mb-1">Sender Phone *</label>
                      <input
                        required
                        value={form.sender_phone}
                        onChange={(e) => setForm({ ...form, sender_phone: e.target.value })}
                        placeholder="+2547..."
                        className="w-full px-3 py-2 text-sm border border-neutral-300 rounded-lg font-mono"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-neutral-700 mb-1">Recipient Name *</label>
                      <input
                        required
                        value={form.recipient_name}
                        onChange={(e) => setForm({ ...form, recipient_name: e.target.value })}
                        className="w-full px-3 py-2 text-sm border border-neutral-300 rounded-lg"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-neutral-700 mb-1">Recipient Phone *</label>
                      <input
                        required
                        value={form.recipient_phone}
                        onChange={(e) => setForm({ ...form, recipient_phone: e.target.value })}
                        placeholder="+2547..."
                        className="w-full px-3 py-2 text-sm border border-neutral-300 rounded-lg font-mono"
                      />
                    </div>
                    <div className="sm:col-span-2">
                      <label className="block text-xs font-semibold text-neutral-700 mb-1">Cargo / Parcel Description *</label>
                      <input
                        required
                        value={form.parcel_description}
                        onChange={(e) => setForm({ ...form, parcel_description: e.target.value })}
                        placeholder="e.g. 4 cartons electronics, pallets, retail parcels..."
                        className="w-full px-3 py-2 text-sm border border-neutral-300 rounded-lg"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-neutral-700 mb-1">Urgency / Service Tier</label>
                      <select
                        value={form.urgency}
                        onChange={(e) => setForm({ ...form, urgency: e.target.value })}
                        className="w-full px-3 py-2 text-sm border border-neutral-300 rounded-lg bg-white"
                      >
                        <option value="SAME_DAY">Same-Day Nairobi Dispatch</option>
                        <option value="EXPRESS">Express Priority</option>
                        <option value="NEXT_DAY">Next-Day Delivery</option>
                        <option value="STANDARD">Standard Delivery</option>
                        <option value="INTERCITY">Intercity Commercial Corridor</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-neutral-700 mb-1">Estimated Weight (kg)</label>
                      <input
                        type="number"
                        step="0.5"
                        min={0.1}
                        value={form.weight_kg}
                        onChange={(e) => setForm({ ...form, weight_kg: e.target.value })}
                        className="w-full px-3 py-2 text-sm border border-neutral-300 rounded-lg font-mono tabular-nums"
                      />
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-4 pt-1">
                    <label className="inline-flex items-center gap-2 text-sm text-neutral-800">
                      <input
                        type="checkbox"
                        checked={form.cod_required}
                        onChange={(e) => setForm({ ...form, cod_required: e.target.checked })}
                        className="w-4 h-4 accent-[#D58002]"
                      />
                      Collect Cash on Delivery (COD) (+2.5% handling)
                    </label>
                    {form.cod_required && (
                      <input
                        type="number"
                        min={0}
                        value={form.cod_amount_kes}
                        onChange={(e) => setForm({ ...form, cod_amount_kes: e.target.value })}
                        placeholder="COD Amount (KES)"
                        className="px-3 py-1.5 text-sm border border-neutral-300 rounded-lg font-mono tabular-nums"
                      />
                    )}
                  </div>

                  <button
                    type="submit"
                    disabled={submitting}
                    className="w-full py-3.5 px-6 text-sm font-semibold bg-[#D58002] text-white rounded-lg hover:bg-[#101010] transition-colors inline-flex items-center justify-center gap-2"
                  >
                    <Truck className="w-4 h-4" />
                    <span>
                      {submitting
                        ? 'Dispatching Booking...'
                        : `Confirm & Request ${activeQuote?.category_name || selectedVehicle} — KSh ${(
                            activeQuote?.total_fee_kes || 0
                          ).toLocaleString()}`}
                    </span>
                  </button>
                  <p className="text-[11px] text-neutral-500 text-center">
                    By requesting dispatch, you agree to NFC&apos;s{' '}
                    <Link to="/terms-of-service" className="underline hover:text-[#101010]">
                      Terms of Service
                    </Link>{' '}
                    and{' '}
                    <Link to="/privacy-policy" className="underline hover:text-[#101010]">
                      Privacy Policy
                    </Link>
                    .
                  </p>
                </div>
              </form>

              {/* RIGHT COLUMN: LIVE ROUTE MAP & FARE BREAKDOWN */}
              <div className="lg:col-span-5 space-y-5 lg:sticky lg:top-28">
                <CourierRouteMap
                  pickup={pickup}
                  dropoff={dropoff}
                  distanceKm={Number(distanceKm) || 5}
                  durationMins={durationMins}
                  onRouteComputed={handleRouteComputed}
                />

                {activeQuote && (
                  <div className="bg-white border border-neutral-200 rounded-xl p-5 space-y-3 text-xs">
                    <div className="flex items-center justify-between border-b border-neutral-100 pb-2.5">
                      <span className="font-mono font-semibold text-[#A85F00]">ESTIMATED FARE BREAKDOWN</span>
                      <span className="font-mono font-semibold text-[#101010]">{activeQuote.class_code}</span>
                    </div>
                    <div className="space-y-2">
                      <div className="flex justify-between">
                        <span className="text-neutral-600">
                          Base Rate (First {activeQuote.base_distance_km} km)
                        </span>
                        <span className="font-mono tabular-nums">
                          KSh {activeQuote.base_charge_kes.toLocaleString()}
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-neutral-600">
                          Extra Distance ({activeQuote.extra_km} km × KSh {activeQuote.extra_per_km_kes})
                        </span>
                        <span className="font-mono tabular-nums">
                          KSh {activeQuote.distance_surcharge_kes.toLocaleString()}
                        </span>
                      </div>
                      {activeQuote.cod_surcharge_kes > 0 && (
                        <div className="flex justify-between">
                          <span className="text-neutral-600">COD Collection Handling (2.5%)</span>
                          <span className="font-mono tabular-nums">
                            KSh {activeQuote.cod_surcharge_kes.toLocaleString()}
                          </span>
                        </div>
                      )}
                      <div className="flex justify-between border-t border-neutral-200 pt-2.5 text-sm font-bold text-[#101010]">
                        <span>Total Quoted Courier Fee</span>
                        <span className="font-mono tabular-nums text-[#D58002]">
                          KSh {activeQuote.total_fee_kes.toLocaleString()}
                        </span>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </OptionalMapsProvider>
  );
};
