/**
 * BinWin - Partner inquiries -> Google Sheet (+ email notification)
 * Paste into the Apps Script editor of the Google Sheet (Extensions > Apps Script).
 */
var SHEET_NAME   = "Partner Inquiries";
var NOTIFY_EMAIL = "partnerships@binwin.earth"; // CHANGE: who should be emailed (comma-separate for many, or "" for none)

var HEADERS = ["Submitted (IST)", "Organization", "Type", "Contact Person", "Email",
               "Phone", "City", "State", "Website / Profile Link", "Message", "Page"];

function doPost(e) {
  try {
    var d = JSON.parse(e.postData.contents);

    if (d.website_hp) return out_({ ok: true });            // honeypot: bot, ignore silently

    // server-side validation
    var req = ["org_name", "contact_person", "email", "phone", "city", "state", "message"];
    for (var i = 0; i < req.length; i++) {
      if (!d[req[i]] || String(d[req[i]]).trim() === "") return out_({ ok: false, error: "Missing " + req[i] });
    }
    if (!/^\S+@\S+\.\S+$/.test(d.email)) return out_({ ok: false, error: "Invalid email" });

    var row = [
      Utilities.formatDate(new Date(), "Asia/Kolkata", "yyyy-MM-dd HH:mm:ss"),
      clean_(d.org_name), clean_(d.org_type), clean_(d.contact_person), clean_(d.email),
      clean_(d.phone), clean_(d.city), clean_(d.state), clean_(d.profile_link),
      clean_(d.message, 2000), clean_(d.page)
    ];

    var lock = LockService.getScriptLock();
    lock.waitLock(10000);
    try {
      var ss = SpreadsheetApp.getActiveSpreadsheet();
      var sh = ss.getSheetByName(SHEET_NAME) || ss.insertSheet(SHEET_NAME);
      if (sh.getLastRow() === 0) {
        sh.appendRow(HEADERS);
        sh.getRange(1, 1, 1, HEADERS.length).setFontWeight("bold");
        sh.setFrozenRows(1);
      }
      sh.appendRow(row);
    } finally {
      lock.releaseLock();
    }

    if (NOTIFY_EMAIL) {
      MailApp.sendEmail({
        to: NOTIFY_EMAIL,
        replyTo: d.email,
        subject: "New partnership request from " + d.org_name,
        body: HEADERS.map(function (h, i) { return h + ": " + row[i]; }).join("\n")
      });
    }
    return out_({ ok: true });
  } catch (err) {
    return out_({ ok: false, error: String(err) });
  }
}

// Optional: open the web app URL in a browser to confirm it is deployed.
function doGet() { return out_({ ok: true, service: "partner-inquiries" }); }

function out_(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}

// Trim, cap length, and stop spreadsheet formula injection (=, +, -, @ at the start).
function clean_(v, max) {
  var s = String(v == null ? "" : v).trim().slice(0, max || 300);
  return /^[=+\-@]/.test(s) ? "'" + s : s;
}
