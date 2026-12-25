/**
 * Receives enquiries from the website and adds them to this Google Sheet.
 * @OnlyCurrentDoc  Limits this script to the sheet it belongs to.
 *
 * Set-up steps are in README.md. Download as Excel: File > Download > .xlsx
 */
const SHEET_NAME = "Enquiries";
const HEADERS = ["ID", "Submitted at (UTC)", "Name", "Email", "Company", "Job title", "Task", "Message", "Status"];
const TASKS = ["Documents", "Search", "Tickets", "Legacy code", "Other"];
const MAX_PER_HOUR = 30; // across all visitors; Apps Script can't see IP addresses

function doPost(e) {
  try {
    const input = (e && e.parameter) || {};
    if (input.website) return reply_({ ok: true }); // spam trap: save nothing

    const enquiry = validate_(input);
    if (!enquiry) return reply_({ ok: false, error: "invalid" });
    if (!isHuman_(input["cf-turnstile-response"])) return reply_({ ok: false, error: "human" });

    const lock = LockService.getScriptLock();
    lock.waitLock(20000);
    try {
      if (!underLimit_()) return reply_({ ok: false, error: "busy" });
      const row = [Utilities.getUuid(), new Date().toISOString(), enquiry.name, enquiry.email,
        enquiry.company, enquiry.jobTitle, enquiry.task, enquiry.message, "New"];
      const sheet = sheet_();
      sheet.getRange(sheet.getLastRow() + 1, 1, 1, row.length).setValues([row.map(asText_)]);
      SpreadsheetApp.flush();
    } finally {
      lock.releaseLock();
    }
    return reply_({ ok: true });
  } catch (error) {
    console.error("Enquiry could not be saved: " + error.name); // no personal data
    return reply_({ ok: false, error: "failed" });
  }
}

function validate_(input) {
  const get = (key) => String(input[key] || "").replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g, "").trim();
  const v = {
    name: get("name"), email: get("email"), company: get("company"),
    jobTitle: get("jobTitle"), task: get("task"), message: get("message")
  };
  const valid = v.name && v.name.length <= 100 &&
    v.email.length <= 254 && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.email) &&
    v.company && v.company.length <= 150 &&
    v.jobTitle.length <= 100 &&
    TASKS.indexOf(v.task) !== -1 &&
    v.message.length >= 20 && v.message.length <= 3000;
  return valid ? v : null;
}

// Asks Cloudflare whether the visitor passed the check. Nothing is saved without
// it, so a missing TURNSTILE_SECRET script property blocks every enquiry.
function isHuman_(token) {
  const secret = PropertiesService.getScriptProperties().getProperty("TURNSTILE_SECRET");
  if (!secret) throw new Error("TURNSTILE_SECRET is not set");
  if (!token || token.length > 2048) return false;
  const response = UrlFetchApp.fetch("https://challenges.cloudflare.com/turnstile/v0/siteverify", {
    method: "post",
    payload: { secret: secret, response: token }
  });
  return JSON.parse(response.getContentText()).success === true;
}

// A leading apostrophe makes Sheets store the value as text, never a formula.
function asText_(value) {
  return "'" + value;
}

function underLimit_() {
  const cache = CacheService.getScriptCache();
  const key = "count-" + Math.floor(Date.now() / 3600000);
  const count = Number(cache.get(key) || 0);
  if (count >= MAX_PER_HOUR) return false;
  cache.put(key, String(count + 1), 3600);
  return true;
}

function sheet_() {
  const book = SpreadsheetApp.getActiveSpreadsheet();
  const sheet = book.getSheetByName(SHEET_NAME) || book.insertSheet(SHEET_NAME);
  if (sheet.getLastRow() === 0) {
    sheet.getRange(1, 1, 1, HEADERS.length).setValues([HEADERS]).setFontWeight("bold");
    sheet.setFrozenRows(1);
  }
  return sheet;
}

function reply_(body) {
  return ContentService.createTextOutput(JSON.stringify(body)).setMimeType(ContentService.MimeType.JSON);
}
