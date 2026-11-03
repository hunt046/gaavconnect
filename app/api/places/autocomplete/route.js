import { apiError, apiSuccess } from "@/lib/api/response";
import { connectDB } from "@/lib/db";
import { enforceGeocoderRateLimit } from "@/lib/auth/rate-limit";
import { getCache, setCache, CACHE_TTL } from "@/lib/cache/redis";
import Location from "@/models/Location";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const PHOTON_URL = "https://photon.komoot.io/api/";
const MAX_QUERY_LENGTH = 120;
const RESULT_LIMIT = 6;

// In-memory cache for blazing fast sub-millisecond autocomplete
const inMemoryGeoCache = new Map();
const MAX_CACHE_ENTRIES = 500;

// Curated high-priority local Maharashtra / Nashik / Western Ghats localities for instant 0ms responses
const LOCAL_CORE_PLACES = [
  { name: "Ghoti", city: "Ghoti", area: "Ghoti Budruk", district: "Nashik", state: "Maharashtra", lat: 19.7214, lon: 73.6492, label: "Ghoti, Igatpuri Taluka, Nashik District, Maharashtra, India" },
  { name: "Ghoti Phata", city: "Ghoti", area: "Ghoti Phata Junction", district: "Nashik", state: "Maharashtra", lat: 19.7280, lon: 73.6190, label: "Ghoti Phata, NH-160 Highway Junction, Nashik, Maharashtra, India" },
  { name: "Ghoti Bypass", city: "Ghoti", area: "Ghoti Bypass", district: "Nashik", state: "Maharashtra", lat: 19.7250, lon: 73.6300, label: "Ghoti Bypass, NH-160, Igatpuri Taluka, Maharashtra, India" },
  { name: "Igatpuri", city: "Igatpuri", area: "Central Igatpuri", district: "Nashik", state: "Maharashtra", lat: 19.6967, lon: 73.5636, label: "Igatpuri, Nashik District, Maharashtra, India" },
  { name: "Talegaon", city: "Igatpuri", area: "Talegaon Budruk", district: "Nashik", state: "Maharashtra", lat: 19.7042, lon: 73.5786, label: "Talegaon, NH-160 Mumbai-Nashik Highway, Igatpuri, Maharashtra, India" },
  { name: "Bortembhe", city: "Igatpuri", area: "Bortembhe Phata", district: "Nashik", state: "Maharashtra", lat: 19.7125, lon: 73.5510, label: "Bortembhe, Igatpuri Taluka, Nashik District, Maharashtra, India" },
  { name: "Takeghoti", city: "Igatpuri", area: "Takeghoti", district: "Nashik", state: "Maharashtra", lat: 19.7180, lon: 73.5750, label: "Takeghoti, Ghoti-Igatpuri Road, Nashik, Maharashtra, India" },
  { name: "Gonde", city: "Igatpuri", area: "Gonde MIDC", district: "Nashik", state: "Maharashtra", lat: 19.7950, lon: 73.6520, label: "Gonde, NH-160 Industrial Area, Igatpuri, Maharashtra, India" },
  { name: "Gonde Dumala", city: "Igatpuri", area: "Gonde Dumala", district: "Nashik", state: "Maharashtra", lat: 19.7985, lon: 73.6572, label: "Gonde Dumala, Mumbai-Nashik Highway, Nashik, Maharashtra, India" },
  { name: "Wadivarhe", city: "Igatpuri", area: "Wadivarhe", district: "Nashik", state: "Maharashtra", lat: 19.8350, lon: 73.6820, label: "Wadivarhe, Mumbai-Nashik Highway, Nashik District, Maharashtra, India" },
  { name: "Bhandardara", city: "Akole", area: "Bhandardara Lake", district: "Ahmednagar", state: "Maharashtra", lat: 19.5373, lon: 73.7628, label: "Bhandardara, Arthur Lake & MTDC, Maharashtra, India" },
  { name: "Kasara", city: "Shahapur", area: "Kasara", district: "Thane", state: "Maharashtra", lat: 19.6465, lon: 73.4831, label: "Kasara, Mumbai-Nashik Highway, Thane District, Maharashtra, India" },
  { name: "Kasara Ghat", city: "Igatpuri", area: "Thul Ghat", district: "Nashik", state: "Maharashtra", lat: 19.6700, lon: 73.5100, label: "Kasara Ghat (Thul Ghat), NH-160 Mountain Pass, Maharashtra, India" },
  { name: "Bhavali Dam", city: "Igatpuri", area: "Bhavali", district: "Nashik", state: "Maharashtra", lat: 19.6750, lon: 73.6000, label: "Bhavali Dam & Waterfall, Igatpuri, Maharashtra, India" },
  { name: "Vaitarna Lake", city: "Igatpuri", area: "Upper Vaitarna", district: "Nashik", state: "Maharashtra", lat: 19.7700, lon: 73.4900, label: "Vaitarna Lake & Dam, Zarwad, Igatpuri, Maharashtra, India" },
  { name: "Kalsubai Peak", city: "Bari", area: "Kalsubai Harishchandragad", district: "Ahmednagar", state: "Maharashtra", lat: 19.6010, lon: 73.7110, label: "Kalsubai Peak (Highest Point of Maharashtra), Bari, Maharashtra, India" },
  { name: "Trimbakeshwar", city: "Trimbakeshwar", area: "Jyotirlinga Temple Town", district: "Nashik", state: "Maharashtra", lat: 19.9324, lon: 73.5306, label: "Trimbakeshwar Jyotirlinga, Nashik District, Maharashtra, India" },
  { name: "Nashik", city: "Nashik", area: "Nashik City", district: "Nashik", state: "Maharashtra", lat: 19.9975, lon: 73.7898, label: "Nashik, Maharashtra, India" },
  { name: "Sinnar", city: "Sinnar", area: "Sinnar MIDC", district: "Nashik", state: "Maharashtra", lat: 19.8475, lon: 73.9961, label: "Sinnar, Nashik District, Maharashtra, India" },
  { name: "Shirdi", city: "Rahata", area: "Shirdi Saibaba Temple", district: "Ahmednagar", state: "Maharashtra", lat: 19.7667, lon: 74.4767, label: "Shirdi, Ahmednagar District, Maharashtra, India" },
  { name: "Mumbai", city: "Mumbai", area: "Greater Mumbai", district: "Mumbai", state: "Maharashtra", lat: 18.9220, lon: 72.8346, label: "Mumbai, Maharashtra, India" },
  { name: "Thane", city: "Thane", area: "Thane City", district: "Thane", state: "Maharashtra", lat: 19.2183, lon: 72.9781, label: "Thane, Maharashtra, India" },
  { name: "Kalyan", city: "Kalyan", area: "Kalyan-Dombivli", district: "Thane", state: "Maharashtra", lat: 19.2437, lon: 73.1355, label: "Kalyan, Thane District, Maharashtra, India" },
  { name: "Navi Mumbai", city: "Navi Mumbai", area: "Navi Mumbai", district: "Thane", state: "Maharashtra", lat: 19.0330, lon: 73.0297, label: "Navi Mumbai, Maharashtra, India" },
  { name: "Pune", city: "Pune", area: "Pune City", district: "Pune", state: "Maharashtra", lat: 18.5204, lon: 73.8567, label: "Pune, Maharashtra, India" },
  { name: "Chhatrapati Sambhajinagar", city: "Chhatrapati Sambhajinagar", area: "Aurangabad Region", district: "Chhatrapati Sambhajinagar", state: "Maharashtra", lat: 19.8762, lon: 75.3433, label: "Chhatrapati Sambhajinagar (Aurangabad), Maharashtra, India" }
];

