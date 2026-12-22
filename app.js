
/* =========================================================================
   KELASKU RPL — JavaScript.html
   SPA murni: semua halaman dirender di shell, navigasi 0 ms (tanpa google.script.run).
   Optimistic UI: UI + localStorage diperbarui seketika, server disinkronkan di latar belakang.
   Tidak memakai window.open / location.href (aman di iframe Blogger).
   ========================================================================= */
'use strict';
const $ = s => document.querySelector(s);
const esc = v => String(v == null ? '' : v).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const uuid = () => (window.crypto && crypto.randomUUID) ? crypto.randomUUID() : 'id-' + Date.now().toString(36) + Math.random().toString(36).slice(2, 10);
const BLN = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];
const BLN_F = ['Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni', 'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'];
const fd = v => { const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(v || ''); return m ? (+m[3]) + ' ' + BLN[+m[2] - 1] + ' ' + m[1] : esc(v || '-'); };
const pad = n => String(n).padStart(2, '0');
const todayStr = () => { const d = new Date(); return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()); };
const rp = n => 'Rp ' + Number(n || 0).toLocaleString('id-ID');
const num = n => Number(n || 0);
const waNum = n => { n = String(n || '').replace(/\D/g, ''); return n.startsWith('0') ? '62' + n.slice(1) : n; };
const debounce = (f, ms) => { let t; return (...a) => { clearTimeout(t); t = setTimeout(() => f(...a), ms); }; };

/* ---------- Ikon SVG (satu paket, gaya garis) ---------- */
const IC = {
  dash: '<rect x="3" y="3" width="7" height="9"/><rect x="14" y="3" width="7" height="5"/><rect x="14" y="12" width="7" height="9"/><rect x="3" y="16" width="7" height="5"/>',
  users: '<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75"/>',
  cal: '<rect x="3" y="4" width="18" height="18" rx="2"/><path d="M16 2v4M8 2v4M3 10h18M9 16l2 2 4-4"/>',
  book: '<path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2zM22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z"/>',
  wallet: '<path d="M21 12V7H5a2 2 0 0 1 0-4h14v4M3 5v14a2 2 0 0 0 2 2h16v-5M18 12a2 2 0 0 0 0 4h4v-4z"/>',
  clip: '<rect x="8" y="2" width="8" height="4" rx="1"/><path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2M12 11h4M12 16h4M8 11h.01M8 16h.01"/>',
  cap: '<path d="M22 10 12 5 2 10l10 5 10-5zM6 12v5c3 3 9 3 12 0v-5"/>',
  trophy: '<path d="M6 9H4.5a2.5 2.5 0 0 1 0-5H6M18 9h1.5a2.5 2.5 0 0 0 0-5H18M4 22h16M10 14.66V17c0 .55-.47.98-.97 1.21C7.85 18.75 7 20.24 7 22M14 14.66V17c0 .55.47.98.97 1.21C16.15 18.75 17 20.24 17 22M18 2H6v7a6 6 0 0 0 12 0V2z"/>',
  heart: '<path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7z"/>',
  chat: '<path d="M7.9 20A9 9 0 1 0 4 16.1L2 22z"/>',
  file: '<path d="M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7zM14 2v4a2 2 0 0 0 2 2h4M10 9H8M16 13H8M16 17H8"/>',
  shield: '<path d="M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z"/>',
  out: '<path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4M16 17l5-5-5-5M21 12H9"/>',
  sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41"/>',
  moon: '<path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9z"/>',
  menu: '<path d="M4 12h16M4 6h16M4 18h16"/>', plus: '<path d="M5 12h14M12 5v14"/>', x: '<path d="M18 6 6 18M6 6l12 12"/>', check: '<path d="M20 6 9 17l-5-5"/>',
  search: '<circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/>',
  trash: '<path d="M3 6h18M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/>',
  edit: '<path d="M17 3a2.85 2.83 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5z"/>',
  dl: '<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4M7 10l5 5 5-5M12 15V3"/>', ul: '<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4M17 8l-5-5-5 5M12 3v12"/>',
  warn: '<path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3M12 9v4M12 17h.01"/>',
  refresh: '<path d="M3 12a9 9 0 0 1 9-9 9.75 9.75 0 0 1 6.74 2.74L21 8M21 3v5h-5M21 12a9 9 0 0 1-9 9 9.75 9.75 0 0 1-6.74-2.74L3 16M8 16H3v5"/>',
  more: '<circle cx="5" cy="12" r="1"/><circle cx="12" cy="12" r="1"/><circle cx="19" cy="12" r="1"/>'
};
const ic = n => '<svg class="i" viewBox="0 0 24 24" aria-hidden="true">' + IC[n] + '</svg>';

/* ---------- State ---------- */
const SHEETS = ['Siswa', 'Presensi', 'Jurnal', 'Nilai', 'Prestasi', 'Pelanggaran', 'Konseling', 'KomunikasiOrtu', 'Pengurus', 'Jadwal', 'Agenda', 'Inventaris', 'TagihanKas', 'TransaksiKas'];
const STATUS = ['Hadir', 'Sakit', 'Izin', 'Alpa', 'Dispensasi', 'Bolos'];
const S = { token: null, user: null, settings: {}, perm: {}, tahun: '', semester: 'Ganjil', rev: 0, data: {}, kas: null, page: 'dashboard', hist: [], tab: {}, q: {}, lim: {}, ver: 0, rendered: {}, pend: 0, chain: Promise.resolve(), files: {}, draft: null, sis: {}, memo: {}, updated: null };
const D = k => S.data[k] || [];
const D0 = k => (S.data[k] = S.data[k] || []);
const lv = m => S.perm[m] || null;
const rd = m => lv(m) === 'kelola' || lv(m) === 'lihat';
const wr = m => lv(m) === 'kelola';
const nm = id => (S.sis[id] || {}).nama || '(tidak ada)';
const aktif = () => D('Siswa').filter(s => s.status !== 'Nonaktif').sort((a, b) => String(a.nama).localeCompare(b.nama));

/* ---------- Komunikasi server ---------- */
const inflight = {};
function rpc(fn, ...args) {
  const baca = /^api(Rev|Bootstrap|GetFile)$/.test(fn), key = baca ? fn + JSON.stringify(args) : '';
  if (baca && inflight[key]) return inflight[key];
  const p = (async () => {
    let r;
    const stop = new AbortController(), t = setTimeout(() => stop.abort(), 90000);
    try {
      const res = await fetch(window.GAS_URL, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify({ fn, args }), signal: stop.signal });
      r = await res.json();
    } catch (e) { throw new Error('Koneksi ke server gagal.'); }
    finally { clearTimeout(t); }
    if (r && r.code === 'SESI') { sessionExpired(); throw new Error(r.message); }
    if (r && r.success === false) throw new Error(r.message || 'Terjadi kesalahan.');
    return r && r.data !== undefined ? r.data : r;
  })();
  if (baca) { inflight[key] = p; const done = () => delete inflight[key]; p.then(done, done); }
  return p;
}
function setSync(st) {
  const el = $('#sync'); if (!el) return;
  el.textContent = st === 'err' ? 'Gagal sinkron' : S.pend > 0 ? 'Menyimpan…' : 'Tersimpan';
}
/** Antrean serial: urutan tulis terjaga, UI tidak pernah menunggu. */
function qsync(job) {
  S.pend++; setSync();
  S.chain = S.chain.then(job).then(() => { S.pend--; setSync(); }).catch(e => { S.pend--; setSync('err'); toast(e.message || 'Gagal menyimpan. Memuat ulang data…', 'err'); resync(); });
}
function adoptRev(rv) { if (!rv) return; if (S.rev === rv.prev) S.rev = rv.next; else resync(); cacheSaveSoon(); }
function mergeRows(map) {
  Object.keys(map || {}).forEach(sh => (map[sh] || []).forEach(r => { const l = D0(sh); const i = l.findIndex(x => x.id === r.id); if (i > -1) l[i] = r; else l.push(r); }));
  refresh(true);
}

/* ---------- Cache lokal (stale-while-revalidate) ---------- */
const ckey = () => 'krpl_' + (S.user && S.user.id) + '_' + S.tahun;
function cacheLoad() { try { const c = JSON.parse(localStorage.getItem(ckey()) || 'null'); if (c && Date.now() - c.t < 21600000) return c; } catch (e) { } return null; }
function cacheSave() { try { localStorage.setItem(ckey(), JSON.stringify({ t: Date.now(), rev: S.rev, data: S.data, kas: S.kas })); } catch (e) { } }
const cacheSaveSoon = debounce(cacheSave, 1200);
function cacheWipe() { try { Object.keys(localStorage).filter(k => k.indexOf('krpl_') === 0 && k.indexOf('krpl_pref') !== 0).forEach(k => localStorage.removeItem(k)); } catch (e) { } }

/* ---------- Toast, modal, konfirmasi ---------- */
function toast(msg, type) {
  const t = document.createElement('div'); t.className = 'toast ' + (type || ''); t.textContent = msg; $('#toasts').appendChild(t);
  setTimeout(() => t.remove(), type === 'err' ? 5000 : 2200);
}
let modalOnClose = null;
function openModal(html, onClose) {
  closeModal(); modalOnClose = onClose || null;
  $('#modal-root').innerHTML = '<div class="ov" id="ov"><div class="modal" role="dialog" aria-modal="true">' + html + '</div></div>';
  const f = $('#modal-root').querySelector('input:not([type=hidden]):not([type=file]),select,textarea,button.primary'); if (f) setTimeout(() => f.focus(), 30);
}
function closeModal() { $('#modal-root').innerHTML = ''; if (modalOnClose) { const f = modalOnClose; modalOnClose = null; f(); } }
function askConfirm(msg, okLabel, withReason) {
  return new Promise(ok => {
    openModal('<h2>Konfirmasi</h2><p>' + esc(msg) + '</p>' + (withReason ? '<label for="cr">Alasan (wajib)</label><input id="cr" maxlength="200">' : '') +
      '<div class="mf"><button class="btn" data-a="cno">Batal</button><button class="btn danger" data-a="cyes">' + esc(okLabel || 'Ya, lanjutkan') + '</button></div>');
    window.__c = r => { if (r && withReason) { const v = ($('#cr').value || '').trim(); if (v.length < 3) { $('#cr').classList.add('bad'); return; } closeModal(); ok(v); } else { closeModal(); ok(r ? true : false); } };
  });
}

