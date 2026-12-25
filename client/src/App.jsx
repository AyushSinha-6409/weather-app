import { useEffect, useRef, useState } from "react";
import { describe, getWeather, searchPlaces } from "./api.js";

const STORE_KEY = "weather_saved";

const POPULAR = [
  { name: "Bhopal", country: "India", admin1: "Madhya Pradesh", latitude: 23.2547, longitude: 77.4029 },
  { name: "Delhi", country: "India", admin1: "Delhi", latitude: 28.6519, longitude: 77.2315 },
  { name: "Mumbai", country: "India", admin1: "Maharashtra", latitude: 19.0728, longitude: 72.8826 },
  { name: "Bengaluru", country: "India", admin1: "Karnataka", latitude: 12.9719, longitude: 77.5937 },
  { name: "London", country: "United Kingdom", admin1: "England", latitude: 51.5085, longitude: -0.1257 },
  { name: "Tokyo", country: "Japan", admin1: "Tokyo", latitude: 35.6895, longitude: 139.6917 },
];

const QUOTES = [
  "No such thing as bad weather, only the wrong clothes.",
  "Sunshine is delicious, rain is refreshing, wind braces us up.",
  "Climate is what we expect, weather is what we get.",
  "Every storm runs out of rain.",
  "Some people feel the rain. Others just get wet.",
];

function WeatherIcon({ kind = "cloud", size = 48 }) {
  const common = { width: size, height: size, viewBox: "0 0 64 64", "aria-hidden": true };
  const sun = (
    <>
      <circle cx="32" cy="32" r="11" fill="#fbbf24" />
      {[0, 45, 90, 135, 180, 225, 270, 315].map((deg) => (
        <line
          key={deg}
          x1="32"
          y1="10"
          x2="32"
          y2="17"
          stroke="#fbbf24"
          strokeWidth="3.5"
          strokeLinecap="round"
          transform={`rotate(${deg} 32 32)`}
        />
      ))}
    </>
  );
  const cloud = <path d="M18 46h28a9 9 0 0 0 0-18 13 13 0 0 0-25-3 10 10 0 0 0-3 21z" fill="#e2e8f0" />;

  if (kind === "sun") return <svg {...common}>{sun}</svg>;
  if (kind === "partly")
    return (
      <svg {...common}>
        <circle cx="24" cy="24" r="9" fill="#fbbf24" />
        {[0, 60, 120, 180, 240, 300].map((deg) => (
          <line key={deg} x1="24" y1="6" x2="24" y2="11" stroke="#fbbf24" strokeWidth="3" strokeLinecap="round" transform={`rotate(${deg} 24 24)`} />
        ))}
        <path d="M22 50h24a8 8 0 0 0 0-16 12 12 0 0 0-23-3 10 10 0 0 0-1 19z" fill="#e2e8f0" />
      </svg>
    );
  if (kind === "rain")
    return (
      <svg {...common}>
        {cloud}
        <line x1="24" y1="49" x2="21" y2="57" stroke="#38bdf8" strokeWidth="3" strokeLinecap="round" />
        <line x1="33" y1="49" x2="30" y2="57" stroke="#38bdf8" strokeWidth="3" strokeLinecap="round" />
        <line x1="42" y1="49" x2="39" y2="57" stroke="#38bdf8" strokeWidth="3" strokeLinecap="round" />
      </svg>
    );
  if (kind === "snow")
    return (
      <svg {...common}>
        {cloud}
        <circle cx="24" cy="53" r="2.4" fill="#93c5fd" />
        <circle cx="33" cy="56" r="2.4" fill="#93c5fd" />
        <circle cx="42" cy="53" r="2.4" fill="#93c5fd" />
      </svg>
    );
  if (kind === "storm")
    return (
      <svg {...common}>
        {cloud}
        <path d="M34 46l-8 11h6l-2 8 9-12h-6l1-7z" fill="#facc15" />
      </svg>
    );
  if (kind === "fog")
    return (
      <svg {...common}>
        <line x1="14" y1="24" x2="50" y2="24" stroke="#cbd5e1" strokeWidth="4" strokeLinecap="round" />
        <line x1="20" y1="34" x2="54" y2="34" stroke="#cbd5e1" strokeWidth="4" strokeLinecap="round" />
        <line x1="14" y1="44" x2="46" y2="44" stroke="#cbd5e1" strokeWidth="4" strokeLinecap="round" />
      </svg>
    );
  return <svg {...common}>{cloud}</svg>;
}

