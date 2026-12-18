/**
 * Loki's Cookies: saves website orders and messages in this Google Sheet.
 *
 * Setup (see docs/deployment.md):
 *  1. In the Sheet: Extensions -> Apps Script. Delete what's there and paste this whole file.
 *  2. Deploy -> New deployment -> type "Web app". Execute as: Me. Who has access: Anyone.
 *     Copy the Web app URL into GOOGLE_SHEET_URL in Vercel (Settings -> Environment Variables).
 *
 * The Web app URL is long and random, so keep it private: whoever has it can read the orders.
 * For a second lock, put a password in SECRET below and the same value in GOOGLE_SHEET_SECRET
 * in Vercel (optional).
 *
 * Updating from an older copy: paste this file, Save, then Deploy -> Manage deployments -> pencil (Edit) ->
 * Version: New version -> Deploy. The Web app URL stays the same, so nothing changes on Vercel.
 *
 * The site creates the "orders", "messages" and "settings" tabs itself. "settings" holds the delivery areas
 * and prices you edit in the kitchen dashboard; change them there, not in the Sheet. Read them freely, but change an
 * order's status in the kitchen dashboard (/admin.html), not here: the site reads the hidden
 * "data" column at the end of each row, so edits elsewhere in the row are overwritten.
 */
const SECRET = ""; // optional, see above
const SHEETS = ["orders", "messages", "settings"];

function doPost(e) {
  let req;
  try { req = JSON.parse(e.postData.contents); } catch (err) { return reply({ error: "Bad request." }); }
  if (SECRET && req.key !== SECRET) return reply({ error: "Unauthorized: GOOGLE_SHEET_SECRET doesn't match SECRET in the script." });
  if (SHEETS.indexOf(req.sheet) < 0) return reply({ error: "Unknown sheet." });

  const lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try {
    const book = SpreadsheetApp.getActiveSpreadsheet();
    const sheet = book.getSheetByName(req.sheet) || book.insertSheet(req.sheet);
    if (req.action === "read") return reply({ result: readData(sheet) });
    if (req.action === "upsert") { upsert(sheet, req.headers, req.records); return reply({ result: req.records.length }); }
    return reply({ error: "Unknown action." });
  } finally {
    lock.releaseLock();
  }
}

function doGet() {
  return reply({ ok: true, note: "Loki's Cookies order sheet is connected." });
}

function readData(sheet) {
  const last = sheet.getLastRow();
  if (last < 2) return [];
  const headers = sheet.getRange(1, 1, 1, sheet.getLastColumn()).getValues()[0];
  const col = headers.indexOf("data") + 1;
  if (col < 1) return [];
  return sheet.getRange(2, col, last - 1, 1).getValues().map(r => String(r[0])).filter(v => v.charAt(0) === "{");
}

function upsert(sheet, headers, records) {
  if (sheet.getLastRow() === 0) {
    sheet.getRange(1, 1, 1, headers.length).setValues([headers]).setFontWeight("bold");
    sheet.setFrozenRows(1);
    sheet.hideColumns(1);                 // id
    sheet.hideColumns(headers.length);    // data
  }
  const width = headers.length;
  const last = sheet.getLastRow();
  const ids = last > 1 ? sheet.getRange(2, 1, last - 1, 1).getValues().map(r => String(r[0])) : [];
  records.forEach(rec => {
    const row = rec.row.slice(0, width).map(safe);
    const i = ids.indexOf(String(rec.id));
    if (i >= 0) sheet.getRange(i + 2, 1, 1, width).setValues([row]);
    else { sheet.appendRow(row); ids.push(String(rec.id)); }
  });
}

/* Keep customer text as plain text: a leading = + - @ would otherwise be read as a formula or number. */
function safe(v) {
  if (typeof v === "string" && /^[=+\-@]/.test(v)) return "'" + v;
  return v;
}

function reply(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}
