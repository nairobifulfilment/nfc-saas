import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  APIProvider,
  AdvancedMarker,
  Map as GoogleMapView,
  Pin,
  useMap,
  useMapsLibrary,
} from '@vis.gl/react-google-maps';
import { ArrowRight, Bike, Clock, MapPin, Navigation, Truck } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export const GOOGLE_MAPS_API_KEY = (import.meta.env.VITE_GOOGLE_MAPS_API_KEY || '').trim();

export interface SelectedLocation {
  label: string;
  lat: number | null;
  lng: number | null;
}

export interface VehicleQuote {
  class_code: 'MOTORBIKE' | 'VAN' | 'TRUCK_3T' | 'TRUCK_5T' | 'TRUCK_10T';
  category_name: string;
  description: string;
  max_payload_kg: number;
  base_rate_kes: number;
  base_distance_km: number;
  extra_per_km_kes: number;
  distance_km: number;
  extra_km: number;
  base_charge_kes: number;
  distance_surcharge_kes: number;
  cod_surcharge_kes: number;
  total_fee_kes: number;
}

function checkQuotaError(err: unknown) {
  const text = String((err as any)?.message || err || '');
  if (
    text.includes('RESOURCE_EXHAUSTED') ||
    text.includes('OVER_QUERY_LIMIT') ||
    text.includes('QuotaExceeded') ||
    text.includes('429')
  ) {
    window.dispatchEvent(new CustomEvent('gmp-quota-exceeded'));
  }
}

export const OptionalMapsProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  if (!GOOGLE_MAPS_API_KEY) {
    return <>{children}</>;
  }
  return (
    <APIProvider apiKey={GOOGLE_MAPS_API_KEY} region="KE" language="en">
      {children}
    </APIProvider>
  );
};

interface PlaceSuggestionItem {
  placePrediction?: {
    text: { text: string };
    toPlace: () => {
      fetchFields: (opts: { fields: string[] }) => Promise<void>;
      formattedAddress?: string;
      displayName?: string;
      location?: { lat: () => number; lng: () => number };
    };
  };
}

interface MapPolylineLike {
  setOptions: (opts: Record<string, unknown>) => void;
  setMap: (map: unknown) => void;
}

