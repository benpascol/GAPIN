/**
 * Google Drive OAuth2 Sync Module for GAPIN PLN
 * Target Folder ID: 1lr9HOt5hEE1XbVNYnJ3Yavnl7vgeJhVW
 */

const { google } = require('googleapis');
const path = require('path');
const fs = require('fs');
const { saveTelemetry } = require('./db');

const GDRIVE_FOLDER_ID = process.env.GDRIVE_FOLDER_ID || '1lr9HOt5hEE1XbVNYnJ3Yavnl7vgeJhVW';

// Token storage file
const TOKEN_PATH = path.join(__dirname, 'data', 'gdrive_tokens.json');

// OAuth2 Client Credentials
const CLIENT_ID = process.env.GOOGLE_CLIENT_ID || '';
const CLIENT_SECRET = process.env.GOOGLE_CLIENT_SECRET || '';
const REDIRECT_URI = process.env.GOOGLE_REDIRECT_URI || 'http://localhost:5000/api/auth/google/callback';

let oauth2Client = null;
let isAuthenticated = false;

function initGDriveSync() {
  console.log(`📁 Google Drive OAuth2 Module Initialized [Folder ID: ${GDRIVE_FOLDER_ID}]`);

  if (CLIENT_ID && CLIENT_SECRET) {
    oauth2Client = new google.auth.OAuth2(CLIENT_ID, CLIENT_SECRET, REDIRECT_URI);
    
    // Check if we already have saved tokens
    if (fs.existsSync(TOKEN_PATH)) {
      try {
        const tokens = JSON.parse(fs.readFileSync(TOKEN_PATH, 'utf8'));
        oauth2Client.setCredentials(tokens);
        isAuthenticated = true;
        console.log(`✅ Google Drive OAuth2 Tokens Loaded! Authenticated & Ready.`);
      } catch (err) {
        console.error('⚠️ Could not load saved GDrive tokens:', err.message);
      }
    } else {
      console.log(`🔑 GDrive Status: Ready for OAuth2 Authorization login.`);
    }
  } else {
    console.log(`ℹ️ Google OAuth2 Credentials missing in .env (GOOGLE_CLIENT_ID / GOOGLE_CLIENT_SECRET).`);
    console.log(`👉 Visit http://localhost:5000/api/auth/google/setup for instructions.`);
  }
}

// Generate Auth URL for User Click
function getAuthUrl() {
  if (!CLIENT_ID || !CLIENT_SECRET) {
    return null;
  }
  const scopes = [
    'https://www.googleapis.com/auth/drive.readonly',
    'https://www.googleapis.com/auth/drive.file'
  ];
  return oauth2Client.generateAuthUrl({
    access_type: 'offline',
    scope: scopes,
    prompt: 'consent'
  });
}

// Handle Auth Callback Code
async function handleOAuthCallback(code) {
  if (!oauth2Client) {
    throw new Error('OAuth2 Client not configured.');
  }
  const { tokens } = await oauth2Client.getToken(code);
  oauth2Client.setCredentials(tokens);
  isAuthenticated = true;

  // Save tokens to file for future server restarts
  const dataDir = path.join(__dirname, 'data');
  if (!fs.existsSync(dataDir)) {
    fs.mkdirSync(dataDir, { recursive: true });
  }
  fs.writeFileSync(TOKEN_PATH, JSON.stringify(tokens, null, 2));
  console.log('✅ Google Drive OAuth Tokens successfully saved!');
  return tokens;
}

const { Readable } = require('stream');

// Fetch Files in GDrive Folder
async function listDriveFiles() {
  if (!isAuthenticated || !oauth2Client) {
    throw new Error('Google Drive is not authenticated. Please log in first via /api/auth/google/login');
  }

  try {
    const drive = google.drive({ version: 'v3', auth: oauth2Client });
    const response = await drive.files.list({
      q: `'${GDRIVE_FOLDER_ID}' in parents and trashed = false`,
      fields: 'files(id, name, mimeType, createdTime, modifiedTime, size, webViewLink)',
      pageSize: 50
    });

    return response.data.files || [];
  } catch (err) {
    if (err.message && (err.message.includes('invalid_grant') || err.message.includes('No refresh token'))) {
      isAuthenticated = false;
    }
    throw err;
  }
}

// Upload Telemetry Backup snapshot to GDrive Folder
async function uploadBackupToDrive(records = []) {
  if (!isAuthenticated || !oauth2Client) {
    throw new Error('Google Drive is not authenticated. Please log in first via /api/auth/google/login');
  }

  try {
    const drive = google.drive({ version: 'v3', auth: oauth2Client });
    const timestampStr = new Date().toISOString().replace(/[:.]/g, '-').slice(0, 19);
    const filename = `GAPIN_Telemetry_Backup_${timestampStr}.json`;

    const payload = {
      backupDate: new Date().toISOString(),
      system: 'GAPIN PLN UP3 Mojokerto - Telemetry Edge Server',
      folderId: GDRIVE_FOLDER_ID,
      recordCount: records.length,
      records: records
    };

    const media = {
      mimeType: 'application/json',
      body: Readable.from([JSON.stringify(payload, null, 2)])
    };

    const response = await drive.files.create({
      requestBody: {
        name: filename,
        parents: [GDRIVE_FOLDER_ID],
        mimeType: 'application/json'
      },
      media: media,
      fields: 'id, name, webViewLink, createdTime, size'
    });

    console.log(`☁️ Telemetry backup uploaded to Google Drive: ${response.data.name} (ID: ${response.data.id})`);
    return response.data;
  } catch (err) {
    if (err.message && (err.message.includes('invalid_grant') || err.message.includes('No refresh token'))) {
      isAuthenticated = false;
    }
    throw err;
  }
}

// Sync Telemetry Data from CSV or JSON files inside GDrive folder
async function syncTelemetryFromDrive() {
  try {
    const files = await listDriveFiles();
    console.log(`📥 Found ${files.length} file(s) in Google Drive Folder [${GDRIVE_FOLDER_ID}]`);
    let syncedCount = 0;

    const drive = google.drive({ version: 'v3', auth: oauth2Client });

    for (const file of files) {
      if (file.name.endsWith('.json') || file.mimeType === 'application/json') {
        const fileContent = await drive.files.get({ fileId: file.id, alt: 'media' }, { responseType: 'text' });
        const parsed = JSON.parse(fileContent.data);
        const dataArr = Array.isArray(parsed) ? parsed : (parsed.records || [parsed]);

        for (const item of dataArr) {
          if (item && item.gardu_id) {
            await saveTelemetry(item);
            syncedCount++;
          }
        }
      }
    }
    return { success: true, syncedRecords: syncedCount, totalFiles: files.length };
  } catch (err) {
    if (err.message && (err.message.includes('invalid_grant') || err.message.includes('No refresh token'))) {
      isAuthenticated = false;
    }
    console.error('❌ GDrive Sync Error:', err.message);
    throw err;
  }
}

function getGDriveStatus() {
  return {
    folderId: GDRIVE_FOLDER_ID,
    clientIdConfigured: Boolean(CLIENT_ID && CLIENT_SECRET),
    isAuthenticated: isAuthenticated,
    tokenSaved: fs.existsSync(TOKEN_PATH)
  };
}

module.exports = {
  GDRIVE_FOLDER_ID,
  initGDriveSync,
  getAuthUrl,
  handleOAuthCallback,
  listDriveFiles,
  uploadBackupToDrive,
  syncTelemetryFromDrive,
  getGDriveStatus
};

