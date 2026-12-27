# Weather App

Search any city and see live weather — current conditions, the next 24 hours and a 7-day outlook.

**Stack:** React (Vite) · Node.js · Express · Open-Meteo REST API · JSON · async/await

---

## Features

- **City search** — type a city name, get live suggestions from the Open-Meteo geocoding API
- **Current conditions** — temperature, feels-like, humidity, wind speed, pressure, cloud cover, rain
- **Next 24 hours** — an hourly strip with temperature and a weather icon per hour
- **7-day outlook** — daily high/low, rain chance, weather icon, sunrise and sunset
- **°C / °F toggle** — converts every temperature on the page
- **Saved cities** — save a city and come back to it (browser storage)
- **Dynamic theme** — the card changes colour for clear, cloudy, rain, snow, storm and fog
- **Error handling** — "no city found" and service errors are shown on screen with a Try again button
- **Responsive** — works on phone and desktop

## How it uses the API

1. `GET https://geocoding-api.open-meteo.com/v1/search?name=Bhopal&count=5` → name, country, latitude, longitude
2. `GET https://api.open-meteo.com/v1/forecast?latitude=…&longitude=…&current=…&hourly=…&daily=…` → weather JSON

All calls are `async/await` with `fetch`, and every response is JSON. No API key is needed.

## Project structure

```
weather-app/
├── server/                 # Express API (proxy for Open-Meteo)
│   ├── index.js            # /api/geocode, /api/weather, /api/health
│   └── package.json
├── client/                 # React app (Vite)
│   ├── src/App.jsx         # landing, search box, weather cards
│   ├── src/api.js          # fetch calls + WMO weather-code mapping
│   ├── src/styles.css
│   └── index.html
├── docs/index.html         # self-contained demo for GitHub Pages
├── LICENSE
└── README.md
```

## Run it locally

You need Node.js 18 or newer.

**Terminal 1 — the API**

```bash
cd server
npm install
npm start          # http://localhost:4100
```

**Terminal 2 — the React app**

```bash
cd client
npm install
npm run dev        # http://localhost:5174
```

The Vite dev server proxies `/api/*` to `http://localhost:4100`.

## API (Express)

| Method | Endpoint | What it does |
|---|---|---|
| GET | `/api/geocode?q=Bhopal` | City search → name, country, lat, lon |
| GET | `/api/weather?lat=23.25&lon=77.4` | Current + hourly + daily weather |
| GET | `/api/health` | Liveness check |

## Live demo

`docs/index.html` is a self-contained build of the same React app that calls Open-Meteo directly.
Open it in a browser, or publish it with GitHub Pages:

**Settings → Pages → Source: Deploy from a branch → Branch: `main`, folder: `/docs` → Save**

Your site is then live at `https://ayushsinha-6409.github.io/weather-app/`.

## License

MIT — see `LICENSE`.
