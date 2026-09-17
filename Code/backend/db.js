/**
 * Dual Database Connector for GAPIN PLN
 * - Production / Mini PC: PostgreSQL (or TimescaleDB)
 * - Local Development: SQLite Time-Series (gapin_telemetry.db)
 */

const { Pool } = require('pg');
const sqlite3 = require('sqlite3').verbose();
const path = require('path');
const fs = require('fs');

const USE_POSTGRES = process.env.USE_POSTGRES === 'true' || Boolean(process.env.POSTGRES_HOST);

let pgPool = null;
let sqliteDb = null;
let activeEngine = 'SQLite';

if (USE_POSTGRES) {
  activeEngine = 'PostgreSQL';
  pgPool = new Pool({
    host: process.env.POSTGRES_HOST || 'localhost',
    port: parseInt(process.env.POSTGRES_PORT || '5432', 10),
    user: process.env.POSTGRES_USER || 'postgres',
    password: process.env.POSTGRES_PASSWORD || 'postgres',
    database: process.env.POSTGRES_DB || 'gapin_db',
  });

  pgPool.query(`
    CREATE TABLE IF NOT EXISTS gardu_telemetry (
      id SERIAL PRIMARY KEY,
      timestamp TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
      gardu_id VARCHAR(50) NOT NULL,
      v_r DOUBLE PRECISION, v_s DOUBLE PRECISION, v_t DOUBLE PRECISION,
      i_r DOUBLE PRECISION, i_s DOUBLE PRECISION, i_t DOUBLE PRECISION,
      power_kw DOUBLE PRECISION,
      temp_cable_r DOUBLE PRECISION, temp_cable_s DOUBLE PRECISION, temp_cable_t DOUBLE PRECISION,
      temp_room DOUBLE PRECISION,
      unbalance_pct DOUBLE PRECISION,
      anomaly_score DOUBLE PRECISION,
      health_index INTEGER,
      raw_json TEXT
    );
    CREATE INDEX IF NOT EXISTS idx_gardu_ts ON gardu_telemetry(gardu_id, timestamp);
  `).then(() => {
    console.log('✅ PostgreSQL Database Connected & Schema Verified!');
  }).catch((err) => {
    console.error('❌ PostgreSQL Connection Error:', err.message);
  });
} else {
  const dbDir = path.join(__dirname, 'data');
  if (!fs.existsSync(dbDir)) {
    fs.mkdirSync(dbDir, { recursive: true });
  }

  const dbPath = path.join(dbDir, 'gapin_telemetry.db');
  sqliteDb = new sqlite3.Database(dbPath, (err) => {
    if (err) console.error('❌ Error opening SQLite database:', err.message);
    else console.log('✅ SQLite Time-Series Database Connected at:', dbPath);
  });

  sqliteDb.serialize(() => {
    sqliteDb.run(`
      CREATE TABLE IF NOT EXISTS gardu_telemetry (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        timestamp DATETIME DEFAULT CURRENT_TIMESTAMP,
        gardu_id TEXT NOT NULL,
        v_r REAL, v_s REAL, v_t REAL,
        i_r REAL, i_s REAL, i_t REAL,
        power_kw REAL,
        temp_cable_r REAL, temp_cable_s REAL, temp_cable_t REAL,
        temp_room REAL, unbalance_pct REAL, anomaly_score REAL,
        health_index INTEGER, raw_json TEXT
      )
    `);
    sqliteDb.run(`CREATE INDEX IF NOT EXISTS idx_gardu_ts ON gardu_telemetry(gardu_id, timestamp)`);
  });
}

function getActiveEngine() {
  return activeEngine;
}

