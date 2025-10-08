const path = require('path');
const express = require('express');
const http = require('http');
const { Server } = require('socket.io');

const app = express();
const server = http.createServer(app);
const io = new Server(server);

// Serve static files
app.use(express.static(path.join(__dirname, 'public')));

// Basic health endpoint
app.get('/health', (_req, res) => {
	res.json({ status: 'ok' });
});

// Simulated metrics generator
function generateMetrics(prev) {
	const now = Date.now();
	const jitter = () => (Math.random() - 0.5) * 10;
	return {
		timestamp: now,
		cpu: Math.min(100, Math.max(0, (prev?.cpu ?? 40) + jitter())),
		memory: Math.min(100, Math.max(0, (prev?.memory ?? 30) + jitter())),
		rps: Math.max(0, Math.round((prev?.rps ?? 120) + jitter() * 2)),
		latencyMs: Math.max(1, Math.round((prev?.latencyMs ?? 80) + jitter())),
		errors: Math.max(0, Math.round((prev?.errors ?? 1) + (Math.random() < 0.1 ? 1 : 0) - (Math.random() < 0.05 ? 1 : 0)))
	};
}

let current = undefined;

io.on('connection', (socket) => {
	// Immediately send the latest snapshot on connect
	if (current) socket.emit('metrics', current);
});

// Broadcast metrics every second
setInterval(() => {
	current = generateMetrics(current);
	io.emit('metrics', current);
}, 1000);

const PORT = process.env.PORT || 3000;
server.listen(PORT, () => {
	console.log(`Live dashboard server listening on http://localhost:${PORT}`);
});

