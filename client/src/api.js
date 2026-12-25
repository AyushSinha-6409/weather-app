/* Weather API client.
   In dev the Vite proxy forwards /api to the Express server (server/index.js).
   The static GitHub Pages build calls Open-Meteo directly (it allows CORS). */

const DIRECT = typeof window !== "undefined" && window.__WEATHER_DIRECT__ === true;

const GEO_DIRECT =
  (typeof window !== "undefined" && window.__WEATHER_GEO_URL__) ||
  "https://geocoding-api.open-meteo.com/v1/search";
const FORECAST_DIRECT =
  (typeof window !== "undefined" && window.__WEATHER_FORECAST_URL__) ||
  "https://api.open-meteo.com/v1/forecast";

const CURRENT_FIELDS =
  "temperature_2m,relative_humidity_2m,apparent_temperature,is_day,precipitation," +
  "weather_code,cloud_cover,pressure_msl,wind_speed_10m,wind_direction_10m";
const HOURLY_FIELDS = "temperature_2m,weather_code";
const DAILY_FIELDS =
  "weather_code,temperature_2m_max,temperature_2m_min,sunrise,sunset,precipitation_probability_max";

export async function searchPlaces(query) {
  const q = query.trim();
  if (q.length < 2) return [];

  const url = DIRECT
    ? `${GEO_DIRECT}?name=${encodeURIComponent(q)}&count=5&language=en&format=json`
    : `/api/geocode?q=${encodeURIComponent(q)}`;

  const res = await fetch(url);
  if (!res.ok) {
    let msg = "Search failed";
    try {
      const body = await res.json();
      if (body && body.error) msg = body.error;
    } catch (e) {
      /* keep the generic message */
    }
    throw new Error(msg);
  }
  const data = await res.json();
  return data.results || [];
}

export async function getWeather(lat, lon) {
  const url = DIRECT
    ? `${FORECAST_DIRECT}?latitude=${lat}&longitude=${lon}` +
      `&current=${encodeURIComponent(CURRENT_FIELDS)}` +
      `&hourly=${encodeURIComponent(HOURLY_FIELDS)}` +
      `&daily=${encodeURIComponent(DAILY_FIELDS)}` +
      `&timezone=auto&forecast_days=7`
    : `/api/weather?lat=${lat}&lon=${lon}`;

  const res = await fetch(url);
  if (!res.ok) {
    let msg = "Could not load weather";
    try {
      const body = await res.json();
      if (body && body.error) msg = body.error;
    } catch (e) {
      /* keep the generic message */
    }
    throw new Error(msg);
  }
  return res.json();
}

/* WMO weather codes -> label + icon kind + theme class */
export function describe(code) {
  const c = Number(code);
  if (c === 0) return { label: "Clear sky", kind: "sun", theme: "clear" };
  if (c === 1) return { label: "Mainly clear", kind: "sun", theme: "clear" };
  if (c === 2) return { label: "Partly cloudy", kind: "partly", theme: "cloudy" };
  if (c === 3) return { label: "Overcast", kind: "cloud", theme: "cloudy" };
  if (c === 45 || c === 48) return { label: "Fog", kind: "fog", theme: "fog" };
  if (c >= 51 && c <= 57) return { label: "Drizzle", kind: "rain", theme: "rain" };
  if (c >= 61 && c <= 67) return { label: c >= 63 ? "Rain" : "Light rain", kind: "rain", theme: "rain" };
  if (c >= 71 && c <= 77) return { label: "Snow", kind: "snow", theme: "snow" };
  if (c >= 80 && c <= 82) return { label: "Rain showers", kind: "rain", theme: "rain" };
  if (c === 85 || c === 86) return { label: "Snow showers", kind: "snow", theme: "snow" };
  if (c >= 95) return { label: "Thunderstorm", kind: "storm", theme: "storm" };
  return { label: "Weather", kind: "cloud", theme: "cloudy" };
}