function clean(value) {
  return typeof value === "string" ? value.trim() : "";
}

function normalizeLocalPlace(item, query) {
  const placeId = `local-${item.name.toLowerCase().replace(/[^a-z0-9]+/g, "-")}`;
  const description = item.label || `${item.name}, ${item.district}, Maharashtra, India`;
  const secondary = [item.area, item.city, item.district, item.state].filter(Boolean).filter((v, i, a) => a.indexOf(v) === i && v !== item.name).join(", ");

  return {
    placeId,
    description,
    mainText: item.name,
    secondaryText: secondary || "Maharashtra, India",
    place: {
      placeId,
      name: item.name,
      description,
      formattedAddress: description,
      latitude: item.lat,
      longitude: item.lon,
      address: {
        area: item.area,
        city: item.city,
        district: item.district,
        state: item.state,
        country: "India"
      },
      source: "gaavconnect-local",
      searchText: item.name
    }
  };
}

function normalizeFeature(feature) {
  const properties = feature?.properties || {};
  const coordinates = feature?.geometry?.coordinates;
  const longitude = Number(coordinates?.[0]);
  const latitude = Number(coordinates?.[1]);
  if (!Number.isFinite(latitude) || !Number.isFinite(longitude) || latitude < -90 || latitude > 90 || longitude < -180 || longitude > 180) return null;

  const name = clean(properties.name);
  const city = clean(properties.city || properties.town || properties.village || properties.municipality);
  const area = clean(properties.suburb || properties.neighbourhood || properties.locality);
  const district = clean(properties.district || properties.county);
  const state = clean(properties.state);
  const country = clean(properties.country) || "India";
  const postalCode = clean(properties.postcode);
  const description = [name || city || area || district || state, city, district, state, country]
    .filter(Boolean).filter((value, index, values) => values.indexOf(value) === index).join(", ");
  if (!description) return null;

  const placeId = properties.osm_id ? String(properties.osm_type || "osm") + "-" + properties.osm_id : description;
  return {
    placeId, description,
    mainText: name || city || area || district || state || description,
    secondaryText: [area, city, district, state, country].filter(Boolean)
      .filter((value, index, values) => values.indexOf(value) === index && value !== (name || city)).join(", "),
    place: {
      placeId, name: name || city || area || district || description, description,
      formattedAddress: description, latitude, longitude,
      address: { area, city, district, state, country, postalCode },
      source: "openstreetmap", osmType: clean(properties.osm_type), osmId: properties.osm_id ?? null,
      searchText: name || city || area || district || description,
    },
  };
}

