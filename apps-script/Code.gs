/**
 * The Other Us – Check-in backend (Google Apps Script)
 *
 * Gắn script này vào file Google Sheet "Đăng ký tham gia tiệc cuối năm 2026".
 * Danh sách nhân viên được đọc thẳng từ các tab cơ sở (Hàng Thùng, Hàng Buồm):
 * dòng tiêu đề có các cột "Họ và tên", "Mã NV", "Bộ phận".
 * Lượt check-in được ghi vào tab "Checkin" (script tự tạo và khoá tab này).
 *
 * Triển khai: Triển khai > Tùy chọn triển khai mới > Ứng dụng web
 *   Thực thi với tư cách: Tôi   ·   Người có quyền truy cập: Bất kỳ ai
 *
 * API (GET):
 *   ?action=checkin&code=CLS0001          -> check-in (công khai, chỉ trả tên của đúng mã đó)
 *   ?action=staff&key=...                 -> toàn bộ danh sách nhân viên (cần khoá)
 *   ?action=list&key=...                  -> danh sách đã check-in (cần khoá)
 *   ?action=ping                          -> kiểm tra kết nối
 */

// Khoá dùng cho màn hình Lucky Draw. Đổi thành chuỗi riêng của bạn trước khi triển khai.
var ADMIN_KEY = 'DOI-KHOA-NAY';

var BRANCH_TABS = ['Hàng Thùng', 'Hàng Buồm'];
var CODE_RE = /^CLS\d{4}$/;
var TZ = 'Asia/Ho_Chi_Minh';

function doGet(e) {
  var p = (e && e.parameter) || {};
  var action = String(p.action || 'ping');
  var out;
  try {
    if (action === 'checkin') out = checkin_(p.code, p.src);
    else if (action === 'staff' || action === 'list') {
      if (String(p.key || '') !== ADMIN_KEY || ADMIN_KEY === 'DOI-KHOA-NAY') out = { ok: false, err: 'key' };
      else out = action === 'staff' ? { ok: true, staff: staffList_() } : list_();
    } else out = { ok: true, pong: true };
  } catch (err) {
    out = { ok: false, err: 'server', msg: String(err) };
  }
  return ContentService.createTextOutput(JSON.stringify(out)).setMimeType(ContentService.MimeType.JSON);
}

function normalize_(raw) {
  var t = String(raw || '').trim().toUpperCase().replace(/\s+/g, '');
  var m = t.match(/CLS\d{4}/);
  if (m) return m[0];
  if (/^\d{1,4}$/.test(t)) return 'CLS' + ('0000' + t).slice(-4);
  return t;
}

/** Đọc danh sách nhân viên từ các tab cơ sở (lưu đệm 2 phút). */
function staffList_() {
  var cache = CacheService.getScriptCache();
  var hit = cache.get('staff');
  if (hit) return JSON.parse(hit);
  var ss = SpreadsheetApp.getActive();
  var out = [], seen = {};
  BRANCH_TABS.forEach(function (tab) {
    var sh = ss.getSheetByName(tab);
    if (!sh) return;
    var vals = sh.getDataRange().getDisplayValues();
    var h = -1, cName = -1, cCode = -1, cDept = -1;
    for (var i = 0; i < vals.length && h < 0; i++) {
      for (var j = 0; j < vals[i].length; j++) {
        var v = String(vals[i][j]).trim().toLowerCase();
        if (v === 'mã nv') { h = i; cCode = j; }
      }
      if (h >= 0) {
        vals[h].forEach(function (x, j) {
          var v = String(x).trim().toLowerCase();
          if (v === 'họ và tên' || v === 'họ tên') cName = j;
          if (v === 'bộ phận') cDept = j;
        });
      }
    }
    if (h < 0) return;
    for (var r = h + 1; r < vals.length; r++) {
      var code = normalize_(vals[r][cCode]);
      if (!CODE_RE.test(code) || seen[code]) continue;
      seen[code] = 1;
      out.push([code, String(cName >= 0 ? vals[r][cName] : '').trim(), [String(cDept >= 0 ? vals[r][cDept] : '').trim(), tab].filter(String).join(' · ')]);
    }
  });
  cache.put('staff', JSON.stringify(out), 120);
  return out;
}

function checkinSheet_() {
  var ss = SpreadsheetApp.getActive();
  var sh = ss.getSheetByName('Checkin');
  if (!sh) {
    sh = ss.insertSheet('Checkin');
    sh.appendRow(['Thời gian', 'Mã NV', 'Họ tên', 'Bộ phận', 'Nguồn']);
    sh.setFrozenRows(1);
    try {
      var pr = sh.protect().setDescription('Chỉ script check-in được ghi');
      pr.removeEditors(pr.getEditors());
      if (pr.canDomainEdit()) pr.setDomainEdit(false);
    } catch (e) {}
  }
  return sh;
}

function checkin_(raw, src) {
  var code = normalize_(raw);
  if (!CODE_RE.test(code)) return { ok: false, err: 'format' };
  var who = null;
  staffList_().some(function (s) { if (s[0] === code) { who = s; return true; } return false; });
  if (!who) return { ok: false, err: 'notfound', code: code };

  var lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    var sh = checkinSheet_();
    var last = sh.getLastRow();
    if (last >= 2) {
      var vals = sh.getRange(2, 1, last - 1, 2).getValues();
      for (var i = 0; i < vals.length; i++) {
        if (String(vals[i][1]).toUpperCase() === code) {
          return { ok: true, dup: true, code: code, name: who[1], dept: who[2], time: fmt_(vals[i][0]) };
        }
      }
    }
    var now = new Date();
    sh.appendRow([now, code, who[1], who[2], String(src || 'phone').slice(0, 20)]);
    return { ok: true, code: code, name: who[1], dept: who[2], time: fmt_(now), n: sh.getLastRow() - 1 };
  } finally {
    lock.releaseLock();
  }
}

function list_() {
  var sh = SpreadsheetApp.getActive().getSheetByName('Checkin');
  if (!sh || sh.getLastRow() < 2) return { ok: true, rows: [] };
  var vals = sh.getRange(2, 1, sh.getLastRow() - 1, 2).getValues();
  return {
    ok: true,
    rows: vals.filter(function (r) { return r[1]; }).map(function (r) { return [String(r[1]).toUpperCase(), fmt_(r[0])]; })
  };
}

function fmt_(d) {
  if (!(d instanceof Date)) return String(d || '');
  return Utilities.formatDate(d, TZ, 'HH:mm');
}