function Landing({ onStart }) {
  const [qi, setQi] = useState(0);
  useEffect(() => {
    const id = setInterval(() => setQi((i) => (i + 1) % QUOTES.length), 4200);
    return () => clearInterval(id);
  }, []);

  return (
    <div className="landing">
      <div className="sky-bg" aria-hidden="true">
        <span className="sun-glow" />
        <span className="cloud c1" />
        <span className="cloud c2" />
        <span className="cloud c3" />
      </div>

      <nav className="landing-nav">
        <span className="brand">
          <WeatherIcon kind="partly" size={30} />
          Weather App
        </span>
        <button className="btn ghost" onClick={onStart}>
          Open the app
        </button>
      </nav>

      <section className="hero">
        <p className="hero-kicker">REST API · JSON · async JavaScript</p>
        <h1>
          Any city.
          <br />
          <span className="grad">Live weather.</span>
        </h1>
        <p className="hero-sub">
          Type a city name and see the current weather, the next 24 hours and a 7-day outlook — pulled live from
          the Open-Meteo API.
        </p>
        <div className="hero-cta">
          <button className="btn primary big" onClick={onStart}>
            Search a city
          </button>
        </div>
        <p className="quote-rotator" aria-live="polite">
          <span key={qi} className="quote-text">
            “{QUOTES[qi]}”
          </span>
        </p>
      </section>

      <section className="features">
        <div className="feature">
          <WeatherIcon kind="sun" size={40} />
          <h3>Current conditions</h3>
          <p>Temperature, feels-like, humidity, wind, pressure and cloud cover.</p>
        </div>
        <div className="feature">
          <WeatherIcon kind="rain" size={40} />
          <h3>Next 24 hours</h3>
          <p>An hourly strip with temperature and weather for every hour ahead.</p>
        </div>
        <div className="feature">
          <WeatherIcon kind="partly" size={40} />
          <h3>7-day outlook</h3>
          <p>Daily highs and lows, rain chance, sunrise and sunset.</p>
        </div>
      </section>

      <footer className="landing-footer">Weather App v1.0 · build 2026-12-25</footer>
    </div>
  );
}

function SearchBox({ onPick }) {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState([]);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");
  const boxRef = useRef(null);

  async function submit(e) {
    e.preventDefault();
    const q = query.trim();
    if (q.length < 2) {
      setErr("Type at least 2 characters.");
      return;
    }
    setBusy(true);
    setErr("");
    try {
      const list = await searchPlaces(q);
      setResults(list);
      if (list.length === 0) {
        setErr("No city found — check the spelling.");
      } else if (list.length === 1) {
        onPick(list[0]);
        setQuery("");
        setResults([]);
      }
    } catch (e2) {
      setResults([]);
      setErr(e2.message || "Search failed.");
    } finally {
      setBusy(false);
    }
  }

  useEffect(() => {
    const q = query.trim();
    if (q.length < 2) {
      setResults([]);
      setErr("");
      return;
    }
    setBusy(true);
    const id = setTimeout(async () => {
      try {
        const list = await searchPlaces(q);
        setResults(list);
        setErr(list.length === 0 ? "No city found — check the spelling." : "");
      } catch (e) {
        setResults([]);
        setErr(e.message || "Search failed.");
      } finally {
        setBusy(false);
      }
    }, 350);
    return () => clearTimeout(id);
  }, [query]);

  useEffect(() => {
    const onClick = (e) => {
      if (boxRef.current && !boxRef.current.contains(e.target)) setResults([]);
    };
    document.addEventListener("mousedown", onClick);
    return () => document.removeEventListener("mousedown", onClick);
  }, []);

  return (
    <form className="search-box" ref={boxRef} onSubmit={submit}>
      <input
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        placeholder="Search a city — e.g. Bhopal"
        aria-label="Search a city"
      />
      <button type="submit" className="search-btn" aria-label="Search">
        Search
      </button>
      {busy && <span className="search-spinner" aria-label="Searching" />}

      {results.length > 0 && (
        <ul className="suggestions">
          {results.map((r) => (
            <li key={`${r.id}-${r.latitude}`}>
              <button
                type="button"
                onClick={() => {
                  onPick(r);
                  setQuery("");
                  setResults([]);
                }}
              >
                <strong>{r.name}</strong>
                <span className="muted small">
                  {[r.admin1, r.country].filter(Boolean).join(", ")}
                </span>
              </button>
            </li>
          ))}
        </ul>
      )}
      {err && <div className="search-err small">{err}</div>}
    </form>
  );
}