export async function GET(request) {
  const { searchParams } = new URL(request.url);
  const rawQuery = clean(searchParams.get("q")).replace(/\s+/g, " ");
  if (rawQuery.length < 2) return apiSuccess({ suggestions: [] });
  if (rawQuery.length > MAX_QUERY_LENGTH) return apiError("Location search must be 120 characters or fewer.", 400);

  const queryKey = rawQuery.toLowerCase();

  // 1. Check ultra-fast in-memory cache first (< 0.5ms)
  if (inMemoryGeoCache.has(queryKey)) {
    const cachedItem = inMemoryGeoCache.get(queryKey);
    if (Date.now() - cachedItem.timestamp < 3600000) { // 1 hour memory TTL
      return apiSuccess(cachedItem.data, 200, { "X-Cache": "MEM-HIT" });
    }
    inMemoryGeoCache.delete(queryKey);
  }

  // 2. Check Redis / KV cache
  const cacheKey = `geo:ac:${queryKey}`;
  const cached = await getCache(cacheKey);
  if (cached) {
    if (inMemoryGeoCache.size < MAX_CACHE_ENTRIES) {
      inMemoryGeoCache.set(queryKey, { data: cached, timestamp: Date.now() });
    }
    return apiSuccess(cached, 200, { "X-Cache": "REDIS-HIT" });
  }

  try {
    const qLower = queryKey;
    const localMatches = [];

    // 3. Instant local matching against LOCAL_CORE_PLACES (0ms latency!)
    for (const place of LOCAL_CORE_PLACES) {
      const pName = place.name.toLowerCase();
      const pCity = place.city.toLowerCase();
      const pArea = (place.area || "").toLowerCase();
      const pDistrict = place.district.toLowerCase();

      if (pName.startsWith(qLower) || pCity.startsWith(qLower) || pArea.startsWith(qLower)) {
        localMatches.push(normalizeLocalPlace(place, rawQuery));
      } else if (pName.includes(qLower) || pCity.includes(qLower) || pDistrict.includes(qLower)) {
        localMatches.push(normalizeLocalPlace(place, rawQuery));
      }
      if (localMatches.length >= RESULT_LIMIT) break;
    }

    // If we have enough high-confidence local matches, return IMMEDIATELY!
    if (localMatches.length >= 3) {
      const responseData = { suggestions: localMatches, attribution: "GaavConnect Verified Local Directory" };
      if (inMemoryGeoCache.size < MAX_CACHE_ENTRIES) {
        inMemoryGeoCache.set(queryKey, { data: responseData, timestamp: Date.now() });
      }
      setCache(cacheKey, responseData, CACHE_TTL.GEO).catch(() => {});
      return apiSuccess(responseData, 200, { "X-Cache": "LOCAL-FAST" });
    }

    // 4. Also check active database Location records
    try {
      await connectDB();
      const dbLocations = await Location.find({
        status: "active",
        name: new RegExp(`^${rawQuery}`, "i")
      }).limit(RESULT_LIMIT).lean().exec();

      for (const loc of dbLocations) {
        const already = localMatches.some(m => m.mainText.toLowerCase() === loc.name.toLowerCase());
        if (!already) {
          const lat = loc.coordinates?.latitude || 19.7214;
          const lon = loc.coordinates?.longitude || 73.6492;
          localMatches.push({
            placeId: `db-loc-${loc.slug}`,
            description: `${loc.name}, ${loc.address?.district || "Nashik"}, Maharashtra, India`,
            mainText: loc.name,
            secondaryText: `${loc.address?.district || "Nashik"}, Maharashtra, India`,
            place: {
              placeId: `db-loc-${loc.slug}`,
              name: loc.name,
              description: `${loc.name}, ${loc.address?.district || "Nashik"}, Maharashtra, India`,
              formattedAddress: `${loc.name}, ${loc.address?.district || "Nashik"}, Maharashtra, India`,
              latitude: lat,
              longitude: lon,
              address: { city: loc.name, district: loc.address?.district || "Nashik", state: "Maharashtra", country: "India" },
              source: "gaavconnect-db",
              searchText: loc.name
            }
          });
        }
      }
    } catch {
      // Non-fatal if DB is briefly slow
    }

    if (localMatches.length >= RESULT_LIMIT) {
      const responseData = { suggestions: localMatches.slice(0, RESULT_LIMIT), attribution: "GaavConnect Verified Local Directory" };
      if (inMemoryGeoCache.size < MAX_CACHE_ENTRIES) {
        inMemoryGeoCache.set(queryKey, { data: responseData, timestamp: Date.now() });
      }
      setCache(cacheKey, responseData, CACHE_TTL.GEO).catch(() => {});
      return apiSuccess(responseData, 200, { "X-Cache": "DB-FAST" });
    }

    // 5. Query external Photon as fallback with a snappy 1800ms timeout
    const rateLimit = await enforceGeocoderRateLimit(request);
    if (rateLimit.limited) {
      if (localMatches.length > 0) {
        return apiSuccess({ suggestions: localMatches, attribution: "GaavConnect Local Directory" });
      }
      return apiError("Too many location searches. Please wait a few minutes and try again.", 429);
    }

    const url = new URL(PHOTON_URL);
    url.searchParams.set("q", rawQuery);
    url.searchParams.set("limit", String(RESULT_LIMIT));
    url.searchParams.set("lang", "en");
    url.searchParams.set("countrycode", "IN");
    url.searchParams.set("lat", "19.9975");
    url.searchParams.set("lon", "73.7898");

    try {
      const response = await fetch(url, {
        headers: { Accept: "application/json", "User-Agent": "GaavConnect/1.0 (local business discovery)" },
        signal: AbortSignal.timeout(1800), // snappy timeout
      });

      if (response.ok) {
        const body = await response.json();
        const osmSuggestions = (Array.isArray(body.features) ? body.features : []).map(normalizeFeature).filter(Boolean);
        
        // Merge local matches first, then external OSM results
        const combined = [...localMatches];
        for (const osm of osmSuggestions) {
          const exists = combined.some(c => c.mainText.toLowerCase() === osm.mainText.toLowerCase());
          if (!exists) combined.push(osm);
          if (combined.length >= RESULT_LIMIT) break;
        }

        const responseData = { suggestions: combined, attribution: "© OpenStreetMap contributors & GaavConnect" };
        if (inMemoryGeoCache.size < MAX_CACHE_ENTRIES) {
          inMemoryGeoCache.set(queryKey, { data: responseData, timestamp: Date.now() });
        }
        setCache(cacheKey, responseData, CACHE_TTL.GEO).catch(() => {});
        return apiSuccess(responseData, 200, { "X-Cache": "MISS" });
      }
    } catch {
      // Fallback gracefully to whatever local matches we have
    }

    const fallbackData = { suggestions: localMatches, attribution: "GaavConnect Local Directory" };
    return apiSuccess(fallbackData, 200, { "X-Cache": "LOCAL-FALLBACK" });
  } catch (error) {
    console.error("[LOCATION AUTOCOMPLETE] Request failed:", error.name || "unknown error");
    return apiSuccess({ suggestions: [] });
  }
}
