/**
 * The Other Us – Check-in backend (Google Apps Script)
 *
 * Gắn script này vào một Google Sheet có 2 tab:
 *   - "NhanVien": cột A = Mã NV (CLS0001…), cột B = Họ tên, cột C = Bộ phận  (dòng 1 là tiêu đề)
 *   - "Checkin" : script tự tạo nếu chưa có. Cột A = Thời gian, B = Mã NV, C = Họ tên, D = Nguồn
 *
 * Triển khai: Deploy > New deployment > Web app
 *   Execute as: Me   ·   Who has access: Anyone
 * Rồi copy đường link kết thúc bằng /exec.
 *
 * API (đều là GET):
 *   ?action=checkin&code=CLS0001&src=phone   -> check-in một người
 *   ?action=list                              -> danh sách mã đã check-in (cho màn hình Lucky Draw)
 *   ?action=ping                              -> kiểm tra kết nối
 */

var CODE_RE = /^CLS\d{4}$/;
var TZ = 'Asia/Ho_Chi_Minh';

function doGet(e) {
  var p = (e && e.parameter) || {};
  var action = String(p.action || 'ping');
  var out;
  try {
    if (action === 'checkin') out = checkin_(p.code, p.src);
    else if (action === 'list') out = list_();
    else out = { ok: true, pong: true };
  } catch (err) {
    out = { ok: false, err: 'server', msg: String(err) };
  }
  return ContentService.createTextOutput(JSON.stringify(out)).setMimeType(ContentService.MimeType.JSON);
}

function normalize_(raw) {
  var t = String(raw || '').trim().toUpperCase().replace(/\s+/g, '');
  if (/^\d{1,4}$/.test(t)) t = 'CLS' + ('0000' + t).slice(-4);
  return t;
}

function sheet_(name, header) {
  var ss = SpreadsheetApp.getActive();
  var sh = ss.getSheetByName(name);
  if (!sh) {
    sh = ss.insertSheet(name);
    if (header) sh.appendRow(header);
  }
  return sh;
}

function staff_() {
  var sh = SpreadsheetApp.getActive().getSheetByName('NhanVien');
  var map = {};
  if (!sh || sh.getLastRow() < 2) return null;
  var rows = sh.getRange(2, 1, sh.getLastRow() - 1, 3).getValues();
  rows.forEach(function (r) {
    var c = normalize_(r[0]);
    if (c) map[c] = { name: String(r[1] || ''), dept: String(r[2] || '') };
  });
  return map;
}

function checkin_(raw, src) {
  var code = normalize_(raw);
  if (!CODE_RE.test(code)) return { ok: false, err: 'format' };
  var staff = staff_();
  var who = staff ? staff[code] : { name: '', dept: '' };
  if (!who) return { ok: false, err: 'notfound', code: code };

  var lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    var sh = sheet_('Checkin', ['Thời gian', 'Mã NV', 'Họ tên', 'Nguồn']);
    var last = sh.getLastRow();
    if (last >= 2) {
      var vals = sh.getRange(2, 1, last - 1, 2).getValues();
      for (var i = 0; i < vals.length; i++) {
        if (String(vals[i][1]).toUpperCase() === code) {
          return { ok: true, dup: true, code: code, name: who.name, dept: who.dept, time: fmt_(vals[i][0]) };
        }
      }
    }
    var now = new Date();
    sh.appendRow([now, code, who.name, String(src || 'phone').slice(0, 20)]);
    return { ok: true, code: code, name: who.name, dept: who.dept, time: fmt_(now), n: sh.getLastRow() - 1 };
  } finally {
    lock.releaseLock();
  }
}

function list_() {
  var sh = SpreadsheetApp.getActive().getSheetByName('Checkin');
  if (!sh || sh.getLastRow() < 2) return { ok: true, rows: [] };
  var vals = sh.getRange(2, 1, sh.getLastRow() - 1, 2).getValues();
  var rows = vals
    .filter(function (r) { return r[1]; })
    .map(function (r) { return [String(r[1]).toUpperCase(), fmt_(r[0])]; });
  return { ok: true, rows: rows };
}

function fmt_(d) {
  if (!(d instanceof Date)) return String(d || '');
  return Utilities.formatDate(d, TZ, 'HH:mm');
}
