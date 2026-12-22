# CocoPulse AI — Research Prototype

React Native + Expo (JavaScript) demo for the R27-DS-295 research project
*An Integrated AI-Driven Decision Support System for Sustainable Coconut Farming*.

All data and "AI results" are **simulated mock data**. No model, backend, or API keys are used.

## Run

```
npm install
npx expo start
```

Scan the QR code with **Expo Go** on Android (phone and PC on the same Wi-Fi).
If the phone cannot connect, use the tunnel: `npx expo start --tunnel`.

## Structure

- `App.js` — fonts + navigation root
- `src/screens` — Splash, Home, PlantHealth, DiagnosticScan, AssessmentResults
- `src/components` — reusable UI
- `src/data/mockData.js` — all demo data
- `src/theme` — colours, typography, spacing
