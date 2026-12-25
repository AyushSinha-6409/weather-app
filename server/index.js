import express from "express";
import cors from "cors";

const PORT = Number(process.env.WA_PORT || 4100);

const GEO = "https://geocoding-api.open-meteo.com/v1/search";
const FORECAST = "https://api.open-meteo.com/v1/forecast";

const CURRENT =
  "temperature_2m,relative_humidity_2m,apparent_temperature,is_day,precipitation," +
  "weather_code,cloud_cover,pressure_msl,wind_speed_10m,wind_direction_10m";
const HOURLY = "temperature_2m,weather_code";
const DAILY =
  "weather_code,temperature_2m_max,temperature_2m_min,sunrise,sunset,precipitation_probability_max";

const app = express();
app.use(cors());

app.get("/api/health", (_req, res) => res.json({ ok: true, time: new Date().toISOString() }));

/* City search -> Open-Meteo geocoding (returns name, country, lat, lon) */
app.get("/api/geocode", async (req, res) => {
  const q = String(req.query.q || "").trim();
  if (q.length < 2) return res.status(400).json({ error: "Type at least 2 characters." });

  try {
    const url = `${GEO}?name=${encodeURIComponent(q)}&count=5&language=en&format=json`;
    const r = await fetch(url);
    if (!r.ok) return res.status(502).json({ error: `Geocoding failed (${r.status}).` });
    const data = await r.json();
    const results = (data.results || []).map((p) => ({
      id: p.id,
      name: p.name,
      country: p.country || "",
      admin1: p.admin1 || "",
      latitude: p.latitude,
      longitude: p.longitude,
      timezone: p.timezone || "",
    }));
    res.json({ results });
  } catch (err) {
    res.status(502).json({ error: "Could not reach the weather service." });
  }
});

/* Current weather + hourly + 7-day forecast for a point */
app.get("/api/weather", async (req, res) => {
  const lat = Number(req.query.lat);
  const lon = Number(req.query.lon);
  if (!Number.isFinite(lat) || !Number.isFinite(lon) || Math.abs(lat) > 90 || Math.abs(lon) > 180) {
    return res.status(400).json({ error: "Valid lat and lon are required." });
  }

  try {
    const params = new URLSearchParams({
      latitude: String(lat),
      longitude: String(lon),
      current: CURRENT,
      hourly: HOURLY,
      daily: DAILY,
      timezone: "auto",
      forecast_days: "7",
    });
    const r = await fetch(`${FORECAST}?${params}`);
    if (!r.ok) return res.status(502).json({ error: `Weather service failed (${r.status}).` });
    const data = await r.json();
    res.json({
      timezone: data.timezone,
      current: data.current,
      hourly: data.hourly,
      daily: data.daily,
    });
  } catch (err) {
    res.status(502).json({ error: "Could not reach the weather service." });
  }
});

app.listen(PORT, () => console.log(`Weather API on http://localhost:${PORT}`));
