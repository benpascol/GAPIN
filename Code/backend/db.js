const sqlite3 = require('sqlite3').verbose();
const path = require('path');
const fs = require('fs');

const dbDir = path.join(__dirname, 'data');
if (!fs.existsSync(dbDir)) {
  fs.mkdirSync(dbDir, { recursive: true });
}

const dbPath = path.join(dbDir, 'gapin_telemetry.db');
const db = new sqlite3.Database(dbPath, (err) => {
  if (err) {
    console.error('❌ Error opening SQLite database:', err.message);
  } else {
    console.log('✅ SQLite Time-Series Database connected at:', dbPath);
  }
});

// Initialize Tables
db.serialize(() => {
  db.run(`
    CREATE TABLE IF NOT EXISTS gardu_telemetry (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      timestamp DATETIME DEFAULT CURRENT_TIMESTAMP,
      gardu_id TEXT NOT NULL,
      v_r REAL,
      v_s REAL,
      v_t REAL,
      i_r REAL,
      i_s REAL,
      i_t REAL,
      power_kw REAL,
      temp_cable_r REAL,
      temp_cable_s REAL,
      temp_cable_t REAL,
      temp_room REAL,
      unbalance_pct REAL,
      anomaly_score REAL,
      health_index INTEGER,
      raw_json TEXT
    )
  `);

  db.run(`CREATE INDEX IF NOT EXISTS idx_gardu_ts ON gardu_telemetry(gardu_id, timestamp)`);
});

// Helper Functions
function saveTelemetry(data) {
  return new Promise((resolve, reject) => {
    const query = `
      INSERT INTO gardu_telemetry (
        gardu_id, v_r, v_s, v_t, i_r, i_s, i_t, power_kw,
        temp_cable_r, temp_cable_s, temp_cable_t, temp_room,
        unbalance_pct, anomaly_score, health_index, raw_json
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `;

    const params = [
      data.gardu_id || 'G01',
      data.v_r || 220.0,
      data.v_s || 220.0,
      data.v_t || 220.0,
      data.i_r || 10.0,
      data.i_s || 10.0,
      data.i_t || 10.0,
      data.power_kw || 6.6,
      data.temp_cable_r || 35.0,
      data.temp_cable_s || 35.0,
      data.temp_cable_t || 35.0,
      data.temp_room || 29.0,
      data.unbalance_pct || 2.5,
      data.anomaly_score || 0.08,
      data.health_index || 96,
      JSON.stringify(data)
    ];

    db.run(query, params, function(err) {
      if (err) {
        console.error('❌ Error saving telemetry to DB:', err.message);
        reject(err);
      } else {
        resolve(this.lastID);
      }
    });
  });
}

function getLatestTelemetry(garduId = 'G01') {
  return new Promise((resolve, reject) => {
    const query = `SELECT * FROM gardu_telemetry WHERE gardu_id = ? ORDER BY timestamp DESC LIMIT 1`;
    db.get(query, [garduId], (err, row) => {
      if (err) reject(err);
      else resolve(row);
    });
  });
}

function getTelemetryHistory(garduId = 'G01', limit = 30) {
  return new Promise((resolve, reject) => {
    const query = `SELECT * FROM gardu_telemetry WHERE gardu_id = ? ORDER BY timestamp DESC LIMIT ?`;
    db.all(query, [garduId, limit], (err, rows) => {
      if (err) reject(err);
      else resolve(rows ? rows.reverse() : []);
    });
  });
}

function getRecordCount() {
  return new Promise((resolve, reject) => {
    db.get(`SELECT COUNT(*) as count FROM gardu_telemetry`, [], (err, row) => {
      if (err) reject(err);
      else resolve(row ? row.count : 0);
    });
  });
}

module.exports = {
  db,
  saveTelemetry,
  getLatestTelemetry,
  getTelemetryHistory,
  getRecordCount
};
