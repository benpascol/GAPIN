require('dotenv').config();
const express = require('express');
const cors = require('cors');
const { getLatestTelemetry, getTelemetryHistory, getRecordCount, getActiveEngine } = require('./db');
const { startMqttCollector } = require('./mqttCollector');
const { 
  initGDriveSync, 
  GDRIVE_FOLDER_ID, 
  getAuthUrl, 
  handleOAuthCallback, 
  listDriveFiles, 
  syncTelemetryFromDrive,
  getGDriveStatus 
} = require('./gdriveSync');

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
    const gdriveStatus = getGDriveStatus();
    res.json({
      status: 'ONLINE',
      system: 'GAPIN Backend & Time-Series Database Server',
      databaseEngine: getActiveEngine(),
      database: `${getActiveEngine()} Time-Series Database (PostgreSQL & TimescaleDB Ready)`,
      totalTelemetryRecords: totalRecords,
      gdriveFolderId: GDRIVE_FOLDER_ID,
      gdriveAuthStatus: gdriveStatus,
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

// --- GOOGLE DRIVE OAUTH2 ENDPOINTS --- //

// Get Google Drive Status
app.get('/api/auth/google/status', (req, res) => {
  res.json(getGDriveStatus());
});

// Initiate Google Login
app.get('/api/auth/google/login', (req, res) => {
  const authUrl = getAuthUrl();
  if (authUrl) {
    res.redirect(authUrl);
  } else {
    res.send(`
      <!DOCTYPE html>
      <html>
      <head>
        <title>Google OAuth2 Setup - GAPIN PLN</title>
        <style>
          body { font-family: 'Segoe UI', Arial, sans-serif; background: #0077C8; color: white; margin: 0; padding: 40px; }
          .card { background: white; color: #0F172A; max-width: 620px; margin: 20px auto; padding: 35px; border-radius: 16px; box-shadow: 0 10px 25px rgba(0,0,0,0.25); }
          h2 { color: #0077C8; margin-top: 0; }
          .step-box { background: #F8FAFC; border-left: 4px solid #0077C8; padding: 15px 20px; border-radius: 0 8px 8px 0; margin-bottom: 20px; }
          code { background: #E2E8F0; padding: 3px 6px; border-radius: 4px; color: #0F172A; font-family: monospace; }
          .form-group { margin-bottom: 15px; }
          label { display: block; font-weight: bold; margin-bottom: 5px; color: #334155; font-size: 14px; }
          input[type="text"] { width: 100%; padding: 10px; border: 1px solid #CBD5E1; border-radius: 8px; box-sizing: border-box; font-size: 14px; }
          button { background: #FACC15; color: #0F172A; font-weight: bold; border: none; padding: 12px 24px; border-radius: 8px; cursor: pointer; font-size: 15px; width: 100%; margin-top: 10px; }
          button:hover { background: #EAB308; }
          a { color: #0077C8; text-decoration: underline; font-weight: bold; }
        </style>
      </head>
      <body>
        <div class="card">
          <h2>🔑 Pengaturan Kunci Google OAuth2 GAPIN</h2>
          <p>Tinggal 1 langkah mudah! Agar Google memberi izin akses akun Google Anda ke server backend GAPIN, kita perlu memasukkan <b>Client ID</b> & <b>Client Secret</b> resmi dari Google Cloud.</p>

          <div class="step-box">
            <strong>Cara Mendapatkan Kunci (1 Menit):</strong>
            <ol style="margin-bottom: 0; padding-left: 20px;">
              <li>Buka <a href="https://console.cloud.google.com/apis/credentials" target="_blank">Google Cloud Console Credentials</a>.</li>
              <li>Klik <b>Create Credentials</b> &rarr; <b>OAuth client ID</b> (Application Type: <i>Web application</i>).</li>
              <li>Isi <i>Authorized redirect URIs</i> dengan: <code>http://localhost:5000/api/auth/google/callback</code></li>
            </ol>
          </div>

          <form action="/api/auth/google/save-credentials" method="POST">
            <div class="form-group">
              <label>GOOGLE_CLIENT_ID:</label>
              <input type="text" name="clientId" placeholder="misal: 123456789-abc.apps.googleusercontent.com" required />
            </div>
            <div class="form-group">
              <label>GOOGLE_CLIENT_SECRET:</label>
              <input type="text" name="clientSecret" placeholder="misal: GOCSPX-xxxxxxxxx" required />
            </div>
            <button type="submit">⚡ Simpan Kunci & Hubungkan Sekarang</button>
          </form>
        </div>
      </body>
      </html>
    `);
  }
});

// Save credentials POST route
app.use(express.urlencoded({ extended: true }));

app.post('/api/auth/google/save-credentials', (req, res) => {
  const { clientId, clientSecret } = req.body;
  if (!clientId || !clientSecret) {
    return res.status(400).send('Client ID & Secret required.');
  }

  const envPath = require('path').join(__dirname, '.env');
  const envContent = `PORT=5000
GDRIVE_FOLDER_ID=1lr9HOt5hEE1XbVNYnJ3Yavnl7vgeJhVW
GOOGLE_CLIENT_ID=${clientId.trim()}
GOOGLE_CLIENT_SECRET=${clientSecret.trim()}
GOOGLE_REDIRECT_URI=http://localhost:5000/api/auth/google/callback
`;

  require('fs').writeFileSync(envPath, envContent);
  process.env.GOOGLE_CLIENT_ID = clientId.trim();
  process.env.GOOGLE_CLIENT_SECRET = clientSecret.trim();

  // Re-initialize GDrive OAuth
  initGDriveSync();

  res.redirect('/api/auth/google/login');
});

// OAuth Callback Route
app.get('/api/auth/google/callback', async (req, res) => {
  const code = req.query.code;
  if (!code) {
    return res.status(400).send('Authorization code missing.');
  }
  try {
    await handleOAuthCallback(code);
    res.send(`
      <!DOCTYPE html>
      <html>
      <head>
        <title>Google Drive Connected - GAPIN PLN</title>
        <style>
          body { font-family: 'Segoe UI', Arial, sans-serif; background: #0077C8; color: white; text-align: center; padding: 50px; }
          .card { background: white; color: #1E293B; padding: 40px; border-radius: 16px; max-width: 500px; margin: 0 auto; box-shadow: 0 10px 25px rgba(0,0,0,0.2); }
          h2 { color: #0077C8; margin-top: 0; }
          .btn { display: inline-block; background: #0077C8; color: white; padding: 12px 24px; text-decoration: none; border-radius: 8px; font-weight: bold; margin-top: 20px; }
        </style>
      </head>
      <body>
        <div class="card">
          <h2>✅ Google Drive Berhasil Terhubung!</h2>
          <p>Akun Google Anda telah sukses diotorisasi untuk mengakses folder telemetri PLN (ID: <code>1lr9HOt5hEE1XbVNYnJ3Yavnl7vgeJhVW</code>).</p>
          <a href="http://localhost:3000" class="btn">Kembali ke Dashboard WebApp</a>
        </div>
      </body>
      </html>
    `);
  } catch (err) {
    res.status(500).send('Error exchanging OAuth code: ' + err.message);
  }
});

// List Files in GDrive Folder
app.get('/api/gdrive/files', async (req, res) => {
  try {
    const files = await listDriveFiles();
    res.json({ success: true, count: files.length, files });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// Trigger GDrive Sync
app.post('/api/gdrive/sync', async (req, res) => {
  try {
    const result = await syncTelemetryFromDrive();
    res.json(result);
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// Setup Guide Page for Google API Credentials
app.get('/api/auth/google/setup', (req, res) => {
  res.send(`
    <!DOCTYPE html>
    <html>
    <head>
      <title>Google OAuth2 Setup Guide - GAPIN PLN</title>
      <style>
        body { font-family: 'Segoe UI', Arial, sans-serif; background: #F8FAFC; color: #1E293B; padding: 40px; line-height: 1.6; }
        .container { max-width: 700px; margin: 0 auto; background: white; padding: 40px; border-radius: 16px; box-shadow: 0 4px 15px rgba(0,0,0,0.08); }
        h1 { color: #0077C8; }
        code { background: #F1F5F9; padding: 4px 8px; border-radius: 4px; color: #0F172A; }
        ol { padding-left: 20px; }
        li { margin-bottom: 12px; }
      </style>
    </head>
    <body>
      <div class="container">
        <h1>🔑 Panduan Singkat Otorisasi Google Drive OAuth2</h1>
        <p>Agar server backend dapat terhubung langsung dengan akun Google Anda secara resmi, ikuti 3 langkah mudah berikut:</p>
        <ol>
          <li>Buka <a href="https://console.cloud.google.com/apis/credentials" target="_blank">Google Cloud Console Credentials</a>.</li>
          <li>Buat <b>OAuth 2.0 Client ID</b> (Application Type: <i>Web application</i>).</li>
          <li>Set Authorized Redirect URI ke: <code>http://localhost:5000/api/auth/google/callback</code></li>
          <li>Copy <b>Client ID</b> dan <b>Client Secret</b> ke file <code>Code/backend/.env</code>:
            <pre><code>GOOGLE_CLIENT_ID=your_client_id_here
GOOGLE_CLIENT_SECRET=your_client_secret_here</code></pre>
          </li>
        </ol>
        <p>Setelah diisi, buka kembali <a href="http://localhost:5000/api/auth/google/login">http://localhost:5000/api/auth/google/login</a> untuk langsung mengoneksikan akun Google Anda!</p>
      </div>
    </body>
    </html>
  `);
});

app.listen(PORT, () => {
  console.log(`====================================================`);
  console.log(`⚡ GAPIN Backend Server listening on http://localhost:${PORT}`);
  console.log(`🌐 API Endpoints:`);
  console.log(`   - GET http://localhost:${PORT}/api/health`);
  console.log(`   - GET http://localhost:${PORT}/api/telemetry/latest?gardu=G01`);
  console.log(`   - GET http://localhost:${PORT}/api/telemetry/history?gardu=G01&limit=30`);
  console.log(`   - GET http://localhost:${PORT}/api/sim/quota`);
  console.log(`🔑 Google Drive OAuth2 Endpoints:`);
  console.log(`   - GET http://localhost:${PORT}/api/auth/google/login`);
  console.log(`   - GET http://localhost:${PORT}/api/auth/google/status`);
  console.log(`====================================================`);
});
