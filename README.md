# Live Dashboard

Real-time dashboard using Node.js, Express, Socket.io, and Chart.js.

## Run

```bash
npm start
```

Open `http://localhost:3000`.

## Files

- `server.js` — Express server + Socket.io (emits metrics every second)
- `public/index.html` — UI layout
- `public/main.js` — Client logic (Socket.io + Chart.js)
- `public/styles.css` — Styles (dark theme)

## Data shape

```json
{
  "timestamp": 1710000000000,
  "cpu": 42,
  "memory": 37,
  "rps": 120,
  "latencyMs": 85,
  "errors": 2
}
```