/**
 * Lilt order tracker: paste this into the Google Sheet (Extensions → Apps Script).
 * The website POSTs each paid order here and this adds one row.
 *
 * Setup (see SETUP.md for click-by-click steps):
 *  1. Project Settings → Script properties → add SECRET = the same value as
 *     ORDERS_SHEET_SECRET in Vercel.
 *  2. Deploy → New deployment → Web app → Execute as: Me, Who has access: Anyone.
 *  3. Put the Web app URL in Vercel as ORDERS_SHEET_URL.
 *
 * Columns the website fills are listed in WEBSITE_COLUMNS. Columns after them
 * (Fulfilment, Notes, or any you add) are yours: the script never touches them.
 */
const SHEET_NAME = "Orders";
const WEBSITE_COLUMNS = [
  "Received (IST)", "Name", "Phone", "Email",
  "Big cookies", "Coin jars", "Items", "Amount (₹)",
  "Payment status", "Payment ID", "Order ID", "Logged by",
];
const YOUR_COLUMNS = ["Fulfilment", "Notes"];

function doPost(e) {
  let data;
  try { data = JSON.parse(e.postData.contents); } catch (err) { return reply({ ok: false, error: "bad json" }); }

  const secret = PropertiesService.getScriptProperties().getProperty("SECRET");
  if (!secret || data.secret !== secret) return reply({ ok: false, error: "unauthorized" });

  const lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try {
    const sheet = getSheet();
    const id = String(data.paymentId || "");
    if (!id) return reply({ ok: false, error: "missing paymentId" });

    // Skip duplicates: Razorpay and the website can both report the same payment.
    const idCol = WEBSITE_COLUMNS.indexOf("Payment ID") + 1;
    const last = sheet.getLastRow();
    if (last > 1) {
      const found = sheet.getRange(2, idCol, last - 1, 1).createTextFinder(id).matchEntireCell(true).findNext();
      if (found) return reply({ ok: true, duplicate: true });
    }

    sheet.appendRow([
      Utilities.formatDate(new Date(data.paidAt || Date.now()), "Asia/Kolkata", "yyyy-MM-dd HH:mm"),
      text(data.name), text(data.phone), text(data.email),
      Number(data.big) || 0, Number(data.jar) || 0, text(data.items),
      Number(data.amount) || 0,
      text(data.status), id, text(data.orderId), text(data.source),
      "To do", "",
    ]);
    return reply({ ok: true });
  } finally {
    lock.releaseLock();
  }
}

function getSheet() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  let sheet = ss.getSheetByName(SHEET_NAME);
  if (!sheet) sheet = ss.insertSheet(SHEET_NAME);
  if (sheet.getLastRow() === 0) {
    const headers = WEBSITE_COLUMNS.concat(YOUR_COLUMNS);
    sheet.appendRow(headers);
    sheet.getRange(1, 1, 1, headers.length).setFontWeight("bold");
    sheet.setFrozenRows(1);
    // Phone and IDs stay as text so Sheets doesn't mangle them.
    ["Phone", "Payment ID", "Order ID"].forEach(function (h) {
      sheet.getRange(2, WEBSITE_COLUMNS.indexOf(h) + 1, sheet.getMaxRows() - 1, 1).setNumberFormat("@");
    });
  }
  return sheet;
}

// Stops values like "=SUM(...)" typed by a buyer from running as a formula.
function text(v) {
  const s = String(v == null ? "" : v).slice(0, 300);
  return /^[=+\-@]/.test(s) ? "'" + s : s;
}

function reply(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}

// Run this once from the editor (select setupSheet → Run) to create the header row.
function setupSheet() { getSheet(); }
