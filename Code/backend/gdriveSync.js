/**
 * Google Drive Sync Module (Standby / Configured)
 * Google Drive Folder ID: 1lr9HOt5hEE1XbVNYnJ3Yavnl7vgeJhVW
 *
 * Status: STANDBY (Waiting for PLN Share Permission - "Anyone with link can view")
 */

const GDRIVE_FOLDER_ID = process.env.GDRIVE_FOLDER_ID || '1lr9HOt5hEE1XbVNYnJ3Yavnl7vgeJhVW';
let IS_ENABLED = false;

function initGDriveSync() {
  console.log(`📁 Google Drive Sync Module Initialized [Folder ID: ${GDRIVE_FOLDER_ID}]`);
  console.log(`🔒 Status: STANDBY (Awaiting PLN Share Access permission toggle)`);
}

function syncFromGDrive() {
  if (!IS_ENABLED) {
    // console.log(`⏳ GDrive Sync skipped (Standing by for share permissions)`);
    return false;
  }
  // When enabled, fetches public/shared CSV or JSON files from Google Drive
  return true;
}

function enableGDriveSync() {
  IS_ENABLED = true;
  console.log(`✅ Google Drive Sync Enabled for Folder ID: ${GDRIVE_FOLDER_ID}`);
}

module.exports = {
  GDRIVE_FOLDER_ID,
  initGDriveSync,
  syncFromGDrive,
  enableGDriveSync
};