// Unified Save Telemetry Function
function saveTelemetry(data) {
  const params = [
    data.gardu_id ?? 'G01',
    data.v_r ?? 0.0, data.v_s ?? 0.0, data.v_t ?? 0.0,
    data.i_r ?? 0.0, data.i_s ?? 0.0, data.i_t ?? 0.0,
    data.power_kw ?? 0.0,
    data.temp_cable_r ?? 28.0, data.temp_cable_s ?? 28.0, data.temp_cable_t ?? 28.0,
    data.temp_room ?? 27.0, data.unbalance_pct ?? 0.0, data.anomaly_score ?? 0.05,
    data.health_index ?? 98, JSON.stringify(data)
  ];

  if (USE_POSTGRES && pgPool) {
    const query = `
      INSERT INTO gardu_telemetry (
        gardu_id, v_r, v_s, v_t, i_r, i_s, i_t, power_kw,
        temp_cable_r, temp_cable_s, temp_cable_t, temp_room,
        unbalance_pct, anomaly_score, health_index, raw_json
      ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, $16)
      RETURNING id
    `;
    return pgPool.query(query, params).then(res => res.rows[0].id);
  } else {
    return new Promise((resolve, reject) => {
      const query = `
        INSERT INTO gardu_telemetry (
          gardu_id, v_r, v_s, v_t, i_r, i_s, i_t, power_kw,
          temp_cable_r, temp_cable_s, temp_cable_t, temp_room,
          unbalance_pct, anomaly_score, health_index, raw_json
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      `;
      sqliteDb.run(query, params, function(err) {
        if (err) reject(err);
        else resolve(this.lastID);
      });
    });
  }
}

function normalizeGarduId(garduId) {
  if (!garduId) return 'G01';
  const str = String(garduId).toUpperCase();
  if (str.includes('001') || str === 'G01' || str === 'GARDU-MJK-001') return 'G01';
  if (str.includes('002') || str === 'G02' || str === 'GARDU-MJS-002') return 'G02';
  if (str.includes('003') || str === 'G03' || str === 'GARDU-PCT-003') return 'G03';
  return garduId;
}

// Unified Get Latest Telemetry
function getLatestTelemetry(garduId = 'G01') {
  const normId = normalizeGarduId(garduId);
  if (USE_POSTGRES && pgPool) {
    const query = `SELECT * FROM gardu_telemetry WHERE gardu_id = $1 ORDER BY timestamp DESC LIMIT 1`;
    return pgPool.query(query, [normId]).then(res => res.rows[0]);
  } else {
    return new Promise((resolve, reject) => {
      const query = `SELECT * FROM gardu_telemetry WHERE gardu_id = ? ORDER BY timestamp DESC LIMIT 1`;
      sqliteDb.get(query, [normId], (err, row) => {
        if (err) reject(err);
        else resolve(row);
      });
    });
  }
}

// Unified Get Telemetry History
function getTelemetryHistory(garduId = 'G01', limit = 30) {
  const normId = normalizeGarduId(garduId);
  if (USE_POSTGRES && pgPool) {
    const query = `SELECT * FROM gardu_telemetry WHERE gardu_id = $1 ORDER BY timestamp DESC LIMIT $2`;
    return pgPool.query(query, [normId, limit]).then(res => res.rows.reverse());
  } else {
    return new Promise((resolve, reject) => {
      const query = `SELECT * FROM gardu_telemetry WHERE gardu_id = ? ORDER BY timestamp DESC LIMIT ?`;
      sqliteDb.all(query, [normId, limit], (err, rows) => {
        if (err) reject(err);
        else resolve(rows ? rows.reverse() : []);
      });
    });
  }
}

// Unified Get Record Count
function getRecordCount() {
  if (USE_POSTGRES && pgPool) {
    return pgPool.query(`SELECT COUNT(*) as count FROM gardu_telemetry`).then(res => parseInt(res.rows[0].count, 10));
  } else {
    return new Promise((resolve, reject) => {
      sqliteDb.get(`SELECT COUNT(*) as count FROM gardu_telemetry`, [], (err, row) => {
        if (err) reject(err);
        else resolve(row ? row.count : 0);
      });
    });
  }
}

module.exports = {
  getActiveEngine,
  saveTelemetry,
  getLatestTelemetry,
  getTelemetryHistory,
  getRecordCount
};