const toF = (c) => (c * 9) / 5 + 32;

function fmtTemp(c, unit) {
  const v = unit === "c" ? c : toF(c);
  return `${Math.round(v)}°`;
}

function dayName(dateStr) {
  const d = new Date(dateStr + "T12:00:00");
  return d.toLocaleDateString("en-IN", { weekday: "short" });
}

export default function App() {
  const [view, setView] = useState("landing");
  const [place, setPlace] = useState(null);
  const [weather, setWeather] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [unit, setUnit] = useState("c");
  const [saved, setSaved] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem(STORE_KEY) || "[]");
    } catch {
      return [];
    }
  });

  useEffect(() => {
    localStorage.setItem(STORE_KEY, JSON.stringify(saved));
  }, [saved]);

  async function loadWeather(p) {
    setLoading(true);
    setError("");
    try {
      const w = await getWeather(p.latitude, p.longitude);
      setWeather(w);
    } catch (e) {
      setWeather(null);
      setError(e.message || "Could not load weather.");
    } finally {
      setLoading(false);
    }
  }

  function pickPlace(p) {
    setPlace(p);
    setView("app");
    loadWeather(p);
  }

  function isSaved(p) {
    return saved.some((s) => Math.abs(s.latitude - p.latitude) < 0.01 && Math.abs(s.longitude - p.longitude) < 0.01);
  }

  function toggleSaved() {
    if (!place) return;
    if (isSaved(place)) {
      setSaved(saved.filter((s) => !(Math.abs(s.latitude - place.latitude) < 0.01 && Math.abs(s.longitude - place.longitude) < 0.01)));
    } else {
      setSaved([...saved, place]);
    }
  }

  if (view === "landing") return <Landing onStart={() => setView("app")} />;

  const cur = weather?.current;
  const desc = cur ? describe(cur.weather_code) : null;
  const today = weather?.daily ? {
    max: weather.daily.temperature_2m_max?.[0],
    min: weather.daily.temperature_2m_min?.[0],
    sunrise: weather.daily.sunrise?.[0],
    sunset: weather.daily.sunset?.[0],
    rain: weather.daily.precipitation_probability_max?.[0],
  } : null;

  // next 24 hourly entries starting at the current hour
  let hourly = [];
  if (weather?.hourly?.time) {
    const idx = Math.max(0, weather.hourly.time.findIndex((t) => t >= weather.current.time.slice(0, 13)));
    const start = idx === -1 ? 0 : idx;
    hourly = weather.hourly.time.slice(start, start + 24).map((t, i) => ({
      time: t,
      temp: weather.hourly.temperature_2m[start + i],
      code: weather.hourly.weather_code[start + i],
    }));
  }

  return (
    <div className="app">
      <header className="topbar">
        <button className="btn link brand-btn" onClick={() => setView("landing")}>
          <WeatherIcon kind="partly" size={26} />
          Weather App
        </button>
        <SearchBox onPick={pickPlace} />
        <div className="unit-toggle" role="group" aria-label="Temperature unit">
          <button className={unit === "c" ? "on" : ""} onClick={() => setUnit("c")}>°C</button>
          <button className={unit === "f" ? "on" : ""} onClick={() => setUnit("f")}>°F</button>
        </div>
      </header>

      <div className="popular-row">
        <span className="muted small">Popular:</span>
        {POPULAR.map((p) => (
          <button key={p.name} className="chip-btn" onClick={() => pickPlace(p)}>
            {p.name}
          </button>
        ))}
      </div>

      {saved.length > 0 && (
        <div className="saved-row">
          <span className="muted small">Saved:</span>
          {saved.map((s) => (
            <button key={`${s.name}-${s.latitude}`} className="chip-btn" onClick={() => pickPlace(s)}>
              {s.name}
            </button>
          ))}
        </div>
      )}

      {!place && (
        <section className="empty">
          <h2>Search for a city to see its weather</h2>
          <p className="muted">Or try one of these:</p>
          <div className="popular">
            {POPULAR.map((p) => (
              <button key={p.name} className="chip-btn big" onClick={() => pickPlace(p)}>
                {p.name}
              </button>
            ))}
          </div>
        </section>
      )}

      {place && loading && (
        <div className="card skeleton" aria-label="Loading weather">
          <div className="sk-line sk-title" />
          <div className="sk-line sk-temp" />
          <div className="sk-line sk-sub" />
          <div className="sk-row">
            {Array.from({ length: 6 }).map((_, i) => (
              <span className="sk-box" key={i} />
            ))}
          </div>
        </div>
      )}

      {place && error && !loading && (
        <div className="card error-card">
          <strong>Could not load the weather.</strong>
          <p className="small">{error}</p>
          <button className="btn primary" onClick={() => loadWeather(place)}>Try again</button>
        </div>
      )}

      {place && weather && !loading && !error && (
        <>
          <section className={`card current ${desc.theme}`}>
            <div className="current-top">
              <div>
                <p className="place-name">
                  {place.name}
                  <span className="muted small">
                    {" "}{[place.admin1, place.country].filter(Boolean).join(", ")}
                  </span>
                </p>
                <div className="temp-big">{fmtTemp(cur.temperature_2m, unit)}</div>
                <p className="condition">
                  <WeatherIcon kind={desc.kind} size={34} /> {desc.label}
                </p>
                <p className="muted small">
                  Feels like {fmtTemp(cur.apparent_temperature, unit)} · High {fmtTemp(today.max, unit)} · Low{" "}
                  {fmtTemp(today.min, unit)}
                </p>
              </div>
              <button className="btn ghost" onClick={toggleSaved}>
                {isSaved(place) ? "★ Saved" : "☆ Save city"}
              </button>
            </div>

            <div className="details">
              <div><span>{cur.relative_humidity_2m}%</span><small>humidity</small></div>
              <div><span>{Math.round(cur.wind_speed_10m)} km/h</span><small>wind</small></div>
              <div><span>{Math.round(cur.pressure_msl)} hPa</span><small>pressure</small></div>
              <div><span>{cur.cloud_cover}%</span><small>cloud</small></div>
              <div><span>{cur.precipitation} mm</span><small>rain</small></div>
              <div><span>{today.rain ?? 0}%</span><small>rain chance</small></div>
            </div>
          </section>

          <section className="card">
            <h2>Next 24 hours</h2>
            <div className="hourly">
              {hourly.map((h) => (
                <div className="hour" key={h.time}>
                  <span className="small muted">{h.time.slice(11, 16)}</span>
                  <WeatherIcon kind={describe(h.code).kind} size={26} />
                  <strong>{fmtTemp(h.temp, unit)}</strong>
                </div>
              ))}
            </div>
          </section>

          <section className="card">
            <h2>7-day outlook</h2>
            <ul className="daily">
              {weather.daily.time.map((d, i) => (
                <li key={d}>
                  <span className="day">{dayName(d)}</span>
                  <WeatherIcon kind={describe(weather.daily.weather_code[i]).kind} size={28} />
                  <span className="small muted">{describe(weather.daily.weather_code[i]).label}</span>
                  <span className="small muted">{weather.daily.precipitation_probability_max?.[i] ?? 0}%</span>
                  <span className="range">
                    <strong>{fmtTemp(weather.daily.temperature_2m_max[i], unit)}</strong>{" "}
                    <span className="muted">{fmtTemp(weather.daily.temperature_2m_min[i], unit)}</span>
                  </span>
                </li>
              ))}
            </ul>
            <p className="muted small">
              Sunrise {today.sunrise?.slice(11, 16)} · Sunset {today.sunset?.slice(11, 16)} · timezone{" "}
              {weather.timezone}
            </p>
          </section>
        </>
      )}

      <footer className="footer muted small">Weather App v1.0 · build 2026-12-25</footer>
    </div>
  );
}