/* ---------- Tema ---------- */
function applyTheme(t) { document.documentElement.setAttribute('data-theme', t); $('#btnTheme').innerHTML = ic(t === 'dark' ? 'sun' : 'moon'); try { localStorage.setItem('krpl_pref_theme', t); } catch (e) { } }
function initTheme() { let t = 'light'; try { t = localStorage.getItem('krpl_pref_theme') || (matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'); } catch (e) { } applyTheme(t); }

/* ---------- Autentikasi ---------- */
function sessionExpired() { if (!S.token) return; S.token = null; toast('Sesi berakhir. Silakan masuk kembali.', 'err'); showLogin(); }
function showLogin() { cacheWipe(); $('#app').hidden = true; $('#login').hidden = false; $('#lp').value = ''; S.data = {}; S.user = null; }
async function doLogin(e) {
  e.preventDefault(); const b = $('#lbtn'), er = $('#lerr'); er.hidden = true;
  const u = $('#lu').value.trim(), p = $('#lp').value; if (!u || !p) { er.textContent = 'Username dan sandi wajib diisi.'; er.hidden = false; return; }
  b.disabled = true; b.textContent = 'Memeriksa…';
  try {
    const r = await rpc('apiLogin', u, p);
    S.token = r.token; S.user = r.user; S.settings = r.settings; S.perm = r.perm; S.rev = r.rev;
    let tp = null, ts = null; try { tp = localStorage.getItem('krpl_pref_tahun'); ts = localStorage.getItem('krpl_pref_sem'); } catch (x) { }
    const th = (r.settings.daftar_tahun || '').split(',');
    S.tahun = th.indexOf(tp) > -1 ? tp : r.tahun; S.semester = ts || r.settings.semester_aktif || 'Ganjil';
    $('#login').hidden = true; $('#app').hidden = false; buildApp();
    if (S.user.wajib_ganti) await forcePassword();
    go('dashboard'); loadData(r.tahun === S.tahun ? r.rev : 0);
  } catch (x) { er.textContent = x.message; er.hidden = false; }
  b.disabled = false; b.textContent = 'Masuk';
}
function forcePassword() {
  return new Promise(ok => {
    openModal('<h2>Ganti sandi</h2><p class="muted">Demi keamanan, ganti sandi sementara Anda terlebih dahulu.</p><label for="pw0">Sandi sementara</label><input id="pw0" type="password" autocomplete="current-password"><label for="pw1">Sandi baru (min. 8 karakter)</label><input id="pw1" type="password" autocomplete="new-password"><label for="pw2">Ulangi sandi baru</label><input id="pw2" type="password" autocomplete="new-password"><div id="pwe" class="err" role="alert" hidden></div><div class="mf"><button class="btn primary" id="pwb">Simpan sandi</button></div>');
    $('#pwb').onclick = async () => {
      const e = $('#pwe'); e.hidden = true;
      if ($('#pw1').value.length < 8) { e.textContent = 'Sandi baru minimal 8 karakter.'; e.hidden = false; return; }
      if ($('#pw1').value !== $('#pw2').value) { e.textContent = 'Pengulangan sandi tidak sama.'; e.hidden = false; return; }
      $('#pwb').disabled = true;
      try { await rpc('apiChangePassword', S.token, $('#pw0').value, $('#pw1').value); S.user.wajib_ganti = false; modalOnClose = null; closeModal(); toast('Sandi berhasil diganti', 'ok'); ok(); }
      catch (x) { e.textContent = x.message; e.hidden = false; $('#pwb').disabled = false; }
    };
  });
}
async function doLogout() { const t = S.token; S.token = null; try { rpc('apiLogout', t).catch(() => {}); } catch (e) { } showLogin(); }

/* ---------- Muat data ---------- */
async function loadData(knownRev) {
  const c = cacheLoad();
  if (c) { applyData({ data: c.data, kas: c.kas, rev: c.rev }); if (knownRev && c.rev === knownRev) { stamp(); return; } } else showSkeleton();
  try {
    const r = await rpc('apiBootstrap', S.token, S.tahun, c ? c.rev : 0);
    if (!r.unchanged) { S.settings = r.settings; S.perm = r.perm; applyData(r); } else S.rev = r.rev;
    cacheSave(); stamp();
  } catch (e) { if (!c) toast(e.message, 'err'); }
}
let resyncing = false;
async function resync() {
  if (resyncing || !S.token) return; resyncing = true;
  try { await S.chain; const r = await rpc('apiBootstrap', S.token, S.tahun, 0); S.settings = r.settings; applyData(r); cacheSave(); stamp(); setSync(); } catch (e) { }
  resyncing = false;
}
function applyData(r) { S.data = r.data; S.kas = r.kas; S.rev = r.rev; refresh(true); }
function stamp() { S.updated = new Date(); const f = $('#foot'); if (f) f.textContent = 'Data diperbarui ' + pad(S.updated.getHours()) + ':' + pad(S.updated.getMinutes()) + ' • Kelasku RPL'; }
function showSkeleton() { $('#pg-dashboard').innerHTML = '<div class="grid g2 g5">' + '<div class="skel"></div>'.repeat(5) + '</div><div class="grid g-md3 mt">' + '<div class="skel" style="height:240px"></div>'.repeat(3) + '</div>'; }
setInterval(async () => {
  if (!S.token || document.hidden || S.pend) return;
  try { const r = await rpc('apiRev', S.token); if (r.rev !== S.rev) resync(); } catch (e) { }
}, 45000);
document.addEventListener('visibilitychange', () => { if (!document.hidden && S.token && !S.pend) rpc('apiRev', S.token).then(r => { if (r.rev !== S.rev) resync(); }).catch(() => { }); });

/* ---------- Navigasi SPA ---------- */
const PAGES = {
  dashboard: { t: 'Overview', i: 'dash', ok: () => true },
  siswa: { t: 'Data Siswa', i: 'users', ok: () => wr('siswa'), tabs: ['Siswa'] },
  presensi: { t: 'Presensi', i: 'cal', ok: () => rd('presensi'), custom: 'presensi' },
  jurnal: { t: 'Jurnal Kelas', i: 'book', ok: () => rd('jurnal'), tabs: ['Jurnal'] },
  admin: { t: 'Administrasi', i: 'clip', ok: () => rd('agenda') || rd('admin'), tabs: ['Agenda', 'Jadwal', 'Piket', 'Pengurus', 'Inventaris'] },
  kas: { t: 'Uang Kas', i: 'wallet', ok: () => !!lv('kas'), custom: 'kas' },
  nilai: { t: 'Akademik', i: 'cap', ok: () => rd('nilai'), tabs: ['Nilai'] },
  prestasi: { t: 'Prestasi & Pelanggaran', i: 'trophy', ok: () => rd('prestasi') || rd('pelanggaran'), tabs: ['Prestasi', 'Pelanggaran'] },
  bk: { t: 'Bimbingan Konseling', i: 'heart', ok: () => rd('bk'), tabs: ['Konseling'] },
  ortu: { t: 'Komunikasi Orang Tua', i: 'chat', ok: () => rd('ortu'), tabs: ['KomunikasiOrtu'] },
  laporan: { t: 'Laporan', i: 'file', ok: () => Object.keys(REPMOD).some(k => rd(REPMOD[k])), custom: 'laporan' },
  akun: { t: 'Akun & Pengaturan', i: 'shield', ok: () => wr('users'), custom: 'akun' }
};
const REPMOD = { siswa: 'siswa', presensi: 'presensi', nilai: 'nilai', prestasi: 'prestasi', pelanggaran: 'pelanggaran', jurnal: 'jurnal', kas: 'kas' };
const allowed = p => PAGES[p] && PAGES[p].ok();
function buildApp() {
  $('#ic-brand2').innerHTML = ic('cap'); $('#btnMenu').innerHTML = ic('menu'); $('#btnRefresh').innerHTML = ic('refresh'); $('#btnLogout').innerHTML = ic('out');
  const ks = Object.keys(PAGES).filter(allowed);
  $('#nav').innerHTML = ks.map(k => '<button data-a="go" data-k="' + k + '" id="nv-' + k + '">' + ic(PAGES[k].i) + '<span>' + esc(PAGES[k].t) + '</span></button>').join('');
  const bn = ['dashboard', 'presensi', 'kas', 'jurnal'].filter(allowed).slice(0, 4);
  $('#bnav').innerHTML = bn.map(k => '<button data-a="go" data-k="' + k + '" id="bn-' + k + '">' + ic(PAGES[k].i) + '<span>' + esc(PAGES[k].t.split(' ')[0]) + '</span></button>').join('') + '<button data-a="menu">' + ic('more') + '<span>Menu</span></button>';
  $('#content').innerHTML = Object.keys(PAGES).map(k => '<section class="page" id="pg-' + k + '" hidden></section>').join('');
  $('#quote').textContent = S.settings.kutipan || '';
  const th = (S.settings.daftar_tahun || S.tahun).split(',').map(x => x.trim());
  $('#selTahun').innerHTML = th.map(t => '<option' + (t === S.tahun ? ' selected' : '') + '>' + esc(t) + '</option>').join('');
  $('#selSem').value = S.semester; S.rendered = {}; S.hist = [];
}
function go(pg, back) {
  if (!allowed(pg)) pg = 'dashboard';
  if (!back && S.page && S.page !== pg) S.hist.push(S.page);
  S.page = pg;
  document.querySelectorAll('.page').forEach(e => e.hidden = e.id !== 'pg-' + pg);
  document.querySelectorAll('.nav button,.bnav button').forEach(b => b.classList.toggle('on', b.dataset.k === pg));
  $('#pageTitle').textContent = PAGES[pg].t;
  if (S.rendered[pg] !== S.ver) renderPage(pg);
  closeDrawer(); window.scrollTo(0, 0);
}
function openDrawer() { $('#sidebar').classList.add('open'); $('#scrim').classList.add('on'); }
function closeDrawer() { $('#sidebar').classList.remove('open'); $('#scrim').classList.remove('on'); }
/** Dipanggil setiap data lokal berubah (optimistik maupun dari server). */
function refresh(silent) {
  S.ver++; S.memo = {}; S.sis = {}; D('Siswa').forEach(s => S.sis[s.id] = s);
  if (S.token && !$('#app').hidden && PAGES[S.page]) renderPage(S.page);
  if (!silent) cacheSaveSoon();
}
function renderPage(pg) {
  const P = PAGES[pg], el = $('#pg-' + pg); if (!el) return;
  Object.keys(CH).forEach(k => { CH[k].destroy(); delete CH[k]; });
  if (pg === 'dashboard') renderDashboard(el);
  else if (P.tabs) renderGeneric(pg, el);
  else if (P.custom === 'presensi') renderPresensi(el);
  else if (P.custom === 'kas') renderKas(el);
  else if (P.custom === 'laporan') renderLaporan(el);
  else if (P.custom === 'akun') renderAkun(el);
  S.rendered[pg] = S.ver;
}

/* =========================================================================
   MODUL GENERIK (tabel + cari + form + CRUD optimistik)
   f: [kunci, label, tipe, opsi]  tipe: text|tel|area|date|num|select|siswa|file
   ========================================================================= */
const SIS = { req: 1 };
const M = {
  Siswa: { sheet: 'Siswa', mod: 'siswa', judul: 'Siswa', kol: ['nis', 'nama', 'jk', 'hp_ortu', 'status'], cari: 1, sort: ['nama', 'asc'], f: [
    ['nis', 'NIS', 'text', { req: 1, mono: 1 }], ['nisn', 'NISN', 'text', { mono: 1 }], ['nama', 'Nama lengkap', 'text', { req: 1, full: 1 }], ['jk', 'Jenis kelamin', 'select', { o: ['L', 'P'] }],
    ['tempat_lahir', 'Tempat lahir', 'text'], ['tanggal_lahir', 'Tanggal lahir', 'date'], ['alamat', 'Alamat', 'area', { full: 1 }], ['hp', 'HP siswa', 'tel'], ['hp_ortu', 'HP orang tua', 'tel'],
    ['nama_ayah', 'Nama ayah', 'text'], ['nama_ibu', 'Nama ibu', 'text'], ['pendidikan_asal', 'Pendidikan asal', 'text'], ['status', 'Status', 'select', { o: ['Aktif', 'Nonaktif'], def: 'Aktif', badge: 1 }],
    ['foto_id', 'Foto siswa', 'file', { kind: 'foto', full: 1 }]] },
  Jurnal: { sheet: 'Jurnal', mod: 'jurnal', judul: 'Jurnal', kol: ['tanggal', 'jenis', 'uraian', 'kebersihan'], sort: ['tanggal', 'desc'], f: [
    ['tanggal', 'Tanggal', 'date', { req: 1, def: 'today' }], ['jenis', 'Jenis', 'select', { req: 1, o: ['Kegiatan harian', 'Kondisi kelas', 'Kebersihan', 'Piket', 'Kejadian khusus'] }],
    ['uraian', 'Uraian', 'area', { req: 1, full: 1 }], ['kebersihan', 'Kebersihan kelas', 'select', { o: ['Sangat bersih', 'Bersih', 'Cukup', 'Kurang'] }], ['foto_id', 'Foto dokumentasi', 'file', { kind: 'dokumentasi', full: 1 }]] },
  Agenda: { sheet: 'Agenda', mod: 'agenda', judul: 'Agenda', kol: ['tanggal', 'judul', 'uraian', 'status'], sort: ['tanggal', 'desc'], f: [
    ['tanggal', 'Tanggal', 'date', { req: 1, def: 'today' }], ['judul', 'Judul', 'text', { req: 1 }], ['uraian', 'Uraian', 'area', { full: 1 }], ['status', 'Status', 'select', { o: ['Direncanakan', 'Berlangsung', 'Selesai', 'Batal'], def: 'Direncanakan', badge: 1 }]] },
  Jadwal: { sheet: 'Jadwal', mod: 'admin', judul: 'Jadwal Pelajaran', tab: 'Jadwal Pelajaran', filter: r => String(r.jenis).toLowerCase() === 'pelajaran', preset: { jenis: 'Pelajaran' }, kol: ['hari', 'jam', 'mapel_atau_tugas', 'guru_atau_siswa_id'], sort: ['hari', 'asc'], f: [
    ['hari', 'Hari', 'select', { req: 1, o: ['Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu'] }], ['jam', 'Jam', 'text'], ['mapel_atau_tugas', 'Mata pelajaran', 'text', { req: 1 }], ['guru_atau_siswa_id', 'Guru', 'text']] },
  Piket: { sheet: 'Jadwal', mod: 'agenda', judul: 'Piket', tab: 'Piket', filter: r => String(r.jenis).toLowerCase() === 'piket', preset: { jenis: 'Piket' }, kol: ['hari', 'mapel_atau_tugas', 'guru_atau_siswa_id'], sort: ['hari', 'asc'], f: [
    ['hari', 'Hari', 'select', { req: 1, o: ['Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu'] }], ['mapel_atau_tugas', 'Tugas piket', 'text', { req: 1 }], ['guru_atau_siswa_id', 'Petugas', 'siswa']] },
  Pengurus: { sheet: 'Pengurus', mod: 'admin', judul: 'Pengurus', kol: ['siswa_id', 'jabatan'], sort: ['jabatan', 'asc'], f: [
    ['siswa_id', 'Siswa', 'siswa', SIS], ['jabatan', 'Jabatan', 'select', { req: 1, o: ['Ketua', 'Wakil Ketua', 'Sekretaris 1', 'Sekretaris 2', 'Bendahara 1', 'Bendahara 2', 'Seksi'] }]] },
  Inventaris: { sheet: 'Inventaris', mod: 'admin', judul: 'Inventaris', kol: ['nama', 'jumlah', 'kondisi', 'keterangan'], sort: ['nama', 'asc'], f: [
    ['nama', 'Nama barang', 'text', { req: 1 }], ['jumlah', 'Jumlah', 'num', { req: 1, min: 0 }], ['kondisi', 'Kondisi', 'select', { o: ['Baik', 'Rusak ringan', 'Rusak berat'] }], ['keterangan', 'Keterangan', 'area', { full: 1 }]] },
  Nilai: { sheet: 'Nilai', mod: 'nilai', judul: 'Nilai', kol: ['siswa_id', 'mapel', 'jenis', 'judul', 'skor', 'semester'], sort: ['dibuat', 'desc'], extra: extraNilai, f: [
    ['siswa_id', 'Siswa', 'siswa', SIS], ['mapel', 'Mata pelajaran', 'text', { req: 1 }], ['jenis', 'Jenis', 'select', { req: 1, o: ['Tugas', 'Sumatif', 'Praktik'] }], ['judul', 'Judul penilaian', 'text'],
    ['skor', 'Skor (0-100)', 'num', { req: 1, min: 0, max: 100 }], ['semester', 'Semester', 'select', { o: ['Ganjil', 'Genap'], def: 'sem' }]] },
  Prestasi: { sheet: 'Prestasi', mod: 'prestasi', judul: 'Prestasi', kol: ['siswa_id', 'tanggal', 'nama', 'tingkat', 'peringkat'], sort: ['tanggal', 'desc'], f: [
    ['siswa_id', 'Siswa', 'siswa', SIS], ['tanggal', 'Tanggal', 'date', { def: 'today' }], ['nama', 'Nama prestasi/lomba', 'text', { req: 1, full: 1 }], ['tingkat', 'Tingkat', 'select', { o: ['Sekolah', 'Kecamatan', 'Kabupaten', 'Provinsi', 'Nasional', 'Internasional'] }],
    ['peringkat', 'Peringkat', 'text'], ['sertifikat_id', 'Sertifikat', 'file', { kind: 'sertifikat', full: 1 }]] },
  Pelanggaran: { sheet: 'Pelanggaran', mod: 'pelanggaran', judul: 'Pelanggaran', kol: ['siswa_id', 'tanggal', 'jenis', 'poin', 'pembinaan'], sort: ['tanggal', 'desc'], extra: extraPoin, f: [
    ['siswa_id', 'Siswa', 'siswa', SIS], ['tanggal', 'Tanggal', 'date', { def: 'today' }], ['jenis', 'Jenis pelanggaran', 'text', { req: 1 }], ['poin', 'Poin', 'num', { req: 1, min: 0 }], ['pembinaan', 'Pembinaan', 'area', { full: 1 }]] },
  Konseling: { sheet: 'Konseling', mod: 'bk', judul: 'Konseling', kol: ['siswa_id', 'tanggal', 'masalah', 'tindak_lanjut', 'status'], sort: ['tanggal', 'desc'], f: [
    ['siswa_id', 'Siswa', 'siswa', SIS], ['tanggal', 'Tanggal', 'date', { def: 'today' }], ['masalah', 'Masalah / catatan', 'area', { req: 1, full: 1 }], ['tindak_lanjut', 'Tindak lanjut', 'area', { full: 1 }],
    ['rujukan_bk', 'Rujukan ke guru BK', 'select', { o: ['Tidak', 'Ya'] }], ['status', 'Status', 'select', { o: ['Proses', 'Selesai', 'Dirujuk'], def: 'Proses', badge: 1 }]] },
  KomunikasiOrtu: { sheet: 'KomunikasiOrtu', mod: 'ortu', judul: 'Komunikasi Orang Tua', kol: ['siswa_id', 'tanggal', 'jenis', 'ringkasan', 'hasil'], sort: ['tanggal', 'desc'], wa: 1, f: [
    ['siswa_id', 'Siswa', 'siswa', SIS], ['tanggal', 'Tanggal', 'date', { def: 'today' }], ['jenis', 'Jenis', 'select', { req: 1, o: ['Pemberitahuan', 'Konsultasi', 'Pemanggilan', 'Lainnya'] }], ['ringkasan', 'Ringkasan', 'area', { full: 1 }], ['hasil', 'Hasil / kesepakatan', 'area', { full: 1 }]] }
};
const LBL = { siswa_id: 'Siswa', hp_ortu: 'HP Ortu', jk: 'JK', guru_atau_siswa_id: 'Guru/Petugas', mapel_atau_tugas: 'Mapel/Tugas' };
const label = (m, k) => { const f = m.f.find(x => x[0] === k); return LBL[k] || (f && f[1]) || k; };
const fdef = (m, k) => m.f.find(x => x[0] === k) || [k, k, 'text', {}];
function badge(v) {
  const t = String(v || ''); const c = { Hadir: 'hadir', Aktif: 'hadir', Lunas: 'hadir', Selesai: 'hadir', Baik: 'hadir', Sakit: 'sakit', Berlangsung: 'sakit', Dirujuk: 'sakit', Izin: 'izin', Sebagian: 'izin', Direncanakan: 'izin', Proses: 'izin', Alpa: 'alpa', Bolos: 'alpa', Nonaktif: 'alpa', Batal: 'alpa', 'Belum Lunas': 'alpa', Dispensasi: 'disp' }[t] || '';
  return '<span class="badge b-' + c + '">' + esc(t || '-') + '</span>';
}
function cell(m, k, r) {
  const [, , t, o] = fdef(m, k), v = r[k], op = o || {};
  if (t === 'siswa') return /^[0-9a-f-]{16,}$/i.test(v) ? esc(nm(v)) : esc(v || '-');
  if (t === 'date') return fd(v);
  if (t === 'num') return '<span class="tn">' + esc(v) + '</span>';
  if (op.badge) return badge(v);
  if (op.mono) return '<span class="mono">' + esc(v) + '</span>';
  if (k === 'kebersihan' || k === 'tingkat') return esc(v || '-');
  if (t === 'area') { const s = String(v || ''); return '<span title="' + esc(s) + '">' + esc(s.length > 90 ? s.slice(0, 90) + '…' : s) + '</span>'; }
  return esc(v == null || v === '' ? '-' : v);
}
function rowsOf(key) {
  const m = M[key]; let rows = D(m.sheet).filter(m.filter || (() => true));
  const q = (S.q[key] || '').trim().toLowerCase();
  if (q) rows = rows.filter(r => m.kol.map(k => cell(m, k, r)).join(' ').replace(/<[^>]+>/g, ' ').toLowerCase().indexOf(q) > -1);
  const [sk, dir] = m.sort || ['dibuat', 'desc'];
  return rows.slice().sort((a, b) => (String(a[sk] || '') < String(b[sk] || '') ? -1 : String(a[sk] || '') > String(b[sk] || '') ? 1 : 0) * (dir === 'asc' ? 1 : -1));
}
function tableHtml(key) {
  const m = M[key], w = wr(m.mod), rows = rowsOf(key), lim = S.lim[key] || 50;
  if (!rows.length) return '<div class="card empty">' + (S.q[key] ? 'Tidak ada hasil untuk pencarian ini.' : 'Belum ada data ' + esc(m.judul.toLowerCase()) + '.') + '</div>';
  let h = '<div class="tw"><table><thead><tr>' + m.kol.map(k => '<th scope="col"' + (fdef(m, k)[2] === 'num' ? ' class="num"' : '') + '>' + esc(label(m, k)) + '</th>').join('') + ((w || m.wa) ? '<th scope="col"><span class="sr">Aksi</span></th>' : '') + '</tr></thead><tbody>';
  rows.slice(0, lim).forEach(r => {
    h += '<tr>' + m.kol.map(k => '<td' + (fdef(m, k)[2] === 'num' ? ' class="num"' : fdef(m, k)[2] === 'area' ? ' class="wrap"' : '') + '>' + cell(m, k, r) + '</td>').join('');
    if (w || m.wa) {
      h += '<td class="act">';
      if (key === 'Siswa' && r.hp_ortu) h += waBtn(r.hp_ortu, 'Assalamualaikum Bapak/Ibu, kami wali kelas ' + (S.settings.nama_kelas || '') + ' ingin menyampaikan informasi mengenai ananda ' + r.nama + '. ');
      if (m.wa) { const s = S.sis[r.siswa_id]; if (s && s.hp_ortu) h += waBtn(s.hp_ortu, 'Assalamualaikum Bapak/Ibu, kami wali kelas ' + (S.settings.nama_kelas || '') + '. Terkait ananda ' + s.nama + ': ' + (r.ringkasan || '')); }
      if (w) { h += '<button class="icon-btn" data-a="edit" data-k="' + key + '" data-id="' + esc(r.id) + '" aria-label="Ubah">' + ic('edit') + '</button>'; if (key !== 'Siswa') h += '<button class="icon-btn" data-a="del" data-k="' + key + '" data-id="' + esc(r.id) + '" aria-label="Hapus">' + ic('trash') + '</button>'; }
      h += '</td>';
    }
    h += '</tr>';
  });
  h += '</tbody></table></div>';
  if (rows.length > lim) h += '<div class="mt" style="text-align:center"><button class="btn" data-a="more" data-k="' + key + '">Tampilkan lebih banyak (' + (rows.length - lim) + ')</button></div>';
  return h + '<p class="muted" style="font-size:12px">' + rows.length + ' data</p>';
}
function waBtn(hp, msg) { return '<a class="icon-btn" style="color:#178A45" href="https://wa.me/' + waNum(hp) + '?text=' + encodeURIComponent(msg) + '" target="_blank" rel="noopener" aria-label="Kirim WhatsApp ke orang tua">' + ic('chat') + '</a>'; }
function renderGeneric(pg, el) {
  const P = PAGES[pg], tabs = P.tabs.filter(k => rd(M[k].mod)); let cur = S.tab[pg]; if (tabs.indexOf(cur) < 0) cur = tabs[0]; S.tab[pg] = cur;
  const m = M[cur], w = wr(m.mod); let h = '';
  if (tabs.length > 1) h += '<div class="tabs" role="tablist">' + tabs.map(k => '<button role="tab" aria-selected="' + (k === cur) + '" class="' + (k === cur ? 'on' : '') + '" data-a="tab" data-p="' + pg + '" data-k="' + k + '">' + esc(M[k].tab || M[k].judul) + '</button>').join('') + '</div>';
  h += '<div class="toolbar"><div class="grow">' + ic('search') + '<input type="search" id="q" data-key="' + cur + '" placeholder="Cari ' + esc(m.judul.toLowerCase()) + '…" aria-label="Cari" value="' + esc(S.q[cur] || '') + '"></div>';
  if (w) h += '<button class="btn primary" data-a="add" data-k="' + cur + '">' + ic('plus') + ' Tambah</button>';
  if (cur === 'Siswa' && w) h += '<button class="btn" data-a="import">' + ic('ul') + ' Impor Excel</button>';
  h += '</div><div id="tb">' + tableHtml(cur) + '</div>' + (m.extra ? m.extra() : '');
  el.innerHTML = h;
}
const onSearch = debounce(e => { const k = e.target.dataset.key; S.q[k] = e.target.value; S.lim[k] = 50; const t = $('#tb'); if (t) t.innerHTML = tableHtml(k); }, 300);

/* ---- ringkasan tambahan ---- */
function avgNilai() {
  return S.memo.avg || (S.memo.avg = (() => { const sum = {}; D('Nilai').filter(r => r.semester === S.semester).forEach(r => { const o = sum[r.siswa_id] = sum[r.siswa_id] || { t: 0, n: 0 }; o.t += num(r.skor); o.n++; }); const out = {}; Object.keys(sum).forEach(k => out[k] = sum[k].t / sum[k].n); return out; })());
}
function extraNilai() {
  const kkm = num(S.settings.kkm), av = avgNilai(); const rows = aktif().filter(s => av[s.id] !== undefined).sort((a, b) => av[b.id] - av[a.id]);
  if (!rows.length) return '';
  return '<div class="card mt"><h2>Rata-rata per siswa (semester ' + esc(S.semester) + ')</h2><div class="tw"><table><thead><tr><th>Siswa</th><th class="num">Rata-rata</th><th>Keterangan</th></tr></thead><tbody>' +
    rows.map(s => '<tr><td>' + esc(s.nama) + '</td><td class="num tn">' + av[s.id].toFixed(1) + '</td><td>' + (av[s.id] < kkm ? '<span class="badge b-alpa">Di bawah batas (' + kkm + ')</span>' : '<span class="badge b-hadir">Tuntas</span>') + '</td></tr>').join('') + '</tbody></table></div></div>';
}
function poinMap() { const o = {}; D('Pelanggaran').forEach(r => o[r.siswa_id] = (o[r.siswa_id] || 0) + num(r.poin)); return o; }
function extraPoin() {
  const pm = poinMap(), amb = num(S.settings.ambang_poin), rows = Object.keys(pm).sort((a, b) => pm[b] - pm[a]);
  if (!rows.length) return '';
  return '<div class="card mt"><h2>Akumulasi poin pelanggaran</h2><ul class="list">' + rows.map(id => '<li><div class="g">' + esc(nm(id)) + '</div><span class="tn"><b>' + pm[id] + '</b> poin</span>' + (pm[id] >= amb ? '<span class="badge b-alpa">Melewati ambang ' + amb + '</span>' : '<span class="badge b-hadir">Aman</span>') + '</li>').join('') + '</ul></div>';
}

/* ---- form tambah/ubah ---- */
function fieldHtml(f, val) {
  const [k, l, t, o] = f, op = o || {}, id = 'f-' + k, req = op.req ? ' required' : '';
  let v = val; if (v === undefined || v === '') v = op.def === 'today' ? todayStr() : op.def === 'sem' ? S.semester : (op.def || '');
  let inp = '';
  if (t === 'select') inp = '<select id="' + id + '"' + req + '>' + (op.req ? '<option value="">Pilih…</option>' : '<option value=""></option>') + op.o.map(x => '<option' + (x === v ? ' selected' : '') + '>' + esc(x) + '</option>').join('') + '</select>';
  else if (t === 'siswa') inp = '<select id="' + id + '"' + req + '><option value="">Pilih siswa…</option>' + aktif().map(s => '<option value="' + esc(s.id) + '"' + (s.id === v ? ' selected' : '') + '>' + esc(s.nama) + '</option>').join('') + '</select>';
  else if (t === 'area') inp = '<textarea id="' + id + '"' + req + '>' + esc(v) + '</textarea>';
  else if (t === 'file') inp = (val ? '<img id="pv-' + k + '" class="photo" alt="Berkas tersimpan" hidden>' : '') + '<input id="' + id + '" type="file" accept="' + (op.kind === 'foto' ? 'image/*' : 'image/*,application/pdf') + '"><div class="mu" style="font-size:12px">' + (op.kind === 'foto' ? 'Foto dikompres otomatis (maks. ± 1 MB).' : 'JPG/PNG atau PDF, maks. 1,5 MB.') + '</div>';
  else inp = '<input id="' + id + '" type="' + (t === 'date' ? 'date' : t === 'num' ? 'number' : t === 'tel' ? 'tel' : 'text') + '"' + (t === 'num' ? ' inputmode="decimal" step="any"' + (op.min !== undefined ? ' min="' + op.min + '"' : '') + (op.max !== undefined ? ' max="' + op.max + '"' : '') : '') + ' value="' + esc(v) + '"' + req + ' maxlength="500">';
  return '<div class="' + (op.full ? 'full' : '') + '"><label for="' + id + '">' + esc(l) + (op.req ? ' *' : '') + '</label>' + inp + '<div class="ferr" id="e-' + k + '" hidden></div></div>';
}
function openForm(key, id) {
  const m = M[key], rec = id ? D(m.sheet).find(x => x.id === id) : null;
  openModal('<h2>' + (rec ? 'Ubah ' : 'Tambah ') + esc(m.judul) + '</h2><form id="fm" novalidate><div class="fgrid">' + m.f.map(f => fieldHtml(f, rec ? rec[f[0]] : undefined)).join('') + '</div><div id="fe" class="err" role="alert" hidden></div><div class="mf"><button type="button" class="btn" data-a="close">Batal</button><button class="btn primary" type="submit" id="fb">Simpan</button></div></form>');
  m.f.filter(f => f[2] === 'file' && rec && rec[f[0]]).forEach(f => loadImg(f[3].kind, rec[f[0]], $('#pv-' + f[0])));
  $('#fm').onsubmit = ev => { ev.preventDefault(); submitForm(key, rec); };
}
async function submitForm(key, rec) {
  const m = M[key], out = {}; let bad = false;
  document.querySelectorAll('.ferr').forEach(e => e.hidden = true); document.querySelectorAll('#fm .bad').forEach(e => e.classList.remove('bad'));
  m.f.forEach(f => {
    const [k, l, t, o] = f, el = $('#f-' + k); if (t === 'file') return;
    let v = (el.value || '').trim();
    if (o && o.req && !v) { bad = true; el.classList.add('bad'); const e = $('#e-' + k); e.textContent = l + ' wajib diisi.'; e.hidden = false; }
    if (t === 'num' && v !== '') { const n = Number(v); if (isNaN(n) || (o.min !== undefined && n < o.min) || (o.max !== undefined && n > o.max)) { bad = true; el.classList.add('bad'); const e = $('#e-' + k); e.textContent = 'Nilai harus ' + (o.min !== undefined ? 'antara ' + o.min + ' dan ' + (o.max !== undefined ? o.max : '…') : 'berupa angka') + '.'; e.hidden = false; } else v = n; }
    out[k] = v;
  });
  if (key === 'Siswa' && out.nis && D('Siswa').some(s => s.nis === out.nis && (!rec || s.id !== rec.id))) { bad = true; const e = $('#e-nis'); e.textContent = 'NIS sudah dipakai siswa lain.'; e.hidden = false; $('#f-nis').classList.add('bad'); }
  if (bad) return;
  const b = $('#fb'); b.disabled = true; b.textContent = 'Menyimpan…';
  try {
    for (const f of m.f.filter(f => f[2] === 'file')) {
      const file = $('#f-' + f[0]).files[0];
      if (file) { const url = await prepFile(file); const r = await rpc('apiUpload', S.token, f[3].kind, url, file.name); out[f[0]] = r.fileId; S.files[f[3].kind + r.fileId] = url; }
      else if (rec) out[f[0]] = rec[f[0]] || '';
    }
  } catch (e) { const er = $('#fe'); er.textContent = e.message; er.hidden = false; b.disabled = false; b.textContent = 'Simpan'; return; }
  if (rec) out.id = rec.id; if (m.preset) Object.assign(out, m.preset);
  closeModal(); saveRec(m.sheet, out);
}
function saveRec(sheet, rec, quiet) {
  if (!rec.id) rec.id = uuid();
  const l = D0(sheet), ex = l.find(x => x.id === rec.id);
  if (ex) Object.assign(ex, rec); else l.push(Object.assign({ tahun_ajaran: S.tahun, dibuat: new Date().toISOString(), pembuat: S.user.id }, rec));
  refresh(); if (!quiet) toast('Tersimpan', 'ok');
  qsync(async () => { const r = await rpc('apiSave', S.token, sheet, [rec], S.tahun); mergeRows({ [sheet]: r.rows }); adoptRev(r.rev); });
}
async function delRec(key, id) {
  const m = M[key]; if (!await askConfirm('Hapus data ini? Tindakan tidak dapat dibatalkan.', 'Ya, hapus')) return;
  S.data[m.sheet] = D(m.sheet).filter(x => x.id !== id); refresh(); toast('Terhapus', 'ok');
  qsync(async () => { const r = await rpc('apiDelete', S.token, m.sheet, [id]); adoptRev(r.rev); });
}

/* ---- berkas: kompres, unggah, tampil ---- */
const readFile = f => new Promise((ok, no) => { const r = new FileReader(); r.onload = () => ok(r.result); r.onerror = () => no(new Error('Gagal membaca berkas.')); r.readAsDataURL(f); });
async function prepFile(file) {
  if (file.type === 'application/pdf') { if (file.size > 1500000) throw new Error('PDF maksimal 1,5 MB.'); return readFile(file); }
  if (!/^image\//.test(file.type)) throw new Error('Pilih gambar atau PDF.');
  const url = await readFile(file), img = await new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => no(new Error('Gambar tidak valid.')); i.src = url; });
  let dim = 1280, q = .82, out;
  for (let n = 0; n < 5; n++) { const sc = Math.min(1, dim / Math.max(img.width, img.height)), c = document.createElement('canvas'); c.width = Math.round(img.width * sc); c.height = Math.round(img.height * sc); c.getContext('2d').drawImage(img, 0, 0, c.width, c.height); out = c.toDataURL('image/jpeg', q); if (out.length < 1300000) break; dim *= .8; q -= .1; }
  return out;
}
async function loadImg(kind, id, el) {
  if (!el) return;
  try { let u = S.files[kind + id]; if (!u) { const r = await rpc('apiGetFile', S.token, kind, id); u = S.files[kind + id] = r.dataUrl; } if (/^data:application\/pdf/.test(u)) { el.replaceWith(Object.assign(document.createElement('div'), { className: 'mu', textContent: 'Berkas PDF tersimpan.' })); } else { el.src = u; el.hidden = false; } } catch (e) { }
}

/* ---- impor siswa dari Excel/CSV (SheetJS dimuat saat dibutuhkan) ---- */
const ALIAS = { jenis_kelamin: 'jk', no_hp: 'hp', hp_orang_tua: 'hp_ortu', nama_lengkap: 'nama', asal_sekolah: 'pendidikan_asal', nomor_induk: 'nis' };
function loadScript(src) { return new Promise((ok, no) => { if (window.XLSX) return ok(); const s = document.createElement('script'); s.src = src; s.onload = ok; s.onerror = () => no(new Error('Pustaka Excel gagal dimuat.')); document.head.appendChild(s); }); }
function openImport() {
  openModal('<h2>Impor siswa dari Excel</h2><p class="muted">Baris pertama berisi judul kolom: <span class="mono">nis, nisn, nama, jk, tempat_lahir, tanggal_lahir (yyyy-mm-dd), alamat, hp, nama_ayah, nama_ibu, hp_ortu, pendidikan_asal</span>. NIS yang sudah ada akan diperbarui, bukan digandakan.</p><label for="imf">Berkas .xlsx / .csv</label><input id="imf" type="file" accept=".xlsx,.xls,.csv"><div id="ime" class="err" role="alert" hidden></div><div id="imp" class="muted"></div><div class="mf"><button class="btn" data-a="close">Tutup</button><button class="btn primary" id="imb">Impor</button></div>');
  $('#imb').onclick = async () => {
    const f = $('#imf').files[0], er = $('#ime'); er.hidden = true; if (!f) { er.textContent = 'Pilih berkas terlebih dahulu.'; er.hidden = false; return; }
    $('#imb').disabled = true; $('#imp').textContent = 'Membaca berkas…';
    try {
      await loadScript('https://cdnjs.cloudflare.com/ajax/libs/xlsx/0.18.5/xlsx.full.min.js');
      const wb = XLSX.read(await f.arrayBuffer(), { type: 'array', cellDates: true }), raw = XLSX.utils.sheet_to_json(wb.Sheets[wb.SheetNames[0]], { defval: '', raw: false, dateNF: 'yyyy-mm-dd' });
      const ok = ['nis', 'nisn', 'nama', 'jk', 'tempat_lahir', 'tanggal_lahir', 'alamat', 'hp', 'nama_ayah', 'nama_ibu', 'hp_ortu', 'pendidikan_asal'];
      const rows = raw.map(r => { const o = {}; Object.keys(r).forEach(h => { let k = h.trim().toLowerCase().replace(/\s+/g, '_'); k = ALIAS[k] || k; if (ok.indexOf(k) > -1) o[k] = String(r[h]).trim(); }); if (!o.status) o.status = 'Aktif'; return o; }).filter(o => o.nis && o.nama);
      if (!rows.length) throw new Error('Tidak ada baris valid. Pastikan kolom nis dan nama terisi.');
      let n = 0; for (let i = 0; i < rows.length; i += 100) { const part = rows.slice(i, i + 100); $('#imp').textContent = 'Mengimpor ' + Math.min(i + 100, rows.length) + ' dari ' + rows.length + '…'; await rpc('apiSave', S.token, 'Siswa', part, S.tahun, { import: true }); n += part.length; }
      closeModal(); toast(n + ' siswa diimpor', 'ok'); resync();
    } catch (e) { er.textContent = e.message; er.hidden = false; $('#imp').textContent = ''; $('#imb').disabled = false; }
  };
}

/* =========================================================================
   PRESENSI — default semua Hadir, ubah yang berhalangan, simpan optimistik
   ========================================================================= */
const presOf = tgl => { const o = {}; D('Presensi').forEach(r => { if (r.tanggal === tgl) o[r.siswa_id] = r; }); return o; };
function ensureDraft(tgl) {
  if (S.draft && S.draft.tgl === tgl) return S.draft;
  const ex = presOf(tgl), m = {}; aktif().forEach(s => m[s.id] = ex[s.id] ? { s: ex[s.id].status, k: ex[s.id].keterangan || '' } : { s: 'Hadir', k: '' });
  return (S.draft = { tgl, m, saved: Object.keys(ex).length > 0 });
}
function renderPresensi(el) {
  const tab = S.tab.presensi || 'isi';
  el.innerHTML = '<div class="tabs"><button class="' + (tab === 'isi' ? 'on' : '') + '" data-a="ptab" data-k="isi">Presensi harian</button><button class="' + (tab === 'rekap' ? 'on' : '') + '" data-a="ptab" data-k="rekap">Rekap</button></div>' + (tab === 'rekap' ? rekapHtml() : isiHtml());
}
function psumHtml(d) {
  const c = {}; STATUS.forEach(s => c[s] = 0); Object.keys(d.m).forEach(k => c[d.m[k].s]++);
  return STATUS.map(s => badge(s).replace('</span>', ' ' + c[s] + '</span>')).join(' ');
}
function plistHtml(d, w) {
  const list = aktif(); if (!list.length) return '<div class="empty">Belum ada siswa aktif.</div>';
  return list.map(s => {
    const x = d.m[s.id] || { s: 'Hadir', k: '' };
    if (!w) return '<div class="prow"><div class="nm"><b>' + esc(s.nama) + '</b></div>' + badge(x.s) + (x.k ? '<span class="mu">' + esc(x.k) + '</span>' : '') + '</div>';
    return '<div class="prow"><div class="nm"><b>' + esc(s.nama) + '</b>' + (s.nis ? ' <span class="mono mu">' + esc(s.nis) + '</span>' : '') + '</div><div class="chips" role="group" aria-label="Status ' + esc(s.nama) + '">' +
      STATUS.map(st => '<button type="button" class="chip ' + st + (x.s === st ? ' on' : '') + '" aria-pressed="' + (x.s === st) + '" data-a="st" data-id="' + esc(s.id) + '" data-v="' + st + '">' + (st === 'Dispensasi' ? 'Dispen' : st) + '</button>').join('') + '</div>' +
      (x.s !== 'Hadir' ? '<input class="ket" data-sid="' + esc(s.id) + '" placeholder="Keterangan (opsional)" aria-label="Keterangan ' + esc(s.nama) + '" maxlength="120" value="' + esc(x.k) + '">' : '') + '</div>';
  }).join('');
}
function isiHtml() {
  const w = wr('presensi'), tgl = (S.draft && S.draft.tgl) || todayStr(), d = ensureDraft(tgl);
  return '<div class="card"><div class="card-h"><h2>Presensi ' + fd(tgl) + (d.saved ? ' <span class="badge b-hadir">Sudah disimpan</span>' : ' <span class="badge b-izin">Belum disimpan</span>') + '</h2>' +
    '<div class="toolbar" style="margin:0"><label class="sr" for="pdate">Tanggal</label><input type="date" id="pdate" value="' + tgl + '" style="width:auto">' + (w ? '<button class="btn" data-a="pall">' + ic('check') + ' Semua Hadir</button>' : '') + '</div></div>' +
    '<div id="psum" style="display:flex;gap:6px;flex-wrap:wrap;margin-bottom:8px">' + psumHtml(d) + '</div><div id="plist">' + plistHtml(d, w) + '</div>' +
    (w ? '<div class="mf"><button class="btn primary" data-a="psave">Simpan presensi</button></div>' : '') + '</div>';
}
function rekapHtml() {
  const bln = S.rekapBln || todayStr().slice(0, 7), rows = D('Presensi').filter(r => r.tanggal.slice(0, 7) === bln), per = {}, days = {};
  rows.forEach(r => { days[r.tanggal] = 1; const o = per[r.siswa_id] = per[r.siswa_id] || {}; o[r.status] = (o[r.status] || 0) + 1; });
  const list = aktif();
  return '<div class="card"><div class="card-h"><h2>Rekap bulanan</h2><div><label class="sr" for="rbln">Bulan</label><input type="month" id="rbln" value="' + bln + '" style="width:auto"></div></div><p class="muted">Hari efektif: <b>' + Object.keys(days).length + '</b></p>' +
    '<div class="tw"><table><thead><tr><th>Siswa</th>' + STATUS.map(s => '<th class="num">' + s + '</th>').join('') + '<th class="num">% Hadir</th></tr></thead><tbody>' +
    list.map(s => { const o = per[s.id] || {}, t = STATUS.reduce((a, k) => a + (o[k] || 0), 0); return '<tr><td>' + esc(s.nama) + '</td>' + STATUS.map(k => '<td class="num tn">' + (o[k] || 0) + '</td>').join('') + '<td class="num tn"><b>' + (t ? Math.round((o.Hadir || 0) * 1000 / t) / 10 + '%' : '-') + '</b></td></tr>'; }).join('') + '</tbody></table></div></div>';
}
function savePres() {
  const d = S.draft, ex = presOf(d.tgl), now = new Date().toISOString();
  const recs = aktif().map(s => { const x = d.m[s.id]; return { id: (ex[s.id] || {}).id || uuid(), tanggal: d.tgl, siswa_id: s.id, status: x.s, keterangan: x.s === 'Hadir' ? '' : (x.k || '') }; });
  const l = D0('Presensi'); recs.forEach(r => { const i = l.findIndex(x => x.id === r.id); if (i > -1) Object.assign(l[i], r); else l.push(Object.assign({ tahun_ajaran: S.tahun, dibuat: now, pembuat: S.user.id }, r)); });
  d.saved = true; refresh(); toast('Presensi tersimpan', 'ok');
  qsync(async () => {
    const r = await rpc('apiSave', S.token, 'Presensi', recs, S.tahun);
    r.rows.forEach(n => { S.data.Presensi = D('Presensi').filter(x => !(x.tanggal === n.tanggal && x.siswa_id === n.siswa_id && x.id !== n.id)); });
    mergeRows({ Presensi: r.rows }); adoptRev(r.rev);
  });
}

/* =========================================================================
   UANG KAS — transaksi tidak dihapus, hanya dibatalkan dengan alasan
   ========================================================================= */
function paidMap() { const m = {}; D('TransaksiKas').forEach(t => { if (t.status !== 'Batal' && t.jenis === 'Pemasukan' && t.tagihan_id) m[t.tagihan_id] = (m[t.tagihan_id] || 0) + num(t.jumlah); }); return m; }
function kasSum() {
  if (!S.data.TransaksiKas) return S.kas || { saldo: 0, masuk: 0, keluar: 0, tunggakan: 0, lunas: 0, total: 0 };
  if (S.memo.kas) return S.memo.kas;
  let masuk = 0, keluar = 0, tunggakan = 0, lunas = 0; const pm = paidMap();
  D('TransaksiKas').forEach(t => { if (t.status !== 'Batal') { if (t.jenis === 'Pemasukan') masuk += num(t.jumlah); else keluar += num(t.jumlah); } });
  D('TagihanKas').forEach(g => { const sisa = num(g.nominal) - (pm[g.id] || 0); if (sisa <= 0) lunas++; else tunggakan += sisa; });
  return (S.memo.kas = { saldo: masuk - keluar, masuk, keluar, tunggakan, lunas, total: D('TagihanKas').length });
}
const stTagihan = (nom, paid) => paid >= nom ? 'Lunas' : paid > 0 ? 'Sebagian' : 'Belum Lunas';
function recalcTagihan(tid) { const g = D('TagihanKas').find(x => x.id === tid); if (g) g.status = stTagihan(num(g.nominal), paidMap()[tid] || 0); }
function renderKas(el) {
  const k = kasSum(), w = wr('kas');
  const card = (c, i, n, l) => '<div class="stat" style="background:linear-gradient(135deg,' + c[0] + ',' + c[1] + ')"><div class="ico" style="color:' + c[0] + '">' + ic(i) + '</div><div><div class="n tn">' + n + '</div><div class="l">' + l + '</div></div></div>';
  let h = '<div class="grid g2 g5">' + card(['#8B1E2D', '#5E1020'], 'wallet', rp(k.saldo), 'Saldo kas') + card(['#178A45', '#0F6633'], 'dl', rp(k.masuk), 'Pemasukan') + card(['#E8720C', '#B85500'], 'ul', rp(k.keluar), 'Pengeluaran') + card(['#5B2BB5', '#3F1D82'], 'warn', rp(k.tunggakan), 'Tunggakan') + card(['#0E8C9E', '#096572'], 'check', k.lunas + '/' + k.total, 'Tagihan lunas') + '</div>';
  if (!w) return el.innerHTML = h + '<div class="card mt">Anda melihat ringkasan kas. Rincian transaksi hanya untuk Wali Kelas dan Bendahara.</div>';
  const tab = S.tab.kas || 'tagihan';
  h += '<div class="toolbar mt"><button class="btn primary" data-a="kterbit">' + ic('plus') + ' Terbitkan tagihan</button><button class="btn" data-a="kmasuk">' + ic('dl') + ' Pemasukan lain</button><button class="btn" data-a="kkeluar">' + ic('ul') + ' Pengeluaran</button></div>';
  h += '<div class="tabs"><button class="' + (tab === 'tagihan' ? 'on' : '') + '" data-a="ktab" data-k="tagihan">Tagihan</button><button class="' + (tab === 'transaksi' ? 'on' : '') + '" data-a="ktab" data-k="transaksi">Transaksi</button></div>';
  if (tab === 'tagihan') {
    const pers = Array.from(new Set(D('TagihanKas').map(g => g.periode))).sort().reverse(), per = pers.indexOf(S.kasPer) > -1 ? S.kasPer : pers[0], pm = paidMap();
    if (!per) h += '<div class="card empty">Belum ada tagihan. Klik "Terbitkan tagihan" untuk membuat tagihan satu periode sekaligus.</div>';
    else {
      const rows = D('TagihanKas').filter(g => g.periode === per).sort((a, b) => nm(a.siswa_id).localeCompare(nm(b.siswa_id)));
      h += '<div class="toolbar"><label class="sr" for="kper">Periode</label><select id="kper" style="width:auto">' + pers.map(p => '<option' + (p === per ? ' selected' : '') + '>' + p + '</option>').join('') + '</select></div><div class="tw"><table><thead><tr><th>Siswa</th><th class="num">Tagihan</th><th class="num">Terbayar</th><th class="num">Sisa</th><th>Status</th><th><span class="sr">Aksi</span></th></tr></thead><tbody>' +
        rows.map(g => { const p = pm[g.id] || 0, sisa = num(g.nominal) - p; return '<tr><td>' + esc(nm(g.siswa_id)) + '</td><td class="num tn">' + rp(g.nominal) + '</td><td class="num tn">' + rp(p) + '</td><td class="num tn">' + rp(Math.max(0, sisa)) + '</td><td>' + badge(g.status) + '</td><td class="act">' + (sisa > 0 ? '<button class="btn sm primary" data-a="kbayar" data-id="' + esc(g.id) + '">Bayar</button>' : '') + '</td></tr>'; }).join('') + '</tbody></table></div>';
    }
  } else {
    const rows = D('TransaksiKas').slice().sort((a, b) => (a.tanggal < b.tanggal ? 1 : a.tanggal > b.tanggal ? -1 : String(b.dibuat).localeCompare(String(a.dibuat)))), lim = S.lim.kas || 50;
    h += rows.length ? '<div class="tw"><table><thead><tr><th>Tanggal</th><th>Jenis</th><th>Kategori</th><th>Siswa</th><th class="num">Jumlah</th><th>Status</th><th><span class="sr">Aksi</span></th></tr></thead><tbody>' +
      rows.slice(0, lim).map(t => '<tr style="' + (t.status === 'Batal' ? 'opacity:.6' : '') + '"><td>' + fd(t.tanggal) + '</td><td>' + (t.jenis === 'Pemasukan' ? '+ Masuk' : '− Keluar') + '</td><td>' + esc(t.kategori || '-') + '</td><td>' + esc(t.siswa_id ? nm(t.siswa_id) : '-') + '</td><td class="num tn">' + rp(t.jumlah) + '</td><td>' + badge(t.status) + (t.alasan_batal ? '<div class="mu" style="font-size:12px">' + esc(t.alasan_batal) + '</div>' : '') + '</td><td class="act">' +
        (t.bukti_id ? '<button class="btn sm" data-a="nota" data-id="' + esc(t.bukti_id) + '">Nota</button> ' : '') + (t.status !== 'Batal' ? '<button class="btn sm danger" data-a="kbatal" data-id="' + esc(t.id) + '">Batalkan</button>' : '') + '</td></tr>').join('') + '</tbody></table></div>' +
      (rows.length > lim ? '<div class="mt" style="text-align:center"><button class="btn" data-a="more" data-k="kas">Tampilkan lebih banyak</button></div>' : '') : '<div class="card empty">Belum ada transaksi.</div>';
  }
  el.innerHTML = h;
}
function kasModal(title, body, onOk, okLabel) {
  openModal('<h2>' + esc(title) + '</h2><form id="kf" novalidate>' + body + '<div id="fe" class="err" role="alert" hidden></div><div class="mf"><button type="button" class="btn" data-a="close">Batal</button><button class="btn primary" type="submit" id="fb">' + esc(okLabel || 'Simpan') + '</button></div></form>');
  $('#kf').onsubmit = async ev => { ev.preventDefault(); const b = $('#fb'), er = $('#fe'); er.hidden = true; b.disabled = true; try { await onOk(); } catch (e) { er.textContent = e.message; er.hidden = false; b.disabled = false; } };
}
function kasTerbit() {
  const now = todayStr().slice(0, 7);
  kasModal('Terbitkan tagihan', '<label for="kp">Periode</label><input type="month" id="kp" value="' + now + '" required><label for="kn">Nominal per siswa (Rp)</label><input id="kn" type="number" inputmode="numeric" min="1" value="' + esc(S.settings.nominal_kas || 5000) + '" required><p class="muted">Tagihan dibuat untuk semua siswa aktif. Periode yang sudah ada tidak digandakan.</p>', () => {
    const per = $('#kp').value, nom = num($('#kn').value); if (!per || nom <= 0) throw new Error('Periode dan nominal wajib diisi.');
    const ids = {}, now2 = new Date().toISOString(), ada = {}; D('TagihanKas').forEach(g => ada[g.siswa_id + '|' + g.periode] = 1);
    let n = 0; aktif().forEach(s => { if (ada[s.id + '|' + per]) return; const id = uuid(); ids[s.id] = id; n++; D0('TagihanKas').push({ id, tahun_ajaran: S.tahun, dibuat: now2, pembuat: S.user.id, siswa_id: s.id, periode: per, nominal: nom, status: 'Belum Lunas' }); });
    S.kasPer = per; S.tab.kas = 'tagihan'; closeModal(); refresh(); toast(n ? n + ' tagihan diterbitkan' : 'Periode ini sudah diterbitkan', n ? 'ok' : '');
    if (n) qsync(async () => { const r = await rpc('apiKasTerbit', S.token, { periode: per, nominal: nom, ids }, S.tahun); mergeRows(r.rows); adoptRev(r.rev); });
  }, 'Terbitkan');
}
function kasBayar(tid) {
  const g = D('TagihanKas').find(x => x.id === tid); if (!g) return; const sisa = num(g.nominal) - (paidMap()[tid] || 0);
  kasModal('Pembayaran kas', '<p><b>' + esc(nm(g.siswa_id)) + '</b> • periode ' + esc(g.periode) + '<br>Sisa tagihan: <b>' + rp(sisa) + '</b></p><label for="kj">Jumlah dibayar (Rp)</label><input id="kj" type="number" inputmode="numeric" min="1" max="' + sisa + '" value="' + sisa + '" required><label for="kt">Tanggal</label><input id="kt" type="date" value="' + todayStr() + '" required>', () => {
    const j = num($('#kj').value), tg = $('#kt').value; if (j <= 0 || j > sisa) throw new Error('Jumlah harus antara 1 dan ' + sisa + '.'); if (!tg) throw new Error('Tanggal wajib diisi.');
    const id = uuid(); D0('TransaksiKas').push({ id, tahun_ajaran: S.tahun, dibuat: new Date().toISOString(), pembuat: S.user.id, tanggal: tg, jenis: 'Pemasukan', kategori: 'Iuran kas', jumlah: j, siswa_id: g.siswa_id, tagihan_id: tid, bukti_id: '', status: 'Aktif', alasan_batal: '' });
    recalcTagihan(tid); closeModal(); refresh(); toast('Pembayaran dicatat', 'ok');
    qsync(async () => { const r = await rpc('apiKasTransaksi', S.token, { id, tagihan_id: tid, jumlah: j, tanggal: tg, jenis: 'Pemasukan' }, S.tahun); mergeRows(r.rows); adoptRev(r.rev); });
  }, 'Catat pembayaran');
}
function kasLain(jenis) {
  const keluar = jenis === 'Pengeluaran';
  kasModal(keluar ? 'Catat pengeluaran' : 'Catat pemasukan lain', '<label for="kt">Tanggal</label><input id="kt" type="date" value="' + todayStr() + '" required><label for="kk">Kategori</label><input id="kk" required maxlength="80" placeholder="' + (keluar ? 'mis. Alat kebersihan' : 'mis. Donasi') + '"><label for="kj">Jumlah (Rp)</label><input id="kj" type="number" inputmode="numeric" min="1" required>' +
    (keluar ? '<label for="kn">Nota (wajib)</label><input id="kn" type="file" accept="image/*,application/pdf" required>' : ''), async () => {
    const tg = $('#kt').value, kat = $('#kk').value.trim(), j = num($('#kj').value); if (!tg || !kat || j <= 0) throw new Error('Tanggal, kategori, dan jumlah wajib diisi.');
    let bukti = ''; if (keluar) { const f = $('#kn').files[0]; if (!f) throw new Error('Pengeluaran wajib melampirkan nota.'); const url = await prepFile(f); bukti = (await rpc('apiUpload', S.token, 'nota', url, f.name)).fileId; S.files['nota' + bukti] = url; }
    const id = uuid(); D0('TransaksiKas').push({ id, tahun_ajaran: S.tahun, dibuat: new Date().toISOString(), pembuat: S.user.id, tanggal: tg, jenis, kategori: kat, jumlah: j, siswa_id: '', tagihan_id: '', bukti_id: bukti, status: 'Aktif', alasan_batal: '' });
    S.tab.kas = 'transaksi'; closeModal(); refresh(); toast('Transaksi dicatat', 'ok');
    qsync(async () => { const r = await rpc('apiKasTransaksi', S.token, { id, tanggal: tg, jenis, kategori: kat, jumlah: j, bukti_id: bukti }, S.tahun); mergeRows(r.rows); adoptRev(r.rev); });
  });
}
async function kasBatal(id) {
  const alasan = await askConfirm('Batalkan transaksi ini? Transaksi tidak dihapus, hanya ditandai batal.', 'Ya, batalkan', true); if (!alasan) return;
  const t = D('TransaksiKas').find(x => x.id === id); if (!t) return; t.status = 'Batal'; t.alasan_batal = alasan; if (t.tagihan_id) recalcTagihan(t.tagihan_id);
  refresh(); toast('Transaksi dibatalkan', 'ok');
  qsync(async () => { const r = await rpc('apiKasBatal', S.token, id, alasan); mergeRows(r.rows); adoptRev(r.rev); });
}
function showNota(id) { openModal('<h2>Nota</h2><img id="nimg" class="photo" style="width:100%;height:auto;max-height:60vh;object-fit:contain" alt="Nota transaksi" hidden><p class="muted" id="nld">Memuat…</p><div class="mf"><button class="btn" data-a="close">Tutup</button></div>'); loadImg('nota', id, $('#nimg')).then(() => { const l = $('#nld'); if (l) l.remove(); }); }

/* =========================================================================
   DASHBOARD (dihitung sekali per versi data, dari memori — tanpa server)
   ========================================================================= */
const CH = {};
function semRange() {
  const p = (S.tahun || '').split('/').map(Number), a = p[0] || new Date().getFullYear(), b = p[1] || a + 1;
  return S.semester === 'Ganjil' ? [a + '-07-01', a + '-12-31'] : [b + '-01-01', b + '-06-30'];
}
function dashData() {
  if (S.memo.dash) return S.memo.dash;
  const [lo, hi] = semRange(), pres = D('Presensi').filter(r => r.tanggal >= lo && r.tanggal <= hi), z = () => { const o = {}; STATUS.forEach(s => o[s] = 0); return o; };
  const cnt = z(), today = todayStr(), tc = z(), tdy = {}, mon = {}, ab = {};
  pres.forEach(r => {
    if (cnt[r.status] !== undefined) cnt[r.status]++;
    const k = r.tanggal.slice(0, 7), o = mon[k] = mon[k] || { days: {}, c: z() }; if (o.c[r.status] !== undefined) o.c[r.status]++;
    const d = o.days[r.tanggal] = o.days[r.tanggal] || { h: 0, t: 0 }; d.t++; if (r.status === 'Hadir') d.h++;
    if (r.status === 'Alpa' || r.status === 'Bolos') ab[r.siswa_id] = (ab[r.siswa_id] || 0) + 1;
  });
  D('Presensi').forEach(r => { if (r.tanggal === today) { tdy[r.siswa_id] = r.status; } });
  Object.keys(tdy).forEach(k => { if (tc[tdy[k]] !== undefined) tc[tdy[k]]++; });
  const months = Object.keys(mon).sort().map(k => { const o = mon[k], tot = STATUS.reduce((a, s) => a + o.c[s], 0), days = Object.keys(o.days).sort(); return { k, hari: days.length, pct: tot ? o.c.Hadir * 100 / tot : 0, c: o.c, spark: days.map(d => o.days[d].h * 100 / o.days[d].t) }; });
  const mp = {}; D('Nilai').filter(r => r.semester === S.semester).forEach(r => { const o = mp[r.mapel] = mp[r.mapel] || { t: 0, n: 0 }; o.t += num(r.skor); o.n++; });
  const mapel = Object.keys(mp).sort().map(k => ({ k, v: mp[k].t / mp[k].n }));
  const av = avgNilai(), sis = aktif(), top = sis.filter(s => av[s.id] !== undefined).sort((a, b) => av[b.id] - av[a.id]).slice(0, 5).map(s => ({ s, v: av[s.id] }));
  const pm = poinMap(), kkm = num(S.settings.kkm), amb = num(S.settings.ambang_poin), bts = num(S.settings.batas_alpa) || 3, butuh = [];
  sis.forEach(s => { if ((ab[s.id] || 0) >= bts || (av[s.id] !== undefined && av[s.id] < kkm) || (pm[s.id] || 0) >= amb && amb > 0) butuh.push(s); });
  const sering = sis.filter(s => (ab[s.id] || 0) >= bts).sort((a, b) => ab[b.id] - ab[a.id]).slice(0, 3);
  const agenda = D('Agenda').filter(a => a.tanggal >= today && a.status !== 'Selesai' && a.status !== 'Batal').sort((a, b) => a.tanggal < b.tanggal ? -1 : 1).slice(0, 4);
  return (S.memo.dash = { cnt, tc, tdy, filled: Object.keys(tdy).length > 0, months, mapel, top, butuh, sering, agenda, ab, sis, today });
}
function spark(vals) {
  if (vals.length < 2) return '<span class="mu">-</span>'; const w = 80, h = 24, st = w / (vals.length - 1);
  return '<svg width="' + w + '" height="' + h + '" viewBox="0 0 ' + w + ' ' + h + '" role="img" aria-label="Tren harian"><polyline fill="none" stroke="currentColor" stroke-width="2" points="' + vals.map((v, i) => (i * st).toFixed(1) + ',' + (h - 2 - (v / 100) * (h - 4)).toFixed(1)).join(' ') + '"/></svg>';
}
const COL = { maroon: ['#8B1E2D', '#5E1020'], green: ['#178A45', '#0F6633'], purple: ['#5B2BB5', '#3F1D82'], orange: ['#E8720C', '#B85500'], teal: ['#0E8C9E', '#096572'] };
const statCard = (c, i, n, l, s) => '<div class="stat" style="background:linear-gradient(135deg,' + COL[c][0] + ',' + COL[c][1] + ')"><div class="ico" style="color:' + COL[c][0] + '">' + ic(i) + '</div><div style="min-width:0"><div class="n tn">' + n + '</div><div class="l">' + esc(l) + '</div>' + (s ? '<div class="s">' + esc(s) + '</div>' : '') + '</div></div>';
const panel = (t, body, cls) => '<div class="card ' + (cls || '') + '"><h2>' + esc(t) + '</h2>' + body + '</div>';
const PC = { Hadir: '#178A45', Sakit: '#1D4ED8', Izin: '#CA8A04', Alpa: '#BA1A1A', Dispensasi: '#7E22CE', Bolos: '#7F1D1D' };
function donutPanel(id, title, labels, vals, colors, center) {
  const tot = vals.reduce((a, b) => a + b, 0);
  const b = tot ? '<div class="chart-box"><canvas id="' + id + '" role="img" aria-label="' + esc(title) + '"></canvas></div>' : '<div class="empty">Belum ada data.</div>';
  return { html: panel(title, b + '<div class="legend">' + labels.map((l, i) => '<span><i style="background:' + colors[i] + '"></i>' + esc(l) + ' <b class="tn">' + vals[i] + '</b></span>').join('') + '</div>'), draw: tot ? () => drawChart(id, 'doughnut', labels, vals, colors) : null };
}
function drawChart(id, type, labels, data, colors) {
  const el = document.getElementById(id); if (!el || typeof Chart === 'undefined') return;
  const tx = getComputedStyle(document.documentElement).getPropertyValue('--mu').trim();
  CH[id] = new Chart(el, { type, data: { labels, datasets: [{ data, backgroundColor: colors, borderWidth: 0, borderRadius: type === 'bar' ? 6 : 0 }] }, options: Object.assign({ animation: false, responsive: true, maintainAspectRatio: false, plugins: { legend: { display: false } } }, type === 'doughnut' ? { cutout: '66%' } : { scales: { y: { beginAtZero: true, max: 100, ticks: { color: tx } }, x: { ticks: { color: tx } } } }) });
}
const people = (arr, f) => arr.length ? '<ul class="list">' + arr.map(f).join('') + '</ul>' : '<div class="empty">Tidak ada.</div>';
const initials = n => String(n || '?').split(' ').slice(0, 2).map(x => x[0]).join('').toUpperCase();
function renderDashboard(el) {
  const d = dashData(), k = kasSum(), R = S.user.peran, sis = d.sis, hadirT = d.tc.Hadir, tidak = d.tc.Sakit + d.tc.Izin + d.tc.Alpa + d.tc.Dispensasi + d.tc.Bolos;
  const hariIni = d.filled ? hadirT + '/' + sis.length : '-', hs = d.filled ? 'siswa hadir hari ini' : 'presensi belum diisi';
  const L = sis.filter(s => s.jk === 'L').length, bln = todayStr().slice(0, 7);
  let cards;
  if (R === 'bendahara') cards = [statCard('maroon', 'wallet', rp(k.saldo), 'Saldo kas'), statCard('green', 'dl', rp(k.masuk), 'Pemasukan'), statCard('orange', 'ul', rp(k.keluar), 'Pengeluaran'), statCard('purple', 'warn', rp(k.tunggakan), 'Tunggakan'), statCard('teal', 'check', k.total ? Math.round(k.lunas * 100 / k.total) + '%' : '-', 'Tagihan lunas', k.lunas + ' dari ' + k.total)];
  else if (R === 'sekretaris') cards = [statCard('maroon', 'users', sis.length, 'Total siswa'), statCard('green', 'cal', hariIni, 'Hadir hari ini', hs), statCard('orange', 'warn', d.filled ? tidak : '-', 'Tidak hadir hari ini'), statCard('purple', 'book', D('Jurnal').filter(j => String(j.tanggal).slice(0, 7) === bln).length, 'Jurnal bulan ini'), statCard('teal', 'trophy', D('Prestasi').length, 'Prestasi')];
  else if (R === 'ketua') cards = [statCard('maroon', 'users', sis.length, 'Total siswa'), statCard('green', 'cal', hariIni, 'Hadir hari ini', hs), statCard('purple', 'clip', d.agenda.length, 'Agenda mendatang'), statCard('orange', 'trophy', D('Prestasi').length, 'Prestasi'), statCard('teal', 'wallet', rp(k.saldo), 'Saldo kas')];
  else cards = [statCard('maroon', 'users', sis.length, 'Total siswa', 'L ' + L + ' • P ' + (sis.length - L)), statCard('green', 'cal', hariIni, 'Hadir hari ini', hs), statCard('purple', 'trophy', D('Prestasi').length, 'Prestasi', 'tahun ajaran ini'), statCard('orange', 'wallet', rp(k.saldo), 'Saldo kas'), statCard('teal', 'heart', d.butuh.length, 'Butuh pendampingan', 'perlu ditindaklanjuti')];
  const panels = [], draws = [];
  if (rd('presensi')) { const p = donutPanel('c-pres', 'Komposisi presensi (' + S.semester + ')', STATUS, STATUS.map(s => d.cnt[s]), STATUS.map(s => PC[s])); panels.push(p.html); draws.push(p.draw); }
  if (rd('nilai')) {
    panels.push(panel('Rata-rata nilai per mapel', d.mapel.length ? '<div class="chart-box"><canvas id="c-nilai" role="img" aria-label="Rata-rata nilai per mata pelajaran"></canvas></div><div class="legend">' + d.mapel.map(m => '<span>' + esc(m.k) + ' <b class="tn">' + m.v.toFixed(1) + '</b></span>').join('') + '</div>' : '<div class="empty">Belum ada nilai semester ini.</div>'));
    if (d.mapel.length) draws.push(() => drawChart('c-nilai', 'bar', d.mapel.map(m => m.k), d.mapel.map(m => +m.v.toFixed(1)), ['#8B1E2D', '#178A45', '#5B2BB5', '#E8720C', '#0E8C9E', '#A3243B']));
    panels.push(panel('Siswa nilai tertinggi', people(d.top, (t, i) => '<li><span class="av">' + (i + 1) + '</span><div class="g">' + esc(t.s.nama) + '</div><b class="tn">' + t.v.toFixed(1) + '</b></li>')));
  }
  if (rd('agenda') && R !== 'wali') panels.push(panel('Agenda mendatang', people(d.agenda, a => '<li><div class="g"><b>' + esc(a.judul) + '</b><div class="mu" style="font-size:12px">' + fd(a.tanggal) + '</div></div>' + badge(a.status) + '</li>')));
  if (R === 'ketua' || R === 'sekretaris') { const hr = ['Minggu', 'Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu'][new Date().getDay()]; if (R === 'ketua') panels.push(panel('Piket hari ini (' + hr + ')', people(D('Jadwal').filter(j => String(j.jenis).toLowerCase() === 'piket' && j.hari === hr), j => '<li><div class="g">' + esc(S.sis[j.guru_atau_siswa_id] ? nm(j.guru_atau_siswa_id) : j.guru_atau_siswa_id || '-') + '</div><span class="mu">' + esc(j.mapel_atau_tugas) + '</span></li>'))); }
  if (R === 'sekretaris' || R === 'ketua') panels.push(panel('Tidak hadir hari ini', d.filled ? people(sis.filter(s => d.tdy[s.id] && d.tdy[s.id] !== 'Hadir'), s => '<li><span class="av">' + esc(initials(s.nama)) + '</span><div class="g">' + esc(s.nama) + '</div>' + badge(d.tdy[s.id]) + '</li>') : '<div class="empty">Presensi hari ini belum diisi.</div>'));
  if (R === 'sekretaris') panels.push(panel('Jurnal terbaru', people(D('Jurnal').slice().sort((a, b) => a.tanggal < b.tanggal ? 1 : -1).slice(0, 4), j => '<li><div class="g"><b>' + esc(j.jenis) + '</b><div class="mu" style="font-size:12px">' + fd(j.tanggal) + ' — ' + esc(String(j.uraian).slice(0, 60)) + '</div></div></li>')));
  if (lv('kas')) { const p = donutPanel('c-kas', 'Pembayaran kas lunas', ['Lunas', 'Belum lunas'], [k.lunas, Math.max(0, k.total - k.lunas)], ['#178A45', '#BA1A1A']); panels.push(p.html); draws.push(p.draw); }
  if (R === 'bendahara' || R === 'wali') {
    const pm = paidMap(), tg = {}; D('TagihanKas').forEach(g => { const s = num(g.nominal) - (pm[g.id] || 0); if (s > 0) tg[g.siswa_id] = (tg[g.siswa_id] || 0) + s; });
    const arr = Object.keys(tg).sort((a, b) => tg[b] - tg[a]).slice(0, 5);
    if (R === 'bendahara') { panels.push(panel('Tunggakan terbesar', people(arr, id => '<li><div class="g">' + esc(nm(id)) + '</div><b class="tn">' + rp(tg[id]) + '</b></li>'))); panels.push(panel('Transaksi terakhir', people(D('TransaksiKas').filter(t => t.status !== 'Batal').sort((a, b) => a.tanggal < b.tanggal ? 1 : -1).slice(0, 5), t => '<li><div class="g">' + esc(t.kategori || t.jenis) + '<div class="mu" style="font-size:12px">' + fd(t.tanggal) + '</div></div><b class="tn">' + (t.jenis === 'Pemasukan' ? '+' : '−') + rp(t.jumlah) + '</b></li>'))); }
    else { d.tunggak = { arr, tg }; }
  }
  let h = '';
  if ((R === 'sekretaris' || R === 'wali') && wr('presensi') && !d.filled) h += '<div class="card" style="display:flex;gap:12px;align-items:center;justify-content:space-between;flex-wrap:wrap;margin-bottom:12px"><div><b>Presensi hari ini belum diisi.</b><div class="mu">Selesai dalam sekitar 2 menit dari ponsel.</div></div><button class="btn primary" data-a="go" data-k="presensi">Isi presensi</button></div>';
  h += '<div class="grid g2 g5">' + cards.join('') + '</div><div class="grid g-md2 g-lg3 mt">' + panels.join('') + '</div>';
  if (rd('presensi')) {
    const mt = '<div class="tw"><table><thead><tr><th>Bulan</th><th class="num">Hari efektif</th><th class="num">% Hadir</th><th class="num">Sakit</th><th class="num">Izin</th><th class="num">Alpa</th><th>Tren</th></tr></thead><tbody>' +
      (d.months.length ? d.months.map((m, i) => { const pv = i ? d.months[i - 1].pct : null, dl = pv === null ? '' : (m.pct >= pv ? ' ▲' : ' ▼'); return '<tr><td>' + BLN_F[+m.k.slice(5) - 1] + ' ' + m.k.slice(0, 4) + '</td><td class="num tn">' + m.hari + '</td><td class="num tn"><b>' + m.pct.toFixed(1) + '%</b>' + dl + '</td><td class="num tn">' + m.c.Sakit + '</td><td class="num tn">' + m.c.Izin + '</td><td class="num tn">' + m.c.Alpa + '</td><td style="color:var(--pri)">' + spark(m.spark) + '</td></tr>'; }).join('') : '<tr><td colspan="7" class="empty">Belum ada data presensi semester ini.</td></tr>') + '</tbody></table></div>';
    let side = '';
    if (R === 'wali') {
      const li = [];
      li.push('<li><div class="g">' + (d.agenda[0] ? 'Agenda: <b>' + esc(d.agenda[0].judul) + '</b> (' + fd(d.agenda[0].tanggal) + ')' : 'Tidak ada agenda mendatang') + '</div></li>');
      li.push('<li><div class="g">Tunggakan kas: <b>' + rp(k.tunggakan) + '</b></div></li>');
      li.push('<li><div class="g">' + (d.sering.length ? 'Sering alpa: <b>' + esc(d.sering.map(s => s.nama).join(', ')) + '</b>' : 'Tidak ada siswa sering alpa') + '</div></li>');
      side = '<div class="card cheer"><h2>Pengingat untuk Anda</h2><ul class="list">' + li.join('') + '</ul></div>';
    }
    h += '<div class="grid g-lg-wide mt">' + panel('Rekap kehadiran bulanan', mt) + (side ? '<div>' + side + '</div>' : '') + '</div>';
  }
  if (R === 'wali' && d.butuh.length) h += '<div class="card mt"><h2>Siswa butuh pendampingan</h2><div class="tw"><table><thead><tr><th>Siswa</th><th class="num">Alpa+Bolos</th><th class="num">Rata-rata nilai</th><th class="num">Poin pelanggaran</th></tr></thead><tbody>' + d.butuh.map(s => '<tr><td>' + esc(s.nama) + '</td><td class="num tn">' + (d.ab[s.id] || 0) + '</td><td class="num tn">' + (avgNilai()[s.id] !== undefined ? avgNilai()[s.id].toFixed(1) : '-') + '</td><td class="num tn">' + (poinMap()[s.id] || 0) + '</td></tr>').join('') + '</tbody></table></div></div>';
  el.innerHTML = h; draws.forEach(f => f && f());
}

/* =========================================================================
   LAPORAN
   ========================================================================= */
const LAP = { siswa: 'Data siswa', presensi: 'Rekap presensi', nilai: 'Nilai', prestasi: 'Prestasi', pelanggaran: 'Pelanggaran', jurnal: 'Jurnal & kondisi kelas', kas: 'Keuangan kas' };
function renderLaporan(el) {
  const [lo, hi] = semRange(), ok = Object.keys(LAP).filter(k => rd(REPMOD[k]));
  el.innerHTML = '<div class="card" style="max-width:640px"><h2>Unduh laporan</h2><p class="muted">Laporan hanya memuat data dari modul yang dapat Anda akses. Tahun ajaran mengikuti pilihan di header.</p><div class="fgrid"><div class="full"><label for="lj">Jenis laporan</label><select id="lj">' + ok.map(k => '<option value="' + k + '">' + LAP[k] + '</option>').join('') + '</select></div><div><label for="ld">Dari tanggal</label><input type="date" id="ld" value="' + lo + '"></div><div><label for="ls">Sampai tanggal</label><input type="date" id="ls" value="' + hi + '"></div></div><div id="le" class="err" role="alert" hidden></div><div class="mf"><button class="btn" data-a="dl" data-v="xlsx">' + ic('dl') + ' Excel</button><button class="btn primary" data-a="dl" data-v="pdf">' + ic('dl') + ' PDF</button></div></div>';
}
async function doExport(fmt, btn) {
  const er = $('#le'); er.hidden = true; btn.disabled = true; const old = btn.innerHTML; btn.textContent = 'Menyiapkan…';
  try {
    const j = $('#lj').value, r = await rpc('apiExport', S.token, j, fmt, { tahun: S.tahun, dari: $('#ld').value, sampai: $('#ls').value, semester: j === 'nilai' ? S.semester : '' });
    const bin = atob(r.base64), u8 = new Uint8Array(bin.length); for (let i = 0; i < bin.length; i++) u8[i] = bin.charCodeAt(i);
    const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([u8], { type: fmt === 'pdf' ? 'application/pdf' : 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' })); a.download = r.nama; document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 5000); toast('Laporan diunduh', 'ok');
  } catch (e) { er.textContent = e.message; er.hidden = false; }
  btn.disabled = false; btn.innerHTML = old;
}

/* =========================================================================
   AKUN, PENGATURAN, MIGRASI (Wali Kelas)
   ========================================================================= */
const PERAN = { wali: 'Wali Kelas', ketua: 'Ketua / Wakil', sekretaris: 'Sekretaris', bendahara: 'Bendahara' };
function renderAkun(el) {
  const st = S.settings, F = (k, l, t, extra) => '<div' + (t === 'area' ? ' class="full"' : '') + '><label for="s-' + k + '">' + l + '</label><input id="s-' + k + '" value="' + esc(st[k] || '') + '" ' + (extra || '') + '></div>';
  el.innerHTML = '<div class="card"><div class="card-h"><h2>Akun pengguna</h2><button class="btn primary" data-a="uadd">' + ic('plus') + ' Tambah akun</button></div><div class="tw"><table><thead><tr><th>Nama</th><th>Username</th><th>Peran</th><th>Status</th><th><span class="sr">Aksi</span></th></tr></thead><tbody>' +
    D('Users').map(u => '<tr><td>' + esc(u.nama) + '</td><td class="mono">' + esc(u.username) + '</td><td>' + esc(PERAN[u.peran] || u.peran) + '</td><td>' + badge(u.aktif === 'Ya' ? 'Aktif' : 'Nonaktif') + '</td><td class="act"><button class="icon-btn" data-a="uedit" data-id="' + esc(u.id) + '" aria-label="Ubah akun">' + ic('edit') + '</button><button class="btn sm" data-a="ureset" data-id="' + esc(u.id) + '">Reset sandi</button></td></tr>').join('') + '</tbody></table></div></div>' +
    '<div class="card mt"><h2>Pengaturan kelas</h2><div class="fgrid">' + F('nama_kelas', 'Nama kelas') + F('nama_sekolah', 'Nama sekolah') + F('tahun_aktif', 'Tahun ajaran aktif (2026/2027)') + '<div><label for="s-semester_aktif">Semester aktif</label><select id="s-semester_aktif"><option' + (st.semester_aktif === 'Ganjil' ? ' selected' : '') + '>Ganjil</option><option' + (st.semester_aktif === 'Genap' ? ' selected' : '') + '>Genap</option></select></div>' + F('daftar_tahun', 'Daftar tahun ajaran (pisahkan koma)') + F('kkm', 'Batas nilai (KKM)', '', 'type="number"') + F('ambang_poin', 'Ambang poin pelanggaran', '', 'type="number"') + F('batas_alpa', 'Batas alpa/bolos (pendampingan)', '', 'type="number"') + F('nominal_kas', 'Nominal kas default (Rp)', '', 'type="number"') + '<div class="full"><label for="s-kutipan">Kutipan motivasi (sidebar)</label><input id="s-kutipan" maxlength="140" value="' + esc(st.kutipan || '') + '"></div></div><div id="se" class="err" role="alert" hidden></div><div class="mf"><button class="btn primary" data-a="ssave">Simpan pengaturan</button></div></div>' +
    '<div class="card mt"><h2>Migrasi dari spreadsheet lama</h2><p class="muted">Spreadsheet lama hanya dibaca, tidak diubah. Gunakan akun Google yang sama. Jalankan "Pindai" dulu: tidak ada data yang ditulis. Aman diulang (delta-sync) sebelum peluncuran.</p><label for="mg-s">ID atau URL spreadsheet lama</label><input id="mg-s" placeholder="https://docs.google.com/spreadsheets/d/…"><label for="mg-t">Tahun ajaran tujuan: <b>' + esc(S.tahun) + '</b></label><div id="mg-o" class="mu" style="white-space:pre-line;margin-top:8px"></div><div class="mf"><button class="btn" data-a="mig" data-v="1">Pindai (simulasi)</button><button class="btn primary" data-a="mig" data-v="0">Impor</button></div></div>';
}
function userForm(id) {
  const u = id ? D('Users').find(x => x.id === id) : { aktif: 'Ya', peran: 'sekretaris' };
  openModal('<h2>' + (id ? 'Ubah akun' : 'Tambah akun') + '</h2><form id="uf" novalidate><label for="un">Nama</label><input id="un" value="' + esc(u.nama || '') + '" required><label for="uu">Username</label><input id="uu" value="' + esc(u.username || '') + '" autocapitalize="none" required><label for="up">Peran</label><select id="up">' + Object.keys(PERAN).map(k => '<option value="' + k + '"' + (u.peran === k ? ' selected' : '') + '>' + PERAN[k] + '</option>').join('') + '</select><label for="ua">Status</label><select id="ua"><option value="Ya"' + (u.aktif === 'Ya' ? ' selected' : '') + '>Aktif</option><option value="Tidak"' + (u.aktif !== 'Ya' ? ' selected' : '') + '>Nonaktif</option></select><div id="fe" class="err" role="alert" hidden></div><div class="mf"><button type="button" class="btn" data-a="close">Batal</button><button class="btn primary" id="fb" type="submit">Simpan</button></div></form>');
  $('#uf').onsubmit = async ev => {
    ev.preventDefault(); const b = $('#fb'), er = $('#fe'); er.hidden = true; b.disabled = true;
    try { const r = await rpc('apiUserSave', S.token, { id: id || '', nama: $('#un').value, username: $('#uu').value, peran: $('#up').value, aktif: $('#ua').value }); S.data.Users = r.users; S.rev = r.rev.next; refresh(true); closeModal(); if (r.temp) tempPw($('#uu') ? '' : '', r.temp); else toast('Akun disimpan', 'ok'); }
    catch (e) { er.textContent = e.message; er.hidden = false; b.disabled = false; }
  };
}
function tempPw(_, pw) { openModal('<h2>Sandi sementara</h2><p>Berikan kepada pengguna. Sandi ini hanya tampil sekali dan wajib diganti saat masuk pertama.</p><p class="mono" style="font-size:20px;user-select:all;background:var(--card2);padding:12px;border-radius:8px">' + esc(pw) + '</p><div class="mf"><button class="btn primary" data-a="close">Selesai</button></div>'); }
async function saveSettings() {
  const er = $('#se'), d = {}; er.hidden = true;
  ['nama_kelas', 'nama_sekolah', 'tahun_aktif', 'semester_aktif', 'daftar_tahun', 'kkm', 'ambang_poin', 'batas_alpa', 'nominal_kas', 'kutipan'].forEach(k => d[k] = $('#s-' + k).value);
  try { const r = await rpc('apiSaveSettings', S.token, d); S.settings = r.settings; S.rev = r.rev.next; buildApp(); go('akun', true); refresh(); toast('Pengaturan disimpan', 'ok'); } catch (e) { er.textContent = e.message; er.hidden = false; }
}
async function runMigrasi(dry, btn) {
  const out = $('#mg-o'), src = $('#mg-s').value.trim(); if (!src) { out.textContent = 'Masukkan ID atau URL spreadsheet lama.'; return; }
  btn.disabled = true; out.textContent = ''; let tot = { inserted: 0, updated: 0, skipped: 0 };
  try {
    for (const sh of ['Siswa', 'Pengurus', 'Presensi', 'Jurnal', 'Nilai', 'Prestasi', 'Pelanggaran', 'Konseling', 'KomunikasiOrtu', 'Jadwal', 'Agenda', 'Inventaris', 'TagihanKas', 'TransaksiKas']) {
      out.textContent += sh + '… '; const r = await rpc('apiMigrasi', S.token, src, sh, S.tahun, dry);
      out.textContent += r.ada === false ? 'tidak ada di sumber\n' : '+' + r.inserted + ' baru, ' + r.updated + ' diperbarui, ' + r.skipped + ' dilewati\n';
      tot.inserted += r.inserted; tot.updated += r.updated; tot.skipped += r.skipped;
    }
    out.textContent += '\n' + (dry ? 'Simulasi selesai (tidak ada data ditulis). ' : 'Migrasi selesai. ') + 'Total +' + tot.inserted + ' / ~' + tot.updated; if (!dry) resync();
  } catch (e) { out.textContent += '\nGagal: ' + e.message; }
  btn.disabled = false;
}

/* =========================================================================
   AKSI & EVENT (delegasi)
   ========================================================================= */
const ACT = {
  go: t => go(t.dataset.k), menu: () => openDrawer(), close: () => closeModal(), cyes: () => window.__c(true), cno: () => window.__c(false),
  tab: t => { S.tab[t.dataset.p] = t.dataset.k; S.rendered[t.dataset.p] = -1; renderPage(t.dataset.p); },
  add: t => openForm(t.dataset.k), edit: t => openForm(t.dataset.k, t.dataset.id), del: t => delRec(t.dataset.k, t.dataset.id),
  more: t => { S.lim[t.dataset.k] = (S.lim[t.dataset.k] || 50) + 50; renderPage(S.page); }, import: () => openImport(),
  ptab: t => { S.tab.presensi = t.dataset.k; renderPage('presensi'); },
  st: t => { const d = S.draft; d.m[t.dataset.id].s = t.dataset.v; if (t.dataset.v === 'Hadir') d.m[t.dataset.id].k = ''; d.saved = false; $('#plist').innerHTML = plistHtml(d, true); $('#psum').innerHTML = psumHtml(d); },
  pall: () => { const d = S.draft; Object.keys(d.m).forEach(k => d.m[k] = { s: 'Hadir', k: '' }); $('#plist').innerHTML = plistHtml(d, true); $('#psum').innerHTML = psumHtml(d); },
  psave: () => savePres(),
  ktab: t => { S.tab.kas = t.dataset.k; renderPage('kas'); }, kterbit: () => kasTerbit(), kbayar: t => kasBayar(t.dataset.id), kmasuk: () => kasLain('Pemasukan'), kkeluar: () => kasLain('Pengeluaran'), kbatal: t => kasBatal(t.dataset.id), nota: t => showNota(t.dataset.id),
  dl: t => doExport(t.dataset.v, t), uadd: () => userForm(), uedit: t => userForm(t.dataset.id),
  ureset: async t => { if (!await askConfirm('Reset sandi akun ini? Sandi lama tidak berlaku lagi.', 'Ya, reset')) return; try { const r = await rpc('apiUserReset', S.token, t.dataset.id); tempPw('', r.temp); } catch (e) { toast(e.message, 'err'); } },
  ssave: () => saveSettings(), mig: t => runMigrasi(t.dataset.v === '1', t)
};
function init() {
  initTheme(); $('#ic-brand').innerHTML = ic('cap');
  $('#loginForm').addEventListener('submit', doLogin);
  document.addEventListener('click', e => { const t = e.target.closest('[data-a]'); if (t && ACT[t.dataset.a]) { e.preventDefault(); ACT[t.dataset.a](t, e); } else if (e.target.id === 'ov') closeModal(); });
  document.addEventListener('input', e => {
    if (e.target.id === 'q') onSearch(e);
    else if (e.target.classList.contains('ket') && S.draft) { S.draft.m[e.target.dataset.sid].k = e.target.value; S.draft.saved = false; }
  });
  document.addEventListener('change', e => {
    const id = e.target.id;
    if (id === 'pdate') { S.draft = null; ensureDraft(e.target.value || todayStr()); renderPage('presensi'); }
    else if (id === 'rbln') { S.rekapBln = e.target.value; renderPage('presensi'); }
    else if (id === 'kper') { S.kasPer = e.target.value; renderPage('kas'); }
  });
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && $('#modal-root').firstChild) closeModal(); });
  $('#btnTheme').onclick = () => applyTheme(document.documentElement.getAttribute('data-theme') === 'dark' ? 'light' : 'dark');
  $('#btnLogout').onclick = doLogout; $('#btnMenu').onclick = openDrawer; $('#scrim').onclick = closeDrawer;
  $('#btnRefresh').onclick = () => { toast('Memuat ulang…'); resync(); };
  $('#selTahun').onchange = e => { S.tahun = e.target.value; S.draft = null; try { localStorage.setItem('krpl_pref_tahun', S.tahun); } catch (x) { } S.data = {}; S.kas = null; refresh(true); loadData(0); };
  $('#selSem').onchange = e => { S.semester = e.target.value; try { localStorage.setItem('krpl_pref_sem', S.semester); } catch (x) { } refresh(true); };
  window.addEventListener('pagehide', () => { if (S.token) cacheSave(); });
}
document.addEventListener('DOMContentLoaded', init);


if ('serviceWorker' in navigator) window.addEventListener('load', () => navigator.serviceWorker.register('./sw.js'));
