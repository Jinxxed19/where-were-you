/* Where Were You? — collects shared sessions into this Google Sheet.
   One row per player. A row is updated as the player moves through the game
   (scene done, reflected, completed, feedback), so people who leave halfway still show up.
   Voice notes are saved as audio files in a Drive folder, with a link in the row. */

const SHEET_NAME = 'Sessions';
const VOICE_FOLDER = 'Where Were You - voice notes';
const RANK = { 'left early': 1, 'stopped': 2, 'scene done': 2, 'reflected': 3, 'completed': 4, 'feedback': 5 };

function doPost(e) {
  const lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try {
    const d = JSON.parse(e.postData.contents);
    if (!d || !d.sid || !d.row) return out('ignored');
    const ss = SpreadsheetApp.getActiveSpreadsheet();
    const sh = ss.getSheetByName(SHEET_NAME) || ss.insertSheet(SHEET_NAME);

    const row = d.row;
    row.receivedAt = new Date().toISOString();
    row.voiceNote = '';
    if (d.voice && d.voice.data) {
      const ext = /mp4/.test(d.voice.type) ? 'm4a' : /ogg/.test(d.voice.type) ? 'ogg' : 'webm';
      const blob = Utilities.newBlob(Utilities.base64Decode(d.voice.data), d.voice.type || 'audio/webm', d.sid + '.' + ext);
      row.voiceNote = folder().createFile(blob).getUrl();
    }
    row.fullLog = JSON.stringify(d.log || {}).slice(0, 45000);

    // columns grow as new fields appear
    let headers = sh.getLastColumn() ? sh.getRange(1, 1, 1, sh.getLastColumn()).getValues()[0].filter(String) : [];
    let grew = false;
    Object.keys(row).forEach(k => { if (headers.indexOf(k) < 0) { headers.push(k); grew = true; } });
    if (grew) { sh.getRange(1, 1, 1, headers.length).setValues([headers]); sh.setFrozenRows(1); }

    // one row per player: update their row unless it already holds a later stage
    const sidCol = headers.indexOf('sid') + 1, stCol = headers.indexOf('status') + 1;
    let at = 0;
    if (sh.getLastRow() > 1) {
      const ids = sh.getRange(2, sidCol, sh.getLastRow() - 1, 1).getValues();
      for (let i = 0; i < ids.length; i++) if (ids[i][0] === row.sid) { at = i + 2; break; }
    }
    if (at) {
      const prev = sh.getRange(at, stCol).getValue();
      if ((RANK[prev] || 0) > (RANK[row.status] || 0)) return out('kept');
      if (!row.voiceNote) { const vc = headers.indexOf('voiceNote') + 1; row.voiceNote = sh.getRange(at, vc).getValue(); }
    }
    const values = headers.map(h => (row[h] === undefined || row[h] === null) ? '' : row[h]);
    if (at) sh.getRange(at, 1, 1, headers.length).setValues([values]); else sh.appendRow(values);
    return out('ok');
  } catch (err) {
    return out('error: ' + err);
  } finally {
    lock.releaseLock();
  }
}

function doGet() { return out('Where Were You? data endpoint is running.'); }

function folder() {
  const it = DriveApp.getFoldersByName(VOICE_FOLDER);
  return it.hasNext() ? it.next() : DriveApp.createFolder(VOICE_FOLDER);
}
function out(s) { return ContentService.createTextOutput(s).setMimeType(ContentService.MimeType.TEXT); }
