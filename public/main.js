/* global io, Chart */
(function () {
	const socketStatusEl = document.getElementById('socket-status');
	const lastUpdatedEl = document.getElementById('last-updated');
	const cpuEl = document.getElementById('cpu');
	const memEl = document.getElementById('memory');
	const rpsEl = document.getElementById('rps');
	const latencyEl = document.getElementById('latency');
	const errorsEl = document.getElementById('errors');

	const socket = io();

	function setConnected(connected) {
		socketStatusEl.textContent = connected ? 'Connected' : 'Disconnected';
		socketStatusEl.className = `badge ${connected ? 'badge-green' : 'badge-red'}`;
	}

	function fmtTime(ts) {
		const d = new Date(ts);
		return d.toLocaleTimeString();
	}

	const defaultLine = (color) => ({
		backgroundColor: color.replace('1)', '0.12)'),
		borderColor: color,
		borderWidth: 2,
		tension: 0.25,
		pointRadius: 0,
		fill: true,
	});

	Chart.defaults.color = '#cfd5e6';
	Chart.defaults.borderColor = '#22305a';
	Chart.defaults.font.family = 'Inter, system-ui, -apple-system, Segoe UI, Roboto, Arial, sans-serif';

	function createChart(ctx, label, color) {
		return new Chart(ctx, {
			type: 'line',
			data: { labels: [], datasets: [{ label, data: [], ...defaultLine(color) }] },
			options: {
				responsive: true,
				animation: false,
				scales: {
					x: { grid: { display: false } },
					y: { beginAtZero: true }
				},
				plugins: {
					legend: { display: false }
				}
			}
		});
	}

	const cpuChart = createChart(document.getElementById('chart-cpu'), 'CPU %', 'rgba(119, 226, 163, 1)');
	const memChart = createChart(document.getElementById('chart-memory'), 'Memory %', 'rgba(119, 192, 226, 1)');
	const latChart = createChart(document.getElementById('chart-latency'), 'Latency (ms)', 'rgba(226, 184, 119, 1)');
	const rpsChart = createChart(document.getElementById('chart-rps'), 'RPS', 'rgba(226, 119, 173, 1)');

	function pushPoint(chart, label, value, maxPoints = 60) {
		chart.data.labels.push(label);
		chart.data.datasets[0].data.push(value);
		if (chart.data.labels.length > maxPoints) {
			chart.data.labels.shift();
			chart.data.datasets[0].data.shift();
		}
		chart.update();
	}

	socket.on('connect', () => setConnected(true));
	socket.on('disconnect', () => setConnected(false));

	socket.on('metrics', (m) => {
		cpuEl.textContent = `${m.cpu.toFixed(0)}%`;
		memEl.textContent = `${m.memory.toFixed(0)}%`;
		rpsEl.textContent = `${m.rps}`;
		latencyEl.textContent = `${m.latencyMs} ms`;
		errorsEl.textContent = `${m.errors}`;

		const t = fmtTime(m.timestamp);
		pushPoint(cpuChart, t, m.cpu);
		pushPoint(memChart, t, m.memory);
		pushPoint(latChart, t, m.latencyMs);
		pushPoint(rpsChart, t, m.rps);

		lastUpdatedEl.textContent = `Updated ${t}`;
	});
})();

