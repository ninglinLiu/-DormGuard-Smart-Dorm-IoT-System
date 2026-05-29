# DormGuard IoT Hub

Smart Dormitory Safety & Environment Monitoring — interactive web command center for the IOT104TC group project.

## Run locally

```bash
cd dormguard
npm install
npm run dev
```

## Build

```bash
npm run build
npm run preview
```

## Deploy to Tencent EdgeOne Pages

1. Push this repo to GitHub / Gitee / Coding
2. Open [EdgeOne Pages Console](https://console.cloud.tencent.com/edgeone/pages)
3. **Create project** → connect your Git repository
4. Set build settings:
   - **Root directory:** `dormguard`
   - **Install command:** `npm install`
   - **Build command:** `npm run build`
   - **Output directory:** `dist`
   - **Node.js version:** 20
5. Deploy — EdgeOne reads `edgeone.json` for SPA redirects

Or upload `dist/` manually after local build:

```bash
cd dormguard
npm run build
# Upload contents of dist/ to EdgeOne Pages static hosting
```

## Digital twin — two view modes

| Mode | Description |
|------|-------------|
| **生活场景** | Clean dorm with bed, desk, door, window, live TEMP/HUM/noise/flame HUD, smart light switch |
| **内部电路** | Maximalist wiring diagram — Arduino UNO, DHT11 (D2), Relay (D8), LCD I2C (A4/A5), fan, colorful jumper wires |

Climate logic matches **IOT104TC 温湿度模块** doc: fan ON ≥ 28°C, OFF ≤ 27°C, LCD alternates T/H and Fan status.

## Demo interactions

| Action | Result |
|--------|--------|
| **1 → 3 → 5** (when locked) | Unlock |
| **1 / 2 / 3 / 4** | PIR / Sound / Flame / Gas |
| **\*** | Test alarm |
| **#** | Emergency silence |
| **Smart light switch** | Toggle ceiling light in lifestyle view |
| **Simulate heat rise** | Push temp up — fan auto-starts at 28°C |

## Stack

- React 19 + TypeScript + Vite
- SVG digital twin (no WebGL dependency — works on all browsers)
- Local simulated state including DHT11 / relay / fan logic
