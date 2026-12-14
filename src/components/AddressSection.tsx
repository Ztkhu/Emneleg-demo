import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type FormEvent,
} from 'react';
import {
  APILoadingStatus,
  APIProvider,
  AdvancedMarker,
  ColorScheme,
  InfoWindow,
  Map as GoogleMap,
  Pin,
  useAdvancedMarkerRef,
  useApiLoadingStatus,
  useMap,
  useMapsLibrary,
} from '@vis.gl/react-google-maps';
import {
  CalendarPlus,
  Clock,
  Crosshair,
  ExternalLink,
  Footprints,
  Car,
  MapPin,
  Navigation,
  Phone,
  RotateCcw,
  Search,
  X,
} from 'lucide-react';
import { GlideIn } from './MotionPrimitives';

interface AddressSectionProps {
  isDark: boolean;
  onStartBooking: () => void;
}

interface ClinicPlaceInfo {
  location: google.maps.LatLngLiteral;
  formattedAddress: string;
  googleMapsURI?: string;
}

interface RouteSummary {
  distanceMeters: number;
  durationMillis: number;
}

interface OriginSelection {
  label: string;
  location: google.maps.LatLngLiteral;
}

const CLINIC_DISPLAY_ADDRESS =
  'Сүхбаатар дүүрэг, 1-р хороо, Энхтайваны өргөн чөлөө 24';
const CLINIC_CITY_LABEL = 'Улаанбаатар хот';
const CLINIC_PHONE = '7700-2026';
const CLINIC_HOURS = 'Даваа – Ням · 09:00–17:00';

const CLINIC_SEARCH_QUERIES = [
  'Энхтайваны өргөн чөлөө 24, Сүхбаатар дүүрэг, Улаанбаатар',
  'Энхтайваны өргөн чөлөө, Сүхбаатар дүүрэг, Улаанбаатар',
];

function isQuotaError(err: unknown): boolean {
  if (!err || typeof err !== 'object') {
    const str = String(err ?? '');
    return (
      str.includes('429') ||
      str.includes('RESOURCE_EXHAUSTED') ||
      str.includes('OVER_QUERY_LIMIT') ||
      str.includes('QuotaExceeded')
    );
  }
  const maybeErr = err as {
    status?: string | number;
    code?: string | number;
    message?: string;
  };
  const msg = String(maybeErr.message ?? '');
  return (
    maybeErr.status === 429 ||
    maybeErr.status === 'RESOURCE_EXHAUSTED' ||
    maybeErr.status === 'OVER_QUERY_LIMIT' ||
    maybeErr.code === 429 ||
    maybeErr.code === 'RESOURCE_EXHAUSTED' ||
    msg.includes('429') ||
    msg.includes('RESOURCE_EXHAUSTED') ||
    msg.includes('OVER_QUERY_LIMIT')
  );
}

function serializeLatLngVal(
  pt: google.maps.LatLng | google.maps.LatLngLiteral | null | undefined
): string {
  if (!pt) return '';
  const lat = typeof pt.lat === 'function' ? pt.lat() : pt.lat;
  const lng = typeof pt.lng === 'function' ? pt.lng() : pt.lng;
  return `${lat},${lng}`;
}

