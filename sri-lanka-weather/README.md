# 🇱🇰 Sri Lanka Weather Dashboard

A production-ready, full-stack weather web application dedicated to Sri Lanka, powered by **[WeatherAPI.com](https://www.weatherapi.com/)**. Built using React, Vite, TypeScript, Tailwind CSS, Lucide React, and Node.js Express.

---

## 🌟 Key Features

- 🔍 **Sri Lanka City Search**: Search for any city or location in Sri Lanka (e.g. Colombo, Kandy, Galle, Jaffna, Nuwara Eliya, etc.).
- ⚡ **Popular Sri Lanka Quick-Select**: One-click weather loading for top Sri Lankan cities.
- 🌡️ **Comprehensive Current Weather**: Temperature (°C), feels-like temperature, condition, icon with fallback, humidity, wind speed & direction, atmospheric pressure, visibility, UV index, and precipitation.
- 📅 **7-Day Forecast**: High/low temperatures, day names, weather icons, precipitation amount, and chance of rain. (Horizontal scroll on mobile).
- 🌅 **Sunrise & Sunset Info**: Dedicated card with astronomical data.
- 🛡️ **Secure Backend Proxy**: The WeatherAPI key (`WEATHER_API_KEY`) is stored strictly on the Node.js Express server and is **never** exposed to client JavaScript.
- 💾 **Client-Side Caching & Persistence**: Remembers your last searched location in `localStorage` and caches API responses in memory to prevent duplicate requests.
- 📱 **Mobile-First Responsive UI**: Modern glassmorphic cards, custom scrollbars, and vibrant typography optimized for mobile, tablet, and desktop viewports.

---

## 🏗️ Project Structure

```
sri-lanka-weather/
│
├── client/                     # Frontend (React + Vite + TypeScript + Tailwind CSS)
│   ├── src/
│   │   ├── components/         # Header, SearchBar, CurrentWeather, Forecast, Metrics, etc.
│   │   ├── pages/              # Home dashboard & About page
│   │   ├── services/           # weatherApi.ts (Client API service & caching)
│   │   ├── types/              # weather.ts (TypeScript interfaces)
│   │   ├── App.tsx             # React Router setup
│   │   ├── index.css           # Tailwind CSS directives & custom utility classes
│   │   └── main.tsx
│   ├── index.html
│   ├── vite.config.ts          # Proxy `/api` requests to backend on port 5000
│   └── package.json
│
├── server/                     # Backend API Proxy (Node.js + Express + TypeScript)
│   ├── src/
│   │   ├── routes/             # weather.ts (GET /api/weather endpoint)
│   │   ├── services/           # weatherService.ts (WeatherAPI request & normalizer)
│   │   ├── utils/              # errors.ts (Standardized error handling)
│   │   └── server.ts           # Express server entry point
│   ├── .env                    # Environment variables (WEATHER_API_KEY, PORT)
│   ├── .env.example            # Environment variables template
│   └── package.json
│
├── package.json                # Root package for concurrent execution
├── .gitignore                  # Git ignore rules (.env, node_modules, dist)
└── README.md
```

---

## 🚀 Getting Started & Setup Instructions

### Prerequisites
- [Node.js](https://nodejs.org/) (v18 or higher recommended)
- [npm](https://www.npmjs.com/)

### Step 1: Install Dependencies
Run the following command at the root directory to install dependencies for the root, backend, and frontend:
```bash
npm run install:all
```
*(Or install individually: `cd server && npm install`, then `cd ../client && npm install`)*

---

### Step 2: Configure Environment Variables

Create a `.env` file inside the `server/` directory:
```bash
cp server/.env.example server/.env
```

Ensure `server/.env` contains your WeatherAPI key and port:
```env
WEATHER_API_KEY=ba460b06cc9a4acc86f75927262408
PORT=5000
```
> ⚠️ **Security Notice**: Never commit `server/.env` to source control. It is listed in `.gitignore`.

---

### Step 3: Run Development Servers

You can start both backend and frontend concurrently from the root directory:
```bash
npm run dev
```

Or start them individually in separate terminal windows:
```bash
# Terminal 1: Backend Server (Port 5000)
npm run dev:server

# Terminal 2: Frontend Vite Server (Port 3000)
npm run dev:client
```

Open your browser and navigate to:
```
http://localhost:3000
```

---

## 📡 API Endpoints

The Express backend exposes the following endpoint:

### `GET /api/weather`

Query Parameters:
- `city` (string, required): Name of the city (e.g. `Colombo`, `Kandy`, `Galle`).

Example Request:
```http
GET http://localhost:5000/api/weather?city=Colombo
```

Normalized Response Contract:
```json
{
  "location": {
    "name": "Colombo",
    "region": "Western",
    "country": "Sri Lanka",
    "lat": 6.9271,
    "lon": 79.8612,
    "localTime": "2026-08-24 13:40"
  },
  "current": {
    "temperatureC": 29,
    "feelsLikeC": 32,
    "condition": "Partly cloudy",
    "icon": "https://cdn.weatherapi.com/weather/64x64/day/116.png",
    "humidity": 78,
    "windKph": 14,
    "windDirection": "SW",
    "pressureMb": 1008,
    "visibilityKm": 10,
    "uv": 6,
    "precipitationMm": 0
  },
  "forecast": [
    {
      "date": "2026-08-24",
      "dayName": "Monday",
      "icon": "https://cdn.weatherapi.com/weather/64x64/day/116.png",
      "condition": "Partly cloudy",
      "maxTempC": 32,
      "minTempC": 26,
      "chanceOfRain": 40,
      "totalPrecipitationMm": 1.2
    }
  ],
  "sun": {
    "sunrise": "06:05 AM",
    "sunset": "06:20 PM"
  }
}
```

---

## 📦 Building for Production

To create production builds for both backend and frontend:
```bash
npm run build
```

To start the compiled backend server:
```bash
npm start
```

---

## 📄 WeatherAPI Attribution

Weather data provided by [WeatherAPI.com](https://www.weatherapi.com/).
