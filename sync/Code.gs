// Cross-device sync for Adaptive Mastery. Deploy as a web app: Execute as me, Anyone can access.
// Stores each sync key's progress JSON in Script Properties, split into chunks (one value max ~9 KB).
const CH = 4000;
const okKey = k => /^[\w-]{8,64}$/.test(k || '');
function read_(k) {
  const P = PropertiesService.getScriptProperties(), n = +P.getProperty(k + ':n') || 0;
  let s = ''; for (let i = 0; i < n; i++) s += P.getProperty(k + ':' + i) || '';
  return s || 'null';
}
function write_(k, s) {
  const o = {}, n = Math.ceil(s.length / CH);
  for (let i = 0; i < n; i++) o[k + ':' + i] = s.slice(i * CH, (i + 1) * CH);
  o[k + ':n'] = String(n);
  PropertiesService.getScriptProperties().setProperties(o);
}
const out_ = s => ContentService.createTextOutput(s).setMimeType(ContentService.MimeType.JSON);
function doGet(e) {
  return out_(okKey(e.parameter.k) ? read_('p_' + e.parameter.k) : 'null');
}
function doPost(e) {
  const lock = LockService.getScriptLock(); lock.waitLock(10000);
  try {
    const b = JSON.parse(e.postData.contents);
    if (!okKey(b.k) || !b.data || typeof b.data.updated !== 'number') return out_('{"ok":false}');
    const cur = JSON.parse(read_('p_' + b.k));
    if (cur && cur.updated > b.data.updated) return out_('{"ok":false,"newer":true}'); // newest save wins
    if (cur) write_('b_' + b.k, JSON.stringify(cur)); // keep the previous save as a backup
    write_('p_' + b.k, JSON.stringify(b.data));
    return out_('{"ok":true}');
  } finally { lock.releaseLock(); }
}