function useAutocompleteSuggestions(
  inputString: string,
  requestOptions: Partial<google.maps.places.AutocompleteRequest> = {}
) {
  const placesLib = useMapsLibrary('places');

  const sessionTokenRef =
    useRef<google.maps.places.AutocompleteSessionToken | null>(null);
  const lastFetchedKeyRef = useRef<string | null>(null);
  const requestOptionsRef = useRef(requestOptions);

  useEffect(() => {
    requestOptionsRef.current = requestOptions;
  });

  const [suggestions, setSuggestions] = useState<
    google.maps.places.AutocompleteSuggestion[]
  >([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [retryCount, setRetryCount] = useState(0);

  const trimmed = inputString.trim();
  const optionsKey = useMemo(
    () =>
      [
        requestOptions.language ?? '',
        requestOptions.region ?? '',
        requestOptions.includedRegionCodes?.join(',') ?? '',
        serializeLatLngVal(requestOptions.origin),
      ].join('|'),
    [
      requestOptions.language,
      requestOptions.region,
      requestOptions.includedRegionCodes,
      requestOptions.origin,
    ]
  );

  useEffect(() => {
    if (!placesLib) return;

    if (trimmed.length < 2) {
      lastFetchedKeyRef.current = null;
      setSuggestions((prev) => (prev.length > 0 ? [] : prev));
      setError(null);
      setIsLoading(false);
      return;
    }

    const requestKey = `${trimmed}::${optionsKey}::${retryCount}`;
    if (lastFetchedKeyRef.current === requestKey) return;

    let cancelled = false;
    let completed = false;

    const timerId = window.setTimeout(() => {
      if (cancelled) return;
      lastFetchedKeyRef.current = requestKey;

      const { AutocompleteSessionToken, AutocompleteSuggestion } = placesLib;
      if (!sessionTokenRef.current) {
        sessionTokenRef.current = new AutocompleteSessionToken();
      }

      const request: google.maps.places.AutocompleteRequest = {
        ...requestOptionsRef.current,
        input: trimmed,
        sessionToken: sessionTokenRef.current,
      };

      setIsLoading(true);
      setError(null);

      AutocompleteSuggestion.fetchAutocompleteSuggestions(request)
        .then((res) => {
          if (cancelled) return;
          completed = true;
          setSuggestions(res?.suggestions ?? []);
          setIsLoading(false);
        })
        .catch((err: unknown) => {
          if (cancelled) return;
          completed = true;
          setSuggestions([]);
          setIsLoading(false);
          if (isQuotaError(err)) {
            window.dispatchEvent(new CustomEvent('gmp-quota-exceeded'));
          }
          setError('Байршлын санал татахад алдаа гарлаа.');
          console.error('Autocomplete request failed:', err);
        });
    }, 320);

    return () => {
      cancelled = true;
      window.clearTimeout(timerId);
      if (!completed) {
        if (lastFetchedKeyRef.current === requestKey) {
          lastFetchedKeyRef.current = null;
        }
        setIsLoading(false);
      }
    };
  }, [placesLib, trimmed, optionsKey, retryCount]);

  const retry = useCallback(() => {
    lastFetchedKeyRef.current = null;
    setError(null);
    setRetryCount((c) => c + 1);
  }, []);

  const resetSession = useCallback(() => {
    sessionTokenRef.current = null;
    lastFetchedKeyRef.current = null;
    setError(null);
    setSuggestions([]);
    setIsLoading(false);
  }, []);

  return { suggestions, isLoading, error, retry, resetSession };
}

interface RouteOverlayProps {
  origin: OriginSelection | null;
  destination: google.maps.LatLngLiteral;
  travelMode: google.maps.TravelModeString;
  onRouteResult: (summary: RouteSummary | null) => void;
  onRouteLoadingChange: (loading: boolean) => void;
  onRouteError: (message: string | null) => void;
}

type ComputeRoutesPromise = ReturnType<
  typeof google.maps.routes.Route.computeRoutes
>;

function RouteOverlay({
  origin,
  destination,
  travelMode,
  onRouteResult,
  onRouteLoadingChange,
  onRouteError,
}: RouteOverlayProps) {
  const map = useMap();
  const routesLib = useMapsLibrary('routes');

  const polylinesRef = useRef<google.maps.Polyline[]>([]);
  const lastFetchedKeyRef = useRef<string | null>(null);
  const inFlightRef = useRef<{
    key: string;
    promise: ComputeRoutesPromise;
  } | null>(null);

  const originRef = useRef(origin);
  const destinationRef = useRef(destination);
  const onRouteResultRef = useRef(onRouteResult);
  const onRouteLoadingRef = useRef(onRouteLoadingChange);
  const onRouteErrorRef = useRef(onRouteError);

  useEffect(() => {
    originRef.current = origin;
    destinationRef.current = destination;
    onRouteResultRef.current = onRouteResult;
    onRouteLoadingRef.current = onRouteLoadingChange;
    onRouteErrorRef.current = onRouteError;
  });

  const originKey = origin
    ? `${origin.location.lat},${origin.location.lng}`
    : '';
  const destinationKey = `${destination.lat},${destination.lng}`;

  useEffect(() => {
    if (!originKey || !destinationKey) {
      polylinesRef.current.forEach((p) => p.setMap(null));
      polylinesRef.current = [];
      lastFetchedKeyRef.current = null;
      inFlightRef.current = null;
      onRouteResultRef.current(null);
      onRouteErrorRef.current(null);
      onRouteLoadingRef.current(false);
      return;
    }

    if (!routesLib || !map) {
      polylinesRef.current.forEach((p) => p.setMap(null));
      onRouteLoadingRef.current(false);
      return;
    }

    const requestKey = `${originKey}->${destinationKey}:${travelMode}`;
    if (lastFetchedKeyRef.current === requestKey) {
      polylinesRef.current.forEach((p) => {
        if (p.getMap() !== map) p.setMap(map);
      });
      onRouteLoadingRef.current(false);
      return;
    }

    let cancelled = false;
    const reusesInFlight = inFlightRef.current?.key === requestKey;
    let activePromise: ComputeRoutesPromise;

    if (reusesInFlight && inFlightRef.current) {
      activePromise = inFlightRef.current.promise;
    } else {
      polylinesRef.current.forEach((p) => p.setMap(null));
      polylinesRef.current = [];
      lastFetchedKeyRef.current = null;

      const activeOrigin = originRef.current;
      if (!activeOrigin) return;

      const request: google.maps.routes.ComputeRoutesRequest = {
        origin: activeOrigin.location,
        destination: destinationRef.current,
        travelMode,
        fields: ['path', 'distanceMeters', 'durationMillis', 'viewport'],
      };

      activePromise = routesLib.Route.computeRoutes(request);
      inFlightRef.current = { key: requestKey, promise: activePromise };
    }

    onRouteErrorRef.current(null);
    onRouteLoadingRef.current(true);

    activePromise
      .then((response) => {
        if (cancelled) return;
        if (inFlightRef.current?.key === requestKey) {
          inFlightRef.current = null;
        }
        lastFetchedKeyRef.current = requestKey;
        onRouteLoadingRef.current(false);

        const primaryRoute = response?.routes?.[0];
        if (!primaryRoute) {
          onRouteResultRef.current(null);
          onRouteErrorRef.current(
            'Сонгосон байршлаас чиглэл олдсонгүй. Өөр цэг сонгоно уу.'
          );
          return;
        }

        const newPolylines = primaryRoute.createPolylines();
        newPolylines.forEach((polyline: google.maps.Polyline) => {
          polyline.setOptions({
            strokeColor: '#0F9D76',
            strokeWeight: 6,
            strokeOpacity: 0.92,
          });
          polyline.setMap(map);
        });
        polylinesRef.current = newPolylines;

        if (primaryRoute.viewport) {
          map.fitBounds(primaryRoute.viewport, {
            top: 56,
            right: 48,
            bottom: 48,
            left: 48,
          });
        }

        onRouteResultRef.current({
          distanceMeters: primaryRoute.distanceMeters ?? 0,
          durationMillis: primaryRoute.durationMillis ?? 0,
        });
      })
      .catch((err: unknown) => {
        if (cancelled) return;
        if (inFlightRef.current?.key === requestKey) {
          inFlightRef.current = null;
        }
        lastFetchedKeyRef.current = requestKey;
        onRouteLoadingRef.current(false);
        onRouteResultRef.current(null);
        if (isQuotaError(err)) {
          window.dispatchEvent(new CustomEvent('gmp-quota-exceeded'));
        }
        onRouteErrorRef.current('Чиглэл тооцоолоход алдаа гарлаа.');
        console.error('Error computing routes:', err);
      });

    return () => {
      cancelled = true;
    };
  }, [routesLib, map, originKey, destinationKey, travelMode]);

  useEffect(() => {
    return () => {
      polylinesRef.current.forEach((p) => p.setMap(null));
      polylinesRef.current = [];
    };
  }, []);

  return null;
}

interface ClinicMapCanvasProps {
  clinicPlace: ClinicPlaceInfo;
  isDark: boolean;
  origin: OriginSelection | null;
  travelMode: google.maps.TravelModeString;
  onRouteResult: (summary: RouteSummary | null) => void;
  onRouteLoadingChange: (loading: boolean) => void;
  onRouteError: (message: string | null) => void;
}

function ClinicMapCanvas({
  clinicPlace,
  isDark,
  origin,
  travelMode,
  onRouteResult,
  onRouteLoadingChange,
  onRouteError,
}: ClinicMapCanvasProps) {
  const map = useMap();
  const [markerRef, marker] = useAdvancedMarkerRef();
  const [originMarkerRef, originMarker] = useAdvancedMarkerRef();
  const [infoOpen, setInfoOpen] = useState(true);
  const [originInfoOpen, setOriginInfoOpen] = useState(false);

  const handleRecenter = () => {
    if (!map) return;
    map.panTo(clinicPlace.location);
    map.setZoom(16);
    setInfoOpen(true);
  };

  return (
    <div className="relative w-full h-[280px] sm:h-[520px] rounded-2xl overflow-hidden bg-slate-100 dark:bg-[#0E1814] shadow-lg shadow-slate-900/10 dark:shadow-black/45 ring-1 ring-slate-900/6 dark:ring-white/10">
      <GoogleMap
        key={isDark ? 'dark-map' : 'light-map'}
        mapId="DEMO_MAP_ID"
        defaultCenter={clinicPlace.location}
        defaultZoom={16}
        colorScheme={isDark ? ColorScheme.DARK : ColorScheme.LIGHT}
        gestureHandling="greedy"
        mapTypeControl={false}
        streetViewControl={false}
        fullscreenControl={true}
        internalUsageAttributionIds={['gmp_mcp_codeassist_v1_aistudio']}
        className="w-full h-full"
      >
        <AdvancedMarker
          ref={markerRef}
          position={clinicPlace.location}
          title="Таны эмнэлэг"
          onClick={() => setInfoOpen((prev) => !prev)}
        >
          <Pin
            background="#0F9D76"
            borderColor="#0B7D5D"
            glyphColor="#FFFFFF"
            scale={1.25}
          />
        </AdvancedMarker>

        {infoOpen && marker && (
          <InfoWindow
            anchor={marker}
            maxWidth={280}
            onCloseClick={() => setInfoOpen(false)}
          >
            <div className="p-1 text-slate-900 max-w-[240px]">
              <p className="font-bold text-sm text-[#0B7D5D]">Таны эмнэлэг</p>
              <p className="text-xs font-medium text-slate-700 mt-1 leading-relaxed">
                {CLINIC_DISPLAY_ADDRESS}
              </p>
              {clinicPlace.formattedAddress && (
                <p className="text-[11px] text-slate-500 mt-1">
                  {clinicPlace.formattedAddress}
                </p>
              )}
              <p className="text-[11px] font-semibold text-slate-700 mt-1.5 tabular-nums">
                {CLINIC_HOURS} · Утас: {CLINIC_PHONE}
              </p>
            </div>
          </InfoWindow>
        )}

        {origin && (
          <>
            <AdvancedMarker
              ref={originMarkerRef}
              position={origin.location}
              title={origin.label}
              onClick={() => setOriginInfoOpen((prev) => !prev)}
            >
              <Pin
                background="#1E293B"
                borderColor="#0F172A"
                glyphColor="#FFFFFF"
                scale={1.05}
              />
            </AdvancedMarker>

            {originInfoOpen && originMarker && (
              <InfoWindow
                anchor={originMarker}
                maxWidth={220}
                onCloseClick={() => setOriginInfoOpen(false)}
              >
                <div className="p-1 text-slate-900">
                  <p className="text-xs font-bold">Эхлэх цэг</p>
                  <p className="text-xs text-slate-600 mt-0.5">
                    {origin.label}
                  </p>
                </div>
              </InfoWindow>
            )}
          </>
        )}

        <RouteOverlay
          origin={origin}
          destination={clinicPlace.location}
          travelMode={travelMode}
          onRouteResult={onRouteResult}
          onRouteLoadingChange={onRouteLoadingChange}
          onRouteError={onRouteError}
        />
      </GoogleMap>

      <button
        type="button"
        onClick={handleRecenter}
        className="absolute bottom-4 left-4 z-10 inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold rounded-xl bg-white/95 dark:bg-[#131F1B]/95 text-[#1E293B] dark:text-slate-100 shadow-md shadow-slate-900/15 dark:shadow-black/50 ring-1 ring-slate-900/8 dark:ring-white/15 hover:bg-white dark:hover:bg-[#1A2B25] transition-all cursor-pointer"
      >
        <Crosshair
          className="w-3.5 h-3.5 text-[#0F9D76] dark:text-emerald-400"
          aria-hidden="true"
        />
        <span>Эмнэлэг дээр төвлөрүүлэх</span>
      </button>
    </div>
  );
}

interface AddressWorkspaceProps {
  isDark: boolean;
  onStartBooking: () => void;
}

function AddressWorkspace({ isDark, onStartBooking }: AddressWorkspaceProps) {
  const placesLib = useMapsLibrary('places');
  const apiStatus = useApiLoadingStatus();

  const [clinicPlace, setClinicPlace] = useState<ClinicPlaceInfo | null>(null);
  const [clinicError, setClinicError] = useState<string | null>(null);
  const [clinicRetryCount, setClinicRetryCount] = useState(0);

  const lastClinicFetchRef = useRef<string | null>(null);
  const inFlightClinicRef = useRef<{
    key: string;
    promise: Promise<ClinicPlaceInfo | null>;
  } | null>(null);

  useEffect(() => {
    if (!placesLib) return;

    const requestKey = `clinic-location::${clinicRetryCount}`;
    if (lastClinicFetchRef.current === requestKey) return;

    let cancelled = false;

    const resolveClinicPlace = async (): Promise<ClinicPlaceInfo | null> => {
      for (const query of CLINIC_SEARCH_QUERIES) {
        const response = await placesLib.Place.searchByText({
          textQuery: query,
          fields: [
            'displayName',
            'formattedAddress',
            'location',
            'googleMapsURI',
          ],
          language: 'mn',
          region: 'MN',
          maxResultCount: 1,
        });
        const match = response?.places?.[0];
        if (match?.location) {
          return {
            location: {
              lat: match.location.lat(),
              lng: match.location.lng(),
            },
            formattedAddress:
              match.formattedAddress ?? CLINIC_DISPLAY_ADDRESS,
            googleMapsURI: match.googleMapsURI ?? undefined,
          };
        }
      }
      return null;
    };

    let activePromise: Promise<ClinicPlaceInfo | null>;
    if (inFlightClinicRef.current?.key === requestKey) {
      activePromise = inFlightClinicRef.current.promise;
    } else {
      activePromise = resolveClinicPlace();
      inFlightClinicRef.current = { key: requestKey, promise: activePromise };
    }

    setClinicError(null);

    activePromise
      .then((resolved) => {
        if (cancelled) return;
        if (inFlightClinicRef.current?.key === requestKey) {
          inFlightClinicRef.current = null;
        }
        lastClinicFetchRef.current = requestKey;
        if (resolved) {
          setClinicPlace(resolved);
        } else {
          setClinicError(
            'Эмнэлгийн байршлыг Google Maps дээрээс ачаалж чадсангүй.'
          );
        }
      })
      .catch((err: unknown) => {
        if (cancelled) return;
        if (inFlightClinicRef.current?.key === requestKey) {
          inFlightClinicRef.current = null;
        }
        lastClinicFetchRef.current = requestKey;
        if (isQuotaError(err)) {
          window.dispatchEvent(new CustomEvent('gmp-quota-exceeded'));
        }
        setClinicError(
          'Газрын зургийн байршил ачаалахад түр алдаа гарлаа.'
        );
        console.error('Clinic location search failed:', err);
      });

    return () => {
      cancelled = true;
    };
  }, [placesLib, clinicRetryCount]);

  // Route finder state
  const [originQuery, setOriginQuery] = useState('');
  const [selectedOrigin, setSelectedOrigin] = useState<OriginSelection | null>(
    null
  );
  const [travelMode, setTravelMode] =
    useState<google.maps.TravelModeString>('DRIVING');
  const [routeSummary, setRouteSummary] = useState<RouteSummary | null>(null);
  const [routeLoading, setRouteLoading] = useState(false);
  const [routeError, setRouteError] = useState<string | null>(null);
  const [geoLoading, setGeoLoading] = useState(false);
  const [geoError, setGeoError] = useState<string | null>(null);

  const autocompleteOptions = useMemo<
    Partial<google.maps.places.AutocompleteRequest>
  >(
    () => ({
      language: 'mn',
      region: 'MN',
      includedRegionCodes: ['mn'],
      ...(clinicPlace ? { origin: clinicPlace.location } : {}),
    }),
    [clinicPlace]
  );

  const {
    suggestions,
    isLoading: suggestionsLoading,
    error: suggestionsError,
    retry: retrySuggestions,
    resetSession,
  } = useAutocompleteSuggestions(originQuery, autocompleteOptions);

  const handleOriginInput = (event: FormEvent<HTMLInputElement>) => {
    setOriginQuery(event.currentTarget.value);
    setGeoError(null);
  };

  const handleSelectSuggestion = async (
    suggestion: google.maps.places.AutocompleteSuggestion
  ) => {
    if (!placesLib || !suggestion.placePrediction) return;

    const place = suggestion.placePrediction.toPlace();
    const fallbackLabel = suggestion.placePrediction.text.text;

    try {
      await place.fetchFields({
        fields: ['displayName', 'formattedAddress', 'location'],
      });

      if (place.location) {
        setSelectedOrigin({
          label: place.displayName || fallbackLabel,
          location: {
            lat: place.location.lat(),
            lng: place.location.lng(),
          },
        });
        setOriginQuery('');
        setGeoError(null);
        resetSession();
      }
    } catch (err: unknown) {
      if (isQuotaError(err)) {
        window.dispatchEvent(new CustomEvent('gmp-quota-exceeded'));
      }
      setRouteError('Сонгосон байршлын координатыг авч чадсангүй.');
      console.error('Place fetchFields halted:', err);
    }
  };

  const handleUseCurrentLocation = () => {
    if (!navigator.geolocation) {
      setGeoError('Таны хөтөч байршил тодорхойлох үйлдлийг дэмжихгүй байна.');
      return;
    }
    setGeoLoading(true);
    setGeoError(null);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setGeoLoading(false);
        setSelectedOrigin({
          label: 'Миний одоогийн байршил',
          location: {
            lat: pos.coords.latitude,
            lng: pos.coords.longitude,
          },
        });
        setOriginQuery('');
        resetSession();
      },
      () => {
        setGeoLoading(false);
        setGeoError(
          'Байршил авах зөвшөөрөл олгогдоогүй байна. Хаягаа бичиж хайна уу.'
        );
      },
      { enableHighAccuracy: true, timeout: 8000 }
    );
  };

  const handleClearRoute = () => {
    setSelectedOrigin(null);
    setRouteSummary(null);
    setRouteError(null);
    setGeoError(null);
    setOriginQuery('');
    resetSession();
  };

  const externalMapsUrl = clinicPlace
    ? clinicPlace.googleMapsURI ||
      `https://www.google.com/maps/search/?api=1&query=${clinicPlace.location.lat},${clinicPlace.location.lng}`
    : `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
        `${CLINIC_DISPLAY_ADDRESS}, ${CLINIC_CITY_LABEL}`
      )}`;

  const isAuthFailed =
    apiStatus === APILoadingStatus.AUTH_FAILURE ||
    apiStatus === APILoadingStatus.FAILED;

  return (
    <section className="py-4 sm:py-12">
      <div className="max-w-[1200px] mx-auto px-4 sm:px-6">
        <GlideIn
          trigger="mount"
          duration={1.1}
          yOffset={30}
          className="mb-4 sm:mb-8 flex flex-col sm:flex-row sm:items-end justify-between gap-3 sm:gap-4"
        >
          <div>
            <p className="text-xs sm:text-sm font-bold text-[#0B7D5D] dark:text-emerald-400">
              Байршил ба чиглэл
            </p>
            <h1 className="font-display font-bold text-xl sm:text-4xl text-[#1E293B] dark:text-slate-100 mt-0.5 sm:mt-1">
              Таны эмнэлгийн хаяг
            </h1>
            <p className="hidden sm:block text-base text-slate-600 dark:text-slate-300 mt-2 max-w-2xl">
              Эмнэлгийн байршлыг Google Maps дээрээс харж, очих маршрутаа
              шууд тооцоолоорой.
            </p>
          </div>

          <a
            href={externalMapsUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center justify-center gap-2 min-h-[42px] sm:min-h-[48px] px-4 py-2 sm:py-2.5 text-xs sm:text-sm font-semibold rounded-xl bg-white/95 dark:bg-[#172520]/95 text-[#1E293B] dark:text-slate-100 shadow-md shadow-slate-900/8 dark:shadow-black/40 ring-1 ring-slate-900/6 dark:ring-white/10 hover:bg-white dark:hover:bg-[#1E312B] transition-all whitespace-nowrap shrink-0"
          >
            <ExternalLink
              className="w-4 h-4 text-[#0F9D76] dark:text-emerald-400"
              aria-hidden="true"
            />
            <span>Google Maps дээр нээх</span>
          </a>
        </GlideIn>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 sm:gap-6 lg:gap-8 items-start">
          {/* Left Column: Address Info & Route Finder */}
          <div className="lg:col-span-5 space-y-4 sm:space-y-6">
            {/* Clinic Details Card */}
            <GlideIn
              trigger="mount"
              delay={0.14}
              duration={1.1}
              yOffset={32}
              scaleFrom={0.96}
              className="p-4 sm:p-7 rounded-2xl bg-white/94 dark:bg-[#131F1B]/94 backdrop-blur-md shadow-lg shadow-slate-900/6 dark:shadow-black/40 ring-1 ring-slate-900/5 dark:ring-white/10 space-y-4 sm:space-y-5"
            >
              <div className="flex items-start gap-3">
                <div className="w-10 h-10 sm:w-11 sm:h-11 rounded-xl bg-[#E6F7F1] dark:bg-[#0F9D76]/20 text-[#0F9D76] dark:text-emerald-400 flex items-center justify-center shrink-0 shadow-xs">
                  <MapPin className="w-5 h-5" aria-hidden="true" />
                </div>
                <div>
                  <p className="text-xs font-bold text-[#0B7D5D] dark:text-emerald-400">
                    Албан ёсны хаяг
                  </p>
                  <p className="font-display font-bold text-base sm:text-lg text-[#1E293B] dark:text-white mt-0.5 leading-snug">
                    {CLINIC_DISPLAY_ADDRESS}
                  </p>
                  <p className="hidden sm:block text-xs text-slate-500 dark:text-slate-400 mt-1">
                    {clinicPlace?.formattedAddress || CLINIC_CITY_LABEL}
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3 sm:gap-4 pt-3.5 sm:pt-4 border-t border-slate-200/80 dark:border-[#243630]">
                <div className="flex items-start gap-2">
                  <Clock
                    className="w-4 h-4 text-[#0F9D76] dark:text-emerald-400 mt-0.5 shrink-0"
                    aria-hidden="true"
                  />
                  <div>
                    <p className="text-[11px] sm:text-xs font-semibold text-slate-500 dark:text-slate-400">
                      Цагийн хуваарь
                    </p>
                    <p className="text-xs sm:text-sm font-bold text-[#1E293B] dark:text-slate-100 mt-0.5 tabular-nums">
                      {CLINIC_HOURS}
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-2">
                  <Phone
                    className="w-4 h-4 text-[#0F9D76] dark:text-emerald-400 mt-0.5 shrink-0"
                    aria-hidden="true"
                  />
                  <div>
                    <p className="text-[11px] sm:text-xs font-semibold text-slate-500 dark:text-slate-400">
                      Лавлах утас
                    </p>
                    <a
                      href="tel:77002026"
                      className="text-xs sm:text-sm font-bold text-[#1E293B] dark:text-slate-100 hover:text-[#0F9D76] dark:hover:text-emerald-400 mt-0.5 inline-block tabular-nums"
                    >
                      {CLINIC_PHONE}
                    </a>
                  </div>
                </div>
              </div>

              <div className="pt-1 sm:pt-2">
                <button
                  type="button"
                  onClick={onStartBooking}
                  className="w-full min-h-[42px] sm:min-h-[48px] px-4 sm:px-5 py-2.5 sm:py-3 inline-flex items-center justify-center gap-2 text-xs sm:text-sm font-bold text-white bg-gradient-to-br from-[#14B88A] to-[#0B7D5D] hover:from-[#17C997] hover:to-[#0D8E6A] shadow-[0_4px_14px_rgba(15,157,118,0.38)] hover:shadow-[0_6px_18px_rgba(15,157,118,0.48)] rounded-xl transition-all cursor-pointer"
                >
                  <CalendarPlus className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span>Энэ салбарт цаг захиалах</span>
                </button>
              </div>
            </GlideIn>

            {/* Route Calculator Card */}
            <GlideIn
              trigger="mount"
              delay={0.3}
              duration={1.15}
              yOffset={32}
              scaleFrom={0.96}
              className="p-4 sm:p-7 rounded-2xl bg-white/94 dark:bg-[#131F1B]/94 backdrop-blur-md shadow-lg shadow-slate-900/6 dark:shadow-black/40 ring-1 ring-slate-900/5 dark:ring-white/10 space-y-3.5 sm:space-y-4"
            >
              <div className="flex items-center justify-between gap-2">
                <div>
                  <h2 className="font-display font-bold text-base sm:text-lg text-[#1E293B] dark:text-white">
                    Зам ба хугацаа тооцоолох
                  </h2>
                  <p className="hidden sm:block text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                    Хөдлөх байршлаа сонгож эмнэлэг хүрэх чиглэлийг харна уу
                  </p>
                </div>
                {selectedOrigin && (
                  <button
                    type="button"
                    onClick={handleClearRoute}
                    className="inline-flex items-center gap-1 text-xs font-semibold text-slate-600 dark:text-slate-300 hover:text-rose-600 dark:hover:text-rose-400 px-2.5 py-1.5 rounded-lg bg-slate-100 dark:bg-[#1B2B25] transition-colors cursor-pointer shrink-0"
                  >
                    <X className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Цэвэрлэх</span>
                  </button>
                )}
              </div>

              {/* Travel mode toggle */}
              <div className="grid grid-cols-2 gap-2 p-1 rounded-xl bg-slate-100/90 dark:bg-[#0F1915] ring-1 ring-slate-900/5 dark:ring-white/10">
                <button
                  type="button"
                  onClick={() => setTravelMode('DRIVING')}
                  className={`min-h-[40px] px-3 py-1.5 rounded-lg text-xs font-semibold inline-flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
                    travelMode === 'DRIVING'
                      ? 'bg-white dark:bg-[#1A2B25] text-[#0B7D5D] dark:text-emerald-400 shadow-sm'
                      : 'text-slate-600 dark:text-slate-300 hover:text-[#1E293B] dark:hover:text-white'
                  }`}
                >
                  <Car className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span>Автомашинаар</span>
                </button>
                <button
                  type="button"
                  onClick={() => setTravelMode('WALKING')}
                  className={`min-h-[40px] px-3 py-1.5 rounded-lg text-xs font-semibold inline-flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
                    travelMode === 'WALKING'
                      ? 'bg-white dark:bg-[#1A2B25] text-[#0B7D5D] dark:text-emerald-400 shadow-sm'
                      : 'text-slate-600 dark:text-slate-300 hover:text-[#1E293B] dark:hover:text-white'
                  }`}
                >
                  <Footprints className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span>Явган</span>
                </button>
              </div>

              {/* Autocomplete Search Input */}
              <div className="relative">
                <label
                  htmlFor="origin-search-input"
                  className="sr-only"
                >
                  Хөдлөх байршил хайх
                </label>
                <Search
                  className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                  aria-hidden="true"
                />
                <input
                  id="origin-search-input"
                  type="text"
                  value={originQuery}
                  onInput={handleOriginInput}
                  disabled={!clinicPlace}
                  placeholder="Жишээ нь: Сүхбаатарын талбай..."
                  className="w-full min-h-[42px] sm:min-h-[46px] pl-10 pr-4 py-2 text-sm rounded-xl bg-white dark:bg-[#182722] text-[#1E293B] dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 ring-1 ring-slate-200 dark:ring-white/10 focus:outline-none focus:ring-2 focus:ring-[#0F9D76] shadow-xs"
                />
                {suggestionsLoading && (
                  <span className="absolute right-3.5 top-1/2 -translate-y-1/2 text-[11px] text-slate-400">
                    Хайж байна...
                  </span>
                )}
              </div>

              {suggestionsError && (
                <div className="text-xs text-rose-700 dark:text-rose-300 bg-rose-50 dark:bg-rose-950/40 px-3 py-2 rounded-xl flex items-center justify-between gap-2">
                  <span>{suggestionsError}</span>
                  <button
                    type="button"
                    onClick={retrySuggestions}
                    className="font-semibold underline cursor-pointer shrink-0"
                  >
                    Дахин оролдох
                  </button>
                </div>
              )}

              {suggestions.length > 0 && (
                <ul className="rounded-xl bg-white dark:bg-[#182722] ring-1 ring-slate-200 dark:ring-white/10 shadow-lg divide-y divide-slate-100 dark:divide-white/5 overflow-hidden max-h-56 overflow-y-auto">
                  {suggestions.map((suggestion) => {
                    const pred = suggestion.placePrediction;
                    if (!pred) return null;
                    return (
                      <li key={pred.placeId || pred.text.text}>
                        <button
                          type="button"
                          onClick={() => {
                            void handleSelectSuggestion(suggestion);
                          }}
                          className="w-full text-left px-3.5 py-2.5 text-xs sm:text-sm text-[#1E293B] dark:text-slate-100 hover:bg-[#E6F7F1] dark:hover:bg-[#0F9D76]/20 transition-colors flex items-start gap-2.5 cursor-pointer"
                        >
                          <MapPin
                            className="w-4 h-4 text-[#0F9D76] dark:text-emerald-400 mt-0.5 shrink-0"
                            aria-hidden="true"
                          />
                          <span>{pred.text.text}</span>
                        </button>
                      </li>
                    );
                  })}
                </ul>
              )}

              <button
                type="button"
                onClick={handleUseCurrentLocation}
                disabled={!clinicPlace || geoLoading}
                className="w-full min-h-[42px] sm:min-h-[44px] px-4 py-2 text-xs sm:text-sm font-semibold rounded-xl bg-[#E6F7F1] dark:bg-[#0F9D76]/15 text-[#0B7D5D] dark:text-emerald-300 hover:bg-[#D4F2E6] dark:hover:bg-[#0F9D76]/25 transition-all cursor-pointer disabled:opacity-50 inline-flex items-center justify-center gap-2"
              >
                <Navigation className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>
                  {geoLoading
                    ? 'Байршил тодорхойлж байна...'
                    : 'Одоогийн байршлаас зам тооцоолох'}
                </span>
              </button>

              {geoError && (
                <p className="text-xs text-amber-700 dark:text-amber-300 bg-amber-50 dark:bg-amber-950/40 px-3 py-2 rounded-xl">
                  {geoError}
                </p>
              )}

              {selectedOrigin && (
                <div className="p-3.5 sm:p-4 rounded-xl bg-[#E6F7F1]/75 dark:bg-emerald-950/35 ring-1 ring-[#0F9D76]/20 space-y-2">
                  <p className="text-xs font-semibold text-[#0B7D5D] dark:text-emerald-300">
                    Эхлэх цэг: {selectedOrigin.label}
                  </p>
                  {routeLoading ? (
                    <p className="text-sm font-medium text-slate-600 dark:text-slate-300">
                      Чиглэл тооцоолж байна...
                    </p>
                  ) : routeError ? (
                    <p className="text-xs font-medium text-rose-700 dark:text-rose-300">
                      {routeError}
                    </p>
                  ) : routeSummary ? (
                    <div className="flex items-center gap-6 pt-1">
                      <div>
                        <p className="text-[11px] text-slate-500 dark:text-slate-400">
                          Нийт зай
                        </p>
                        <p className="font-display font-bold text-lg text-[#1E293B] dark:text-white tabular-nums">
                          {(routeSummary.distanceMeters / 1000).toFixed(1)} км
                        </p>
                      </div>
                      <div>
                        <p className="text-[11px] text-slate-500 dark:text-slate-400">
                          Зарцуулах хугацаа
                        </p>
                        <p className="font-display font-bold text-lg text-[#0F9D76] dark:text-emerald-400 tabular-nums">
                          ~{Math.max(1, Math.round(routeSummary.durationMillis / 60000))}{' '}
                          мин
                        </p>
                      </div>
                    </div>
                  ) : null}
                </div>
              )}
            </GlideIn>
          </div>

          {/* Right Column: Interactive Google Map */}
          <GlideIn
            trigger="mount"
            delay={0.22}
            duration={1.25}
            yOffset={34}
            scaleFrom={0.95}
            className="lg:col-span-7"
          >
            {isAuthFailed || clinicError ? (
              <div className="h-[280px] sm:h-[520px] rounded-2xl p-5 sm:p-8 flex flex-col items-center justify-center text-center bg-white/94 dark:bg-[#131F1B]/94 backdrop-blur-md shadow-lg shadow-slate-900/6 dark:shadow-black/40 ring-1 ring-slate-900/5 dark:ring-white/10">
                <div className="w-11 h-11 sm:w-12 sm:h-12 rounded-2xl bg-[#E6F7F1] dark:bg-[#0F9D76]/20 text-[#0F9D76] dark:text-emerald-400 flex items-center justify-center mb-3 sm:mb-4">
                  <MapPin className="w-6 h-6" aria-hidden="true" />
                </div>
                <p className="font-display font-bold text-base sm:text-lg text-[#1E293B] dark:text-white">
                  {clinicError || 'Google Maps ачаалахад алдаа гарлаа'}
                </p>
                <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 mt-1.5 max-w-md">
                  {CLINIC_DISPLAY_ADDRESS}, {CLINIC_CITY_LABEL}
                </p>
                <div className="mt-4 sm:mt-5 flex flex-wrap items-center justify-center gap-2.5 sm:gap-3">
                  <button
                    type="button"
                    onClick={() => {
                      lastClinicFetchRef.current = null;
                      setClinicRetryCount((c) => c + 1);
                    }}
                    className="min-h-[42px] sm:min-h-[48px] inline-flex items-center gap-2 px-4 py-2 text-xs sm:text-sm font-semibold rounded-xl bg-gradient-to-br from-[#14B88A] to-[#0B7D5D] hover:from-[#17C997] hover:to-[#0D8E6A] text-white shadow-[0_2px_10px_rgba(15,157,118,0.38)] transition-all cursor-pointer"
                  >
                    <RotateCcw className="w-4 h-4" aria-hidden="true" />
                    <span>Дахин ачаалах</span>
                  </button>
                  <a
                    href={externalMapsUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="min-h-[42px] sm:min-h-[48px] inline-flex items-center gap-2 px-4 py-2 text-xs sm:text-sm font-semibold rounded-xl bg-white dark:bg-[#182722] text-[#1E293B] dark:text-slate-100 ring-1 ring-slate-200 dark:ring-white/10 shadow-sm"
                  >
                    <ExternalLink className="w-4 h-4" aria-hidden="true" />
                    <span>Google Maps дээр нээх</span>
                  </a>
                </div>
              </div>
            ) : !clinicPlace ? (
              <div className="h-[280px] sm:h-[520px] rounded-2xl p-5 sm:p-8 flex flex-col items-center justify-center text-center bg-white/94 dark:bg-[#131F1B]/94 backdrop-blur-md shadow-lg shadow-slate-900/6 dark:shadow-black/40 ring-1 ring-slate-900/5 dark:ring-white/10">
                <div className="w-11 h-11 sm:w-12 sm:h-12 rounded-2xl bg-[#E6F7F1] dark:bg-[#0F9D76]/20 text-[#0F9D76] dark:text-emerald-400 flex items-center justify-center mb-3 sm:mb-4">
                  <MapPin className="w-6 h-6" aria-hidden="true" />
                </div>
                <p className="font-display font-bold text-base sm:text-lg text-[#1E293B] dark:text-white">
                  Google Maps байршлыг ачаалж байна...
                </p>
                <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-1">
                  {CLINIC_DISPLAY_ADDRESS}
                </p>
              </div>
            ) : (
              <ClinicMapCanvas
                clinicPlace={clinicPlace}
                isDark={isDark}
                origin={selectedOrigin}
                travelMode={travelMode}
                onRouteResult={setRouteSummary}
                onRouteLoadingChange={setRouteLoading}
                onRouteError={setRouteError}
              />
            )}
          </GlideIn>
        </div>
      </div>
    </section>
  );
}

export function AddressSection({ isDark, onStartBooking }: AddressSectionProps) {
  const apiKey = import.meta.env.VITE_GOOGLE_MAPS_API_KEY as string | undefined;

  if (!apiKey) {
    return (
      <section className="py-6 sm:py-14">
        <div className="max-w-[1200px] mx-auto px-4 sm:px-6">
          <div className="p-5 sm:p-8 rounded-2xl bg-white/94 dark:bg-[#131F1B]/94 backdrop-blur-md shadow-lg ring-1 ring-slate-900/5 dark:ring-white/10 text-center">
            <h1 className="font-display font-bold text-xl sm:text-2xl text-[#1E293B] dark:text-white">
              Таны эмнэлгийн хаяг
            </h1>
            <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 mt-2">
              {CLINIC_DISPLAY_ADDRESS}, {CLINIC_CITY_LABEL} · Утас:{' '}
              {CLINIC_PHONE}
            </p>
            <p className="hidden sm:block text-xs text-slate-500 dark:text-slate-400 mt-2">
              Google Maps API түлхүүр тохируулагдаагүй тул интерактив газрын зураг түр хаалттай байна.
            </p>
          </div>
        </div>
      </section>
    );
  }

  return (
    <APIProvider
      apiKey={apiKey}
      language="mn"
      region="MN"
      libraries={['marker', 'places', 'routes']}
    >
      <AddressWorkspace isDark={isDark} onStartBooking={onStartBooking} />
    </APIProvider>
  );
}