// Hook using modern Places API (New) AutocompleteSuggestion + AutocompleteSessionToken
function usePlacesSuggestions(inputString: string, enabled: boolean) {
  const placesLib = useMapsLibrary('places') as any;
  const sessionTokenRef = useRef<unknown>(null);
  const [suggestions, setSuggestions] = useState<PlaceSuggestionItem[]>([]);

  useEffect(() => {
    if (!enabled || !placesLib) {
      setSuggestions([]);
      return;
    }

    const trimmed = inputString.trim();
    if (trimmed.length < 2) {
      setSuggestions([]);
      return;
    }

    const { AutocompleteSessionToken, AutocompleteSuggestion } = placesLib;
    if (!sessionTokenRef.current) {
      sessionTokenRef.current = new AutocompleteSessionToken();
    }

    let cancelled = false;
    const timer = setTimeout(() => {
      AutocompleteSuggestion.fetchAutocompleteSuggestions({
        input: trimmed,
        sessionToken: sessionTokenRef.current,
        includedRegionCodes: ['ke'],
      })
        .then((res: { suggestions?: PlaceSuggestionItem[] }) => {
          if (!cancelled) {
            setSuggestions(res?.suggestions || []);
          }
        })
        .catch((err: unknown) => {
          checkQuotaError(err);
          if (!cancelled) setSuggestions([]);
        });
    }, 220);

    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [enabled, placesLib, inputString]);

  const resetSession = useCallback(() => {
    sessionTokenRef.current = null;
    setSuggestions([]);
  }, []);

  return { placesLib, suggestions, resetSession };
}

interface PlaceAddressInputProps {
  value: SelectedLocation;
  onChange: (next: SelectedLocation) => void;
  placeholder: string;
  markerKind: 'pickup' | 'dropoff';
  showGpsButton?: boolean;
  inputClassName?: string;
}

const PlacesAutocompleteField: React.FC<PlaceAddressInputProps> = ({
  value,
  onChange,
  placeholder,
  markerKind,
  showGpsButton,
  inputClassName,
}) => {
  const [focused, setFocused] = useState(false);
  const [locating, setLocating] = useState(false);
  const { placesLib, suggestions, resetSession } = usePlacesSuggestions(value.label, focused && Boolean(GOOGLE_MAPS_API_KEY));

  const handleSelectSuggestion = async (suggestion: PlaceSuggestionItem) => {
    if (!placesLib || !suggestion.placePrediction) return;
    try {
      const place = suggestion.placePrediction.toPlace();
      await place.fetchFields({
        fields: ['displayName', 'formattedAddress', 'location'],
      });
      const label = place.formattedAddress || place.displayName || suggestion.placePrediction.text.text;
      const lat = place.location ? place.location.lat() : null;
      const lng = place.location ? place.location.lng() : null;
      resetSession();
      setFocused(false);
      onChange({ label, lat, lng });
    } catch (err) {
      checkQuotaError(err);
      const fallbackText = suggestion.placePrediction.text.text;
      resetSession();
      setFocused(false);
      onChange({ label: fallbackText, lat: null, lng: null });
    }
  };

  const handleUseCurrentLocation = () => {
    if (!navigator.geolocation) return;
    setLocating(true);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const lat = Number(pos.coords.latitude.toFixed(6));
        const lng = Number(pos.coords.longitude.toFixed(6));
        onChange({
          label: `Current Location (${lat}, ${lng})`,
          lat,
          lng,
        });
        setLocating(false);
      },
      () => {
        setLocating(false);
      },
      { enableHighAccuracy: true, timeout: 6000 }
    );
  };

  return (
    <div className="relative">
      <div className="relative flex items-center">
        <span className="absolute left-3.5 z-10 flex items-center justify-center pointer-events-none">
          {markerKind === 'pickup' ? (
            <span className="w-2.5 h-2.5 rounded-full border-[3px] border-[#101010] bg-white" />
          ) : (
            <span className="w-2.5 h-2.5 bg-[#101010]" />
          )}
        </span>
        <input
          type="text"
          value={value.label}
          onFocus={() => setFocused(true)}
          onBlur={() => setTimeout(() => setFocused(false), 180)}
          onChange={(e) => onChange({ label: e.target.value, lat: null, lng: null })}
          placeholder={placeholder}
          className={
            inputClassName ||
            'w-full pl-9 pr-10 py-3 text-sm bg-[#F5F5F5] text-[#101010] placeholder:text-neutral-500 rounded-lg border border-transparent focus:border-[#D58002] focus:bg-white outline-none transition-colors'
          }
        />
        {showGpsButton && (
          <button
            type="button"
            onClick={handleUseCurrentLocation}
            title="Use current GPS location"
            aria-label="Use current GPS location"
            className="absolute right-2.5 p-1.5 text-[#101010] hover:text-[#D58002] rounded transition-colors"
          >
            <Navigation className={`w-4 h-4 fill-current ${locating ? 'animate-pulse text-[#D58002]' : ''}`} />
          </button>
        )}
      </div>

      {focused && suggestions.length > 0 && (
        <ul className="absolute left-0 right-0 top-full mt-1 bg-white border border-neutral-200 rounded-lg shadow-xl z-50 max-h-60 overflow-y-auto divide-y divide-neutral-100">
          {suggestions.map((s, idx) => (
            <li
              key={idx}
              onMouseDown={(e) => {
                e.preventDefault();
                void handleSelectSuggestion(s);
              }}
              className="px-3.5 py-2.5 text-xs text-[#101010] hover:bg-[#F5F5F5] cursor-pointer flex items-start gap-2.5"
            >
              <MapPin className="w-3.5 h-3.5 text-[#D58002] shrink-0 mt-0.5" />
              <span>{s.placePrediction?.text.text}</span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
};

export const PlaceAddressInput: React.FC<PlaceAddressInputProps> = (props) => {
  if (!GOOGLE_MAPS_API_KEY) {
    const handleUseCurrentLocation = () => {
      if (!navigator.geolocation) return;
      navigator.geolocation.getCurrentPosition(
        (pos) => {
          const lat = Number(pos.coords.latitude.toFixed(6));
          const lng = Number(pos.coords.longitude.toFixed(6));
          props.onChange({ label: `Current Location (${lat}, ${lng})`, lat, lng });
        },
        () => undefined,
        { enableHighAccuracy: true, timeout: 6000 }
      );
    };
    return (
      <div className="relative flex items-center">
        <span className="absolute left-3.5 z-10 flex items-center justify-center pointer-events-none">
          {props.markerKind === 'pickup' ? (
            <span className="w-2.5 h-2.5 rounded-full border-[3px] border-[#101010] bg-white" />
          ) : (
            <span className="w-2.5 h-2.5 bg-[#101010]" />
          )}
        </span>
        <input
          type="text"
          value={props.value.label}
          onChange={(e) => props.onChange({ label: e.target.value, lat: null, lng: null })}
          placeholder={props.placeholder}
          className={
            props.inputClassName ||
            'w-full pl-9 pr-10 py-3 text-sm bg-[#F5F5F5] text-[#101010] placeholder:text-neutral-500 rounded-lg border border-transparent focus:border-[#D58002] focus:bg-white outline-none transition-colors'
          }
        />
        {props.showGpsButton && (
          <button
            type="button"
            onClick={handleUseCurrentLocation}
            title="Use current GPS location"
            aria-label="Use current GPS location"
            className="absolute right-2.5 p-1.5 text-[#101010] hover:text-[#D58002] rounded transition-colors"
          >
            <Navigation className="w-4 h-4 fill-current" />
          </button>
        )}
      </div>
    );
  }
  return <PlacesAutocompleteField {...props} />;
};

// Modern Routes API renderer via useMapsLibrary('routes')
const RoutePolylineLayer: React.FC<{
  pickup: SelectedLocation;
  dropoff: SelectedLocation;
  onRouteComputed?: (distanceKm: number, durationMins: number) => void;
}> = ({ pickup, dropoff, onRouteComputed }) => {
  const map = useMap();
  const routesLib = useMapsLibrary('routes') as any;
  const polylinesRef = useRef<MapPolylineLike[]>([]);

  useEffect(() => {
    polylinesRef.current.forEach((p) => p.setMap(null));
    polylinesRef.current = [];

    if (!map || !routesLib) return;

    const origin =
      pickup.lat != null && pickup.lng != null
        ? { lat: pickup.lat, lng: pickup.lng }
        : pickup.label.trim().length >= 3
        ? pickup.label.trim()
        : null;

    const destination =
      dropoff.lat != null && dropoff.lng != null
        ? { lat: dropoff.lat, lng: dropoff.lng }
        : dropoff.label.trim().length >= 3
        ? dropoff.label.trim()
        : null;

    if (!origin || !destination) return;

    let cancelled = false;
    routesLib.Route.computeRoutes({
      origin,
      destination,
      travelMode: 'DRIVING',
      fields: ['path', 'distanceMeters', 'durationMillis', 'viewport'],
    })
      .then(({ routes }: { routes: any[] }) => {
        if (cancelled || !routes || routes.length === 0) return;
        const primaryRoute = routes[0];
        const created: MapPolylineLike[] = primaryRoute.createPolylines ? primaryRoute.createPolylines() : [];
        created.forEach((p) => {
          p.setOptions({ strokeColor: '#D58002', strokeWeight: 5, strokeOpacity: 0.92 });
          p.setMap(map);
        });
        polylinesRef.current = created;

        if (primaryRoute.viewport) {
          map.fitBounds(primaryRoute.viewport);
        }

        const meters = Number(primaryRoute.distanceMeters || 0);
        const millis = Number(primaryRoute.durationMillis || 0);
        if (meters > 0 && onRouteComputed) {
          onRouteComputed(Math.max(1, Number((meters / 1000).toFixed(1))), Math.max(5, Math.round(millis / 60000)));
        }
      })
      .catch((err: unknown) => {
        checkQuotaError(err);
      });

    return () => {
      cancelled = true;
      polylinesRef.current.forEach((p) => p.setMap(null));
      polylinesRef.current = [];
    };
  }, [map, routesLib, pickup.label, pickup.lat, pickup.lng, dropoff.label, dropoff.lat, dropoff.lng, onRouteComputed]);

  return null;
};

export const CourierRouteMap: React.FC<{
  pickup: SelectedLocation;
  dropoff: SelectedLocation;
  distanceKm: number;
  durationMins?: number | null;
  onRouteComputed?: (distanceKm: number, durationMins: number) => void;
}> = ({ pickup, dropoff, distanceKm, durationMins, onRouteComputed }) => {
  const nairobiCenter = { lat: -1.286389, lng: 36.817223 };

  return (
    <div className="bg-white border border-neutral-200 rounded-xl overflow-hidden flex flex-col">
      <div className="px-4 py-3 border-b border-neutral-200 flex items-center justify-between text-xs bg-[#F5F5F5]">
        <div className="font-mono font-semibold text-[#101010]">NAIROBI & KENYA ROUTE PREVIEW</div>
        <div className="font-mono text-[#A85F00] tabular-nums">
          {distanceKm} km {durationMins ? `· ~${durationMins} mins` : ''}
        </div>
      </div>

      {GOOGLE_MAPS_API_KEY ? (
        <div className="w-full h-[360px] lg:h-[440px]">
          <GoogleMapView
            mapId="DEMO_MAP_ID"
            internalUsageAttributionIds={['gmp_mcp_codeassist_v1_aistudio']}
            defaultCenter={nairobiCenter}
            defaultZoom={12}
            gestureHandling="greedy"
            disableDefaultUI={false}
            style={{ width: '100%', height: '100%' }}
          >
            {pickup.lat != null && pickup.lng != null && (
              <AdvancedMarker position={{ lat: pickup.lat, lng: pickup.lng }} title="Pickup Location">
                <Pin background="#101010" glyphColor="#FCC002" borderColor="#101010" glyphText="P" />
              </AdvancedMarker>
            )}
            {dropoff.lat != null && dropoff.lng != null && (
              <AdvancedMarker position={{ lat: dropoff.lat, lng: dropoff.lng }} title="Dropoff Location">
                <Pin background="#D58002" glyphColor="#FFFFFF" borderColor="#101010" glyphText="D" />
              </AdvancedMarker>
            )}
            <RoutePolylineLayer pickup={pickup} dropoff={dropoff} onRouteComputed={onRouteComputed} />
          </GoogleMapView>
        </div>
      ) : (
        <div className="p-8 bg-neutral-950 text-neutral-200 space-y-5 min-h-[320px] flex flex-col justify-between">
          <div className="space-y-2">
            <p className="text-xs font-mono text-[#FCC002] uppercase">Dispatch Corridor Calculator</p>
            <p className="text-sm text-neutral-300">
              Enter your pickup and dropoff addresses and adjust the route distance in kilometres to calculate exact
              NFC courier rates across all 5 vehicle classes.
            </p>
          </div>
          <div className="space-y-3 border border-neutral-800 bg-neutral-900/70 rounded-lg p-4 text-xs">
            <div className="flex items-start gap-2.5">
              <span className="w-2.5 h-2.5 rounded-full bg-[#FCC002] mt-1 shrink-0" />
              <div>
                <p className="text-neutral-400">Pickup Location</p>
                <p className="text-white font-medium">{pickup.label || 'Not entered yet'}</p>
              </div>
            </div>
            <div className="flex items-start gap-2.5">
              <span className="w-2.5 h-2.5 bg-[#D58002] mt-1 shrink-0" />
              <div>
                <p className="text-neutral-400">Dropoff Location</p>
                <p className="text-white font-medium">{dropoff.label || 'Not entered yet'}</p>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export const VehicleIcon: React.FC<{ code: string; className?: string }> = ({ code, className = 'w-5 h-5' }) => {
  if (code === 'MOTORBIKE') return <Bike className={className} />;
  return <Truck className={className} />;
};

// Uber-inspired Hero Courier Request Widget (matches reference screenshot, 100% NFC branded)
export const UberCourierHeroWidget: React.FC = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [pickupMode, setPickupMode] = useState<'PICKUP_NOW' | 'SCHEDULED'>('PICKUP_NOW');
  const [scheduledAt, setScheduledAt] = useState('');
  const [pickup, setPickup] = useState<SelectedLocation>({ label: '', lat: null, lng: null });
  const [dropoff, setDropoff] = useState<SelectedLocation>({ label: '', lat: null, lng: null });
  const [distanceKm, setDistanceKm] = useState<string>('5');
  const [quotes, setQuotes] = useState<VehicleQuote[]>([]);
  const [loadingPrices, setLoadingPrices] = useState(false);

  const activityHref = !user
    ? '/login'
    : user.role === 'DRIVER'
    ? '/driver'
    : user.merchant_id
    ? '/merchant'
    : '/admin';

  const handleSeePrices = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoadingPrices(true);
    try {
      const res = await fetch('/api/public/courier-quote', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          distance_km: Number(distanceKm) > 0 ? Number(distanceKm) : undefined,
          pickup_lat: pickup.lat,
          pickup_lng: pickup.lng,
          dropoff_lat: dropoff.lat,
          dropoff_lng: dropoff.lng,
        }),
      });
      const json = await res.json();
      if (res.ok) {
        setQuotes(json.quotes || []);
        if (json.distance_km) setDistanceKm(String(json.distance_km));
      }
    } finally {
      setLoadingPrices(false);
    }
  };

  const openFullCourierCheckout = (vehicleCode?: string) => {
    const params = new URLSearchParams();
    if (pickup.label) params.set('pickup', pickup.label);
    if (pickup.lat != null && pickup.lng != null) {
      params.set('pLat', String(pickup.lat));
      params.set('pLng', String(pickup.lng));
    }
    if (dropoff.label) params.set('dropoff', dropoff.label);
    if (dropoff.lat != null && dropoff.lng != null) {
      params.set('dLat', String(dropoff.lat));
      params.set('dLng', String(dropoff.lng));
    }
    params.set('mode', pickupMode);
    if (pickupMode === 'SCHEDULED' && scheduledAt) params.set('sched', scheduledAt);
    if (distanceKm) params.set('km', distanceKm);
    if (vehicleCode) params.set('vehicle', vehicleCode);
    navigate(`/book-courier?${params.toString()}`);
  };

  return (
    <OptionalMapsProvider>
      <div className="bg-black/85 backdrop-blur-md border border-neutral-800 rounded-xl p-6 space-y-4 shadow-2xl">
        <div className="flex items-center justify-between gap-3">
          <div>
            <p className="text-[11px] font-mono uppercase tracking-wider text-[#FCC002]">On-Demand Kenyan Courier</p>
            <h2 className="font-display font-bold text-lg text-white">Request a Delivery</h2>
          </div>

          {/* Pickup now / Schedule toggle */}
          <button
            type="button"
            onClick={() => setPickupMode((m) => (m === 'PICKUP_NOW' ? 'SCHEDULED' : 'PICKUP_NOW'))}
            className="inline-flex items-center gap-2 px-3.5 py-2 rounded-full bg-white text-[#101010] text-xs font-semibold hover:bg-[#FCC002] transition-colors shrink-0"
          >
            <Clock className="w-3.5 h-3.5" />
            <span>{pickupMode === 'PICKUP_NOW' ? 'Pickup now' : 'Schedule'}</span>
          </button>
        </div>

        {pickupMode === 'SCHEDULED' && (
          <div>
            <label className="block text-[11px] text-neutral-400 mb-1">Scheduled Pickup Date & Time</label>
            <input
              type="datetime-local"
              value={scheduledAt}
              onChange={(e) => setScheduledAt(e.target.value)}
              className="w-full px-3 py-2 text-xs bg-neutral-900 border border-neutral-700 text-white rounded-lg"
            />
          </div>
        )}

        <form onSubmit={handleSeePrices} className="space-y-3 relative">
          {/* Vertical connector line matching Uber reference */}
          <div className="relative space-y-2.5">
            <div className="hidden sm:block absolute left-[18px] top-[26px] bottom-[26px] w-[1.5px] bg-neutral-400 z-20 pointer-events-none" />
            <PlaceAddressInput
              value={pickup}
              onChange={setPickup}
              placeholder="Pickup location"
              markerKind="pickup"
              showGpsButton
            />
            <PlaceAddressInput
              value={dropoff}
              onChange={setDropoff}
              placeholder="Dropoff location"
              markerKind="dropoff"
            />
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
            <div className="flex items-center gap-3">
              <button
                type="submit"
                disabled={loadingPrices}
                className="px-5 py-2.5 text-sm font-semibold bg-white text-[#101010] rounded-lg hover:bg-[#FCC002] transition-colors whitespace-nowrap"
              >
                {loadingPrices ? 'Calculating...' : 'See prices'}
              </button>
              <Link
                to={activityHref}
                className="text-xs font-medium text-neutral-200 underline underline-offset-4 hover:text-[#FCC002] transition-colors"
              >
                {user ? 'Open activity' : 'Log in to check your activity'}
              </Link>
            </div>

            <div className="flex items-center gap-1.5 text-[11px] text-neutral-400">
              <span>Est. km:</span>
              <input
                type="number"
                min={1}
                step="0.5"
                value={distanceKm}
                onChange={(e) => setDistanceKm(e.target.value)}
                className="w-16 px-2 py-1 text-xs bg-neutral-900 border border-neutral-700 text-white rounded font-mono text-right"
              />
            </div>
          </div>
        </form>

        {/* Instant 5-Vehicle Price Preview */}
        {quotes.length > 0 && (
          <div className="border-t border-neutral-800 pt-3 space-y-2">
            <div className="flex items-center justify-between text-[11px] text-neutral-400">
              <span>Instant Fare Estimates ({distanceKm} km)</span>
              <button
                type="button"
                onClick={() => openFullCourierCheckout()}
                className="text-[#FCC002] hover:underline font-medium inline-flex items-center gap-1"
              >
                Open full route & booking <ArrowRight className="w-3 h-3" />
              </button>
            </div>
            <div className="space-y-1.5 max-h-52 overflow-y-auto pr-1">
              {quotes.map((q) => (
                <button
                  key={q.class_code}
                  type="button"
                  onClick={() => openFullCourierCheckout(q.class_code)}
                  className="w-full flex items-center justify-between gap-3 px-3 py-2 rounded-lg bg-neutral-900/90 hover:bg-neutral-800 border border-neutral-800 hover:border-[#D58002] text-left transition-colors"
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <VehicleIcon code={q.class_code} className="w-4 h-4 text-[#FCC002] shrink-0" />
                    <div className="min-w-0">
                      <p className="text-xs font-semibold text-white truncate">{q.category_name}</p>
                      <p className="text-[10px] text-neutral-400 font-mono">
                        KSh {q.base_rate_kes.toLocaleString()} (1st {q.base_distance_km}km) + KSh {q.extra_per_km_kes}/km
                      </p>
                    </div>
                  </div>
                  <div className="text-right shrink-0">
                    <p className="text-xs font-mono font-bold text-[#FCC002] tabular-nums">
                      KSh {q.total_fee_kes.toLocaleString()}
                    </p>
                    <p className="text-[10px] text-neutral-400">Book →</p>
                  </div>
                </button>
              ))}
            </div>
          </div>
        )}
      </div>
    </OptionalMapsProvider>
  );
};
