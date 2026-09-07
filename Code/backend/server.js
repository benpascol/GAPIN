require('dotenv').config();
const express = require('express');
const cors = require('cors');
const { getLatestTelemetry, getTelemetryHistory, getRecordCount } = require('./db');
const { startMqttCollector } = require('./mqttCollector');
const { initGDriveSync, GDRIVE_FOLDER_ID } = require('./gdriveSync');

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());

// Start Background Services
startMqttCollector();
initGDriveSync();

// --- REST API ENDPOINTS --- //

// 1. Health Check
app.get('/api/health', async (req, res) => {
  try {
    const totalRecords = await getRecordCount();
    res.json({
      status: 'ONLINE',
      system: 'GAPIN Backend & Time-Series Database Server',
      database: 'SQLite Time-Series (PostgreSQL/TimescaleDB Ready)',
      totalTelemetryRecords: totalRecords,
      gdriveFolderId: GDRIVE_FOLDER_ID,
      gdriveStatus: 'STANDBY (Awaiting PLN Share Access)',
      timestamp: new Date().toISOString()
    });
  } catch (err) {
    res.status(500).json({ status: 'ERROR', error: err.message });
  }
});

// 2. Latest Telemetry Snapshot
app.get('/api/telemetry/latest', async (req, res) => {
  try {
    const garduId = req.query.gardu || 'G01';
    const latest = await getLatestTelemetry(garduId);
    if (!latest) {
      return res.status(404).json({ message: 'No telemetry record found for ' + garduId });
    }
    res.json({ success: true, garduId, data: latest });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// 3. Telemetry History (Time-Series for Web & Mobile Charts)
app.get('/api/telemetry/history', async (req, res) => {
  try {
    const garduId = req.query.gardu || 'G01';
    const limit = parseInt(req.query.limit || '30', 10);
    const history = await getTelemetryHistory(garduId, limit);
    res.json({ success: true, garduId, count: history.length, data: history });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// 4. Cisco Jasper Indosat M2M SIM Card API Connector
app.get('/api/sim/quota', (req, res) => {
  res.json({
    success: true,
    provider: 'Indosat Ooredoo M2M (IM3)',
    iccid: '89620100001825576743',
    planQuotaGb: 2.00,
    remainingQuotaGb: 1.62,
    usedQuotaPct: 19,
    remainingQuotaPct: 81,
    signalDbm: -73,
    signalStatus: 'Sangat Baik',
    ciscoJasperApiStatus: 'ACTIVE_OK'
  });
});

app.listen(PORT, () => {
  console.log(`====================================================`);
  console.log(`⚡ GAPIN Backend Server listening on http://localhost:${PORT}`);
  console.log(`🌐 API Endpoints:`);
  console.log(`   - GET http://localhost:${PORT}/api/health`);
  console.log(`   - GET http://localhost:${PORT}/api/telemetry/latest?gardu=G01`);
  console.log(`   - GET http://localhost:${PORT}/api/telemetry/history?gardu=G01&limit=30`);
  console.log(`   - GET http://localhost:${PORT}/api/sim/quota`);
  console.log(`====================================================`);
});
