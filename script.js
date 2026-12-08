/* ==========================================================================
   MitraCek - prototipe monitoring bisnis franchise (frontend-only)
   Data disimpan di localStorage. Tidak ada backend, API, atau autentikasi.
   ========================================================================== */
(function () {
  'use strict';

  /* ======================= Konstanta ======================= */
  const STORAGE_KEY = 'mitracek.data.v1';
  const UI_KEY = 'mitracek.ui.v1';
  const DATA_VERSION = 1;
  const DEMO_DAYS = 180;
  const BRAND = 'Kopi Rumpun'; // merek franchise fiktif untuk data demo
  const TX_PAGE_SIZE = 25;
  const EXP_PAGE_SIZE = 15;

  const COLORS = {
    rev: '#894dfa',      // ungu terang logo
    profit: '#571ca8',   // ungu tua logo
    cogs: '#f59e0b',
    opex: '#b8aed3',
    loss: '#e11d48',
  };

  const MENU = [
    { name: 'Es Kopi Susu Gula Aren', price: 22000, hpp: 8500, w: 3 },
    { name: 'Americano', price: 18000, hpp: 5000, w: 1.5 },
    { name: 'Cafe Latte', price: 25000, hpp: 9000, w: 2 },
    { name: 'Matcha Latte', price: 27000, hpp: 11000, w: 1.2 },
    { name: 'Teh Tarik', price: 15000, hpp: 5000, w: 1.3 },
    { name: 'Croissant Butter', price: 20000, hpp: 9500, w: 1 },
    { name: 'Roti Bakar Cokelat', price: 18000, hpp: 7000, w: 1 },
  ];
  const EXPENSE_CATS = ['Sewa Tempat', 'Gaji Karyawan', 'Listrik & Air', 'Bahan Penunjang', 'Pemasaran', 'Perawatan', 'Lain-lain'];
  const STOCK_ITEMS = [
    { name: 'Biji Kopi Arabika', unit: 'kg', min: 5, base: 14 },
    { name: 'Susu UHT', unit: 'liter', min: 24, base: 60 },
    { name: 'Gula Aren Cair', unit: 'liter', min: 6, base: 15 },
    { name: 'Bubuk Matcha', unit: 'kg', min: 2, base: 5 },
    { name: 'Cup Plastik 16oz', unit: 'pcs', min: 300, base: 900 },
    { name: 'Croissant Beku', unit: 'pcs', min: 40, base: 100 },
  ];
  const UNITS = ['kg', 'gram', 'liter', 'ml', 'pcs', 'pack', 'botol', 'dus'];
  const STATUSES = ['Aktif', 'Tutup Sementara', 'Nonaktif'];

  // [area, kota, manajer, pengali kinerja, tren, status, hari tutup]
  const OUTLET_SEED = [
    ['Gubeng', 'Surabaya', 'Rizky Pratama', 1.55, 0.18],
    ['Tunjungan', 'Surabaya', 'Dewi Lestari', 1.45, 0.10],
    ['Rungkut', 'Surabaya', 'Ahmad Fauzi', 1.05, 0.05],
    ['Sidoarjo Kota', 'Sidoarjo', 'Siti Nurhaliza', 0.95, 0.12],
    ['Gresik Kota Baru', 'Gresik', 'Bayu Saputra', 0.72, -0.15],
    ['Dinoyo', 'Malang', 'Putri Ayu Wulandari', 1.25, 0.20],
    ['Kayutangan', 'Malang', 'Hendra Gunawan', 1.10, 0.02],
    ['Kaliwates', 'Jember', 'Nur Aini', 0.62, -0.20],
    ['Doho', 'Kediri', 'Fajar Nugroho', 0.85, 0.08],
    ['Seturan', 'Yogyakarta', 'Rina Marlina', 1.30, 0.15],
    ['Manahan', 'Solo', 'Agus Setiawan', 0.90, -0.05],
    ['Tembalang', 'Semarang', 'Maya Sari', 1.15, 0.10],
    ['Dago', 'Bandung', 'Yoga Permana', 1.35, 0.06],
    ['Tebet', 'Jakarta Selatan', 'Larasati Putri', 1.50, 0.12],
    ['Kemang', 'Jakarta Selatan', 'Dimas Aditya', 1.20, -0.08],
    ['Summarecon', 'Bekasi', 'Indah Permatasari', 0.80, 0.04],
    ['Margonda', 'Depok', 'Rudi Hartono', 0.98, 0.09],
    ['Renon', 'Denpasar', 'Komang Ayu', 0.70, 0.00, 'Tutup Sementara', 14],
    ['Panakkukang', 'Makassar', 'Andi Syahrul', 1.00, 0.16],
    ['Madiun Kota', 'Madiun', 'Wahyu Hidayat', 0.55, -0.25, 'Nonaktif', 45],
  ];

  const ROLES = {
    owner: {
      label: 'Pemilik Bisnis',
      pages: ['dashboard', 'outlets', 'transactions', 'finance', 'inventory', 'reports'],
      intro: 'Perspektif Pemilik Bisnis',
      desc: 'Melihat kinerja bisnis secara keseluruhan: omzet, laba, pertumbuhan, dan outlet terbaik.',
      icon: 'trophy',
    },
    hq: {
      label: 'Kantor Pusat',
      pages: ['dashboard', 'outlets', 'transactions', 'inventory', 'reports'],
      intro: 'Perspektif Kantor Pusat',
      desc: 'Memantau kinerja tiap outlet, outlet yang perlu perhatian, dan kekurangan stok.',
      icon: 'building',
    },
    manager: {
      label: 'Manajer Outlet',
      pages: ['dashboard', 'transactions', 'finance', 'inventory', 'reports'],
      intro: 'Perspektif Manajer Outlet',
      desc: 'Melihat dan mengelola satu outlet: penjualan, biaya, dan stok.',
      icon: 'store',
    },
  };

  const PAGES = {
    dashboard: { title: 'Dasbor', icon: 'dashboard', sub: 'Ringkasan kinerja bisnis' },
    outlets: { title: 'Outlet', icon: 'store', sub: 'Kelola jaringan outlet franchise' },
    transactions: { title: 'Transaksi', icon: 'receipt', sub: 'Riwayat dan input penjualan' },
    finance: { title: 'Keuangan', icon: 'wallet', sub: 'Omzet, HPP, biaya operasional, dan laba bersih' },
    inventory: { title: 'Inventori', icon: 'package', sub: 'Stok bahan baku per outlet' },
    reports: { title: 'Laporan', icon: 'chart', sub: 'Rekap bisnis, ekspor CSV, dan cetak' },
  };

  const PERIODS = [
    ['7', '7 hari terakhir'], ['30', '30 hari terakhir'], ['90', '90 hari terakhir'],
    ['month', 'Bulan ini'], ['lastmonth', 'Bulan lalu'], ['all', 'Semua data'], ['custom', 'Rentang khusus'],
  ];

  /* ======================= Ikon (inline SVG, gaya Lucide) ======================= */
  const ICONS = {
    dashboard: '<rect x="3" y="3" width="7" height="9" rx="1"/><rect x="14" y="3" width="7" height="5" rx="1"/><rect x="14" y="12" width="7" height="9" rx="1"/><rect x="3" y="16" width="7" height="5" rx="1"/>',
    store: '<path d="M3 9 4.5 4h15L21 9"/><path d="M3 9a3 3 0 0 0 6 0 3 3 0 0 0 6 0 3 3 0 0 0 6 0"/><path d="M5 11v10h14V11"/><path d="M10 21v-5h4v5"/>',
    receipt: '<path d="M6 2h12v20l-3-2-3 2-3-2-3 2z"/><path d="M9 7h6M9 11h6M9 15h4"/>',
    wallet: '<rect x="2" y="6" width="20" height="14" rx="2"/><path d="M2 10h20"/><path d="M16 15h2"/><path d="M6 6V5a2 2 0 0 1 2-2h10"/>',
    package: '<path d="M21 8 12 3 3 8v8l9 5 9-5z"/><path d="m3 8 9 5 9-5"/><path d="M12 13v8"/>',
    chart: '<path d="M3 3v18h18"/><path d="M8 17v-5M13 17V8M18 17v-9"/>',
    plus: '<path d="M12 5v14M5 12h14"/>',
    search: '<circle cx="11" cy="11" r="7"/><path d="m21 21-4.3-4.3"/>',
    edit: '<path d="M17 3a2.8 2.8 0 0 1 4 4L7.5 20.5 2 22l1.5-5.5z"/>',
    trash: '<path d="M3 6h18"/><path d="M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/><path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/>',
    eye: '<path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>',
    download: '<path d="M12 3v12"/><path d="m7 10 5 5 5-5"/><path d="M5 21h14"/>',
    printer: '<path d="M6 9V2h12v7"/><rect x="2" y="9" width="20" height="8" rx="2"/><rect x="6" y="14" width="12" height="8"/>',
    refresh: '<path d="M21 12a9 9 0 1 1-3-6.7L21 8"/><path d="M21 3v5h-5"/>',
    menu: '<path d="M4 6h16M4 12h16M4 18h16"/>',
    x: '<path d="M18 6 6 18M6 6l12 12"/>',
    alert: '<path d="M10.3 3.9 1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0z"/><path d="M12 9v4M12 17h.01"/>',
    up: '<path d="m22 7-8.5 8.5-5-5L2 17"/><path d="M16 7h6v6"/>',
    down: '<path d="m22 17-8.5-8.5-5 5L2 7"/><path d="M16 17h6v-6"/>',
    trophy: '<path d="M8 21h8M12 17v4"/><path d="M7 4h10v5a5 5 0 0 1-10 0z"/><path d="M17 5h3v2a3 3 0 0 1-3 3M7 5H4v2a3 3 0 0 0 3 3"/>',
    check: '<circle cx="12" cy="12" r="10"/><path d="m8 12 3 3 5-6"/>',
    info: '<circle cx="12" cy="12" r="10"/><path d="M12 16v-4M12 8h.01"/>',
    bag: '<path d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z"/><path d="M3 6h18"/><path d="M16 10a4 4 0 0 1-8 0"/>',
    coins: '<circle cx="8" cy="8" r="6"/><path d="M18.1 10.4A6 6 0 1 1 10.3 18"/><path d="M7 6h1v4"/>',
    pin: '<path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0z"/><circle cx="12" cy="10" r="3"/>',
    user: '<circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/>',
    phone: '<path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1.9.4 1.8.7 2.7a2 2 0 0 1-.5 2.1L8 9.8a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.4c.9.3 1.8.6 2.7.7a2 2 0 0 1 1.7 2z"/>',
    swap: '<path d="m7 15 5 5 5-5"/><path d="m7 9 5-5 5 5"/>',
    calendar: '<rect x="3" y="4" width="18" height="18" rx="2"/><path d="M16 2v4M8 2v4M3 10h18"/>',
    database: '<ellipse cx="12" cy="5" rx="9" ry="3"/><path d="M3 5v14c0 1.7 4 3 9 3s9-1.3 9-3V5"/><path d="M3 12c0 1.7 4 3 9 3s9-1.3 9-3"/>',
    building: '<rect x="4" y="2" width="16" height="20" rx="2"/><path d="M9 22v-4h6v4M8 6h.01M16 6h.01M12 6h.01M12 10h.01M12 14h.01M16 10h.01M16 14h.01M8 10h.01M8 14h.01"/>',
    eraser: '<path d="m7 21-4.3-4.3a1 1 0 0 1 0-1.4l10-10a1 1 0 0 1 1.4 0l5.6 5.6a1 1 0 0 1 0 1.4L11 21"/><path d="M22 21H7"/><path d="m5 11 9 9"/>',
    percent: '<path d="M19 5 5 19"/><circle cx="6.5" cy="6.5" r="2.5"/><circle cx="17.5" cy="17.5" r="2.5"/>',
  };
  const icon = (name, size) => `<svg class="i" viewBox="0 0 24 24" aria-hidden="true"${size ? ` style="width:${size}px;height:${size}px"` : ''}>${ICONS[name] || ''}</svg>`;

  /* ======================= Utilitas ======================= */
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  const esc = v => String(v == null ? '' : v).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const pad = n => String(n).padStart(2, '0');
  const toISO = d => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
  const fromISO = s => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d); };
  const todayISO = () => toISO(new Date());
  const addDays = (iso, n) => { const d = fromISO(iso); d.setDate(d.getDate() + n); return toISO(d); };
  const daysBetween = (a, b) => Math.round((fromISO(b) - fromISO(a)) / 86400000);
  const isISODate = s => /^\d{4}-\d{2}-\d{2}$/.test(s) && toISO(fromISO(s)) === s;
  const roundTo = (v, step) => Math.round(v / step) * step;
  const trunc = (s, n) => (s.length > n ? s.slice(0, n - 1) + '…' : s);
  const debounce = (fn, ms) => { let t; return (...a) => { clearTimeout(t); t = setTimeout(() => fn(...a), ms); }; };

  const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];
  const nf = new Intl.NumberFormat('id-ID');
  const fmtNum = n => nf.format(Math.round(n || 0));
  const fmtRp = n => (n < 0 ? '-' : '') + 'Rp ' + nf.format(Math.abs(Math.round(n || 0)));
  const fmtCompact = n => {
    const a = Math.abs(n || 0), s = n < 0 ? '-' : '';
    if (a >= 1e9) return `${s}Rp ${(a / 1e9).toFixed(2).replace('.', ',')} M`;
    if (a >= 1e6) return `${s}Rp ${(a / 1e6).toFixed(1).replace('.', ',')} jt`;
    if (a >= 1e3) return `${s}Rp ${Math.round(a / 1e3)} rb`;
    return `${s}Rp ${Math.round(a)}`;
  };
  const fmtKpi = n => (Math.abs(n) >= 1e9 ? fmtCompact(n) : fmtRp(n));
  const fmtPct = n => (isFinite(n) ? `${(n * 100).toFixed(1).replace('.', ',')}%` : '-');
  const fmtDate = iso => { if (!iso) return '-'; const d = fromISO(iso); return `${d.getDate()} ${MONTHS[d.getMonth()]} ${d.getFullYear()}`; };
  const fmtDateShort = iso => { const d = fromISO(iso); return `${d.getDate()} ${MONTHS[d.getMonth()]}`; };
  const shortName = n => (n && n.startsWith(BRAND + ' ') ? n.slice(BRAND.length + 1) : n);
  const opt = (v, l, sel) => `<option value="${esc(v)}"${String(v) === String(sel) ? ' selected' : ''}>${esc(l)}</option>`;

  function mulberry32(a) {
    return function () {
      a |= 0; a = (a + 0x6D2B79F5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  /* ======================= Data demo ======================= */
  const ID_PREFIX = { outlet: 'OUT', trx: 'TRX', exp: 'EXP', inv: 'INV' };
  const ID_PAD = { outlet: 3, trx: 6, exp: 5, inv: 4 };
  function nextId(d, kind) {
    d.seq[kind] = (d.seq[kind] || 0) + 1;
    return `${ID_PREFIX[kind]}-${String(d.seq[kind]).padStart(ID_PAD[kind], '0')}`;
  }

  function generateDemoData() {
    const rnd = mulberry32(20261208);
    const today = todayISO();
    const start = addDays(today, -(DEMO_DAYS - 1));
    const now = new Date().toISOString();
    const data = { version: DATA_VERSION, seededAt: today, outlets: [], transactions: [], expenses: [], inventory: [], seq: {} };
    const totalW = MENU.reduce((s, m) => s + m.w, 0);
    const pick = exclude => {
      for (let guard = 0; guard < 20; guard++) {
        let r = rnd() * totalW;
        const p = MENU.find(m => (r -= m.w) < 0) || MENU[0];
        if (p !== exclude) return p;
      }
      return MENU.find(m => m !== exclude);
    };

    OUTLET_SEED.forEach(seed => {
      const [area, city, manager, mult, trend, status = 'Aktif', closedDays = 0] = seed;
      const id = nextId(data, 'outlet');
      const closeDate = closedDays ? addDays(today, -closedDays) : null;
      data.outlets.push({
        id, name: `${BRAND} ${area}`, location: `${area}, ${city}`, manager,
        phone: '08' + String(Math.floor(1e9 + rnd() * 8.9e9)).slice(0, 10),
        status, openedAt: addDays(start, -30 - Math.floor(rnd() * 700)),
        source: 'demo', createdAt: now, updatedAt: now,
      });

      // Transaksi: rekap penjualan harian per produk (2 produk per hari)
      for (let i = 0; i < DEMO_DAYS; i++) {
        const date = addDays(start, i);
        if (closeDate && date > closeDate) break;
        const dow = fromISO(date).getDay();
        const weekend = dow === 0 || dow === 6 ? 1.28 : dow === 5 ? 1.1 : 1;
        const tf = 1 + trend * ((i - DEMO_DAYS / 2) / (DEMO_DAYS / 2));
        const p1 = pick(null), p2 = pick(p1);
        [p1, p2].forEach(p => {
          const qty = Math.max(1, Math.round(38 * mult * tf * weekend * (0.7 + rnd() * 0.6)));
          data.transactions.push({ id: nextId(data, 'trx'), outletId: id, date, product: p.name, qty, revenue: qty * p.price, cogs: qty * p.hpp, source: 'demo' });
        });
      }

      // Biaya operasional bulanan
      const rent = roundTo(5.5e6 + rnd() * 3.5e6, 1e5);
      const salary = roundTo(9e6 + mult * 1.5e6, 1e5);
      const s0 = fromISO(start);
      const m = new Date(s0.getFullYear(), s0.getMonth(), 1);
      const add = (date, category, amount, note) => {
        if (date < start || date > today) return;
        if (closeDate && date > closeDate) {
          if (status === 'Nonaktif') return;
          if (!['Sewa Tempat', 'Gaji Karyawan', 'Perawatan'].includes(category)) return;
        }
        data.expenses.push({ id: nextId(data, 'exp'), outletId: id, date, category, amount, note, source: 'demo' });
      };
      while (toISO(m) <= today) {
        const ym = `${m.getFullYear()}-${pad(m.getMonth() + 1)}`;
        add(`${ym}-01`, 'Sewa Tempat', rent, 'Sewa bulanan');
        add(`${ym}-10`, 'Bahan Penunjang', roundTo(6e5 + rnd() * 9e5, 5e4), 'Es batu, gas, perlengkapan kebersihan');
        if (rnd() < 0.5) add(`${ym}-15`, 'Pemasaran', roundTo(4e5 + rnd() * 8e5, 5e4), 'Promo media sosial');
        if (rnd() < 0.2) add(`${ym}-18`, 'Perawatan', roundTo(3e5 + rnd() * 1.2e6, 5e4), 'Servis mesin espresso');
        add(`${ym}-20`, 'Listrik & Air', roundTo(1.1e6 + rnd() * 1.1e6 * mult, 5e4), 'Tagihan listrik dan air');
        add(`${ym}-25`, 'Gaji Karyawan', salary + roundTo(rnd() * 8e5, 5e4), 'Gaji 3 karyawan');
        m.setMonth(m.getMonth() + 1);
      }
      if (status === 'Tutup Sementara') add(addDays(closeDate, 2), 'Perawatan', 8500000, 'Renovasi interior outlet');

      // Inventori
      STOCK_ITEMS.forEach(it => {
        let stock = Math.round(it.base * (0.55 + rnd() * 1.1) * (0.7 + mult * 0.3));
        const r = rnd();
        if (status === 'Nonaktif') stock = Math.round(it.min * rnd() * 0.6);
        else if (r < 0.06) stock = 0;
        else if (r < 0.2) stock = Math.max(1, Math.round(it.min * (0.3 + rnd() * 0.6)));
        data.inventory.push({ id: nextId(data, 'inv'), outletId: id, product: it.name, unit: it.unit, stock, minStock: it.min, updatedAt: addDays(today, -Math.floor(rnd() * 6)), source: 'demo' });
      });
    });
    return data;
  }

  /* ======================= Penyimpanan ======================= */
  let db = null;
  let storageOK = true;
  let storedBytes = 0;

  function loadData() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const d = JSON.parse(raw);
        if (d && d.version === DATA_VERSION && ['outlets', 'transactions', 'expenses', 'inventory'].every(k => Array.isArray(d[k]))) {
          d.seq = d.seq || {};
          storedBytes = raw.length;
          return d;
        }
      }
    } catch (e) { /* data rusak: muat ulang demo */ }
    const d = generateDemoData();
    persist(d, true);
    return d;
  }

  function persist(d = db, silent = false) {
    try {
      const raw = JSON.stringify(d);
      localStorage.setItem(STORAGE_KEY, raw);
      storedBytes = raw.length;
      storageOK = true;
      return true;
    } catch (e) {
      storageOK = false;
      if (!silent) toast('Gagal menyimpan ke browser. Penyimpanan penuh atau diblokir.', 'error');
      return false;
    }
  }

  /* ======================= State tampilan ======================= */
  function defaultFilters() {
    const t = todayISO();
    return {
      dash: { period: '30', outlet: 'all', from: '', to: '' },
      outlets: { period: '30', from: '', to: '', q: '', perf: 'all', status: 'all', sort: 'rev' },
      tx: { q: '', outlet: 'all', from: addDays(t, -29), to: t, source: 'all', page: 1 },
      fin: { period: '30', outlet: 'all', from: '', to: '' },
      exp: { q: '', cat: 'all', source: 'all', page: 1 },
      inv: { q: '', outlet: 'all', status: 'all' },
      rep: { period: '90', outlet: 'all', from: '', to: '' },
    };
  }
  function loadUI() {
    let saved = {};
    try { saved = JSON.parse(localStorage.getItem(UI_KEY) || '{}') || {}; } catch (e) { saved = {}; }
    return {
      page: 'dashboard',
      role: ROLES[saved.role] ? saved.role : 'owner',
      managerOutletId: saved.managerOutletId || null,
      bannerHidden: !!saved.bannerHidden,
      f: defaultFilters(),
    };
  }
  const ui = loadUI();
  function saveUI() {
    try { localStorage.setItem(UI_KEY, JSON.stringify({ role: ui.role, managerOutletId: ui.managerOutletId, bannerHidden: ui.bannerHidden })); } catch (e) { /* abaikan */ }
  }

  const isManager = () => ui.role === 'manager';
  const canManageOutlets = () => ui.role !== 'manager';
  const canDeleteOutlets = () => ui.role === 'owner';
  const outletById = id => db.outlets.find(o => o.id === id);
  const sortedOutlets = () => db.outlets.slice().sort((a, b) => a.name.localeCompare(b.name, 'id'));
  function ensureManagerOutlet() {
    if (!db.outlets.length) { ui.managerOutletId = null; return; }
    if (!outletById(ui.managerOutletId)) {
      const first = sortedOutlets().find(o => o.status === 'Aktif') || sortedOutlets()[0];
      ui.managerOutletId = first.id;
    }
  }
  function visibleOutlets() {
    return isManager() ? db.outlets.filter(o => o.id === ui.managerOutletId) : db.outlets;
  }
  function scopeOutletId(selected) {
    if (isManager()) return ui.managerOutletId || '__none__';
    return !selected || selected === 'all' ? null : selected;
  }

  /* ======================= Kalkulasi ======================= */
  function dataBounds() {
    let min = todayISO(), max = todayISO();
    db.transactions.forEach(t => { if (t.date < min) min = t.date; if (t.date > max) max = t.date; });
    db.expenses.forEach(e => { if (e.date < min) min = e.date; if (e.date > max) max = e.date; });
    return { min, max };
  }
  function resolveRange(f) {
    const t = todayISO();
    switch (f.period) {
      case '7': return { from: addDays(t, -6), to: t };
      case '90': return { from: addDays(t, -89), to: t };
      case 'month': return { from: t.slice(0, 8) + '01', to: t };
      case 'lastmonth': {
        const d = fromISO(t);
        return { from: toISO(new Date(d.getFullYear(), d.getMonth() - 1, 1)), to: toISO(new Date(d.getFullYear(), d.getMonth(), 0)) };
      }
      case 'all': { const b = dataBounds(); return { from: b.min, to: b.max }; }
      case 'custom': {
        let from = isISODate(f.from) ? f.from : addDays(t, -29);
        let to = isISODate(f.to) ? f.to : t;
        if (from > to) [from, to] = [to, from];
        return { from, to };
      }
      default: return { from: addDays(t, -29), to: t };
    }
  }
  function prevRange(r) {
    const len = daysBetween(r.from, r.to) + 1;
    return { from: addDays(r.from, -len), to: addDays(r.from, -1) };
  }
  const rangeText = r => `${fmtDate(r.from)} s.d. ${fmtDate(r.to)}`;
  const zeroAgg = () => ({ rev: 0, cogs: 0, opex: 0, count: 0, qty: 0 });

  function aggregate(range, outletId) {
    const byOutlet = new Map();
    const byProduct = new Map();
    const tot = zeroAgg();
    const src = { demo: { rev: 0, cogs: 0, opex: 0, tx: 0, exp: 0 }, input: { rev: 0, cogs: 0, opex: 0, tx: 0, exp: 0 } };
    const slot = id => { let a = byOutlet.get(id); if (!a) { a = zeroAgg(); byOutlet.set(id, a); } return a; };
    for (const t of db.transactions) {
      if (t.date < range.from || t.date > range.to) continue;
      if (outletId && t.outletId !== outletId) continue;
      const a = slot(t.outletId);
      a.rev += t.revenue; a.cogs += t.cogs; a.count++; a.qty += t.qty;
      tot.rev += t.revenue; tot.cogs += t.cogs; tot.count++; tot.qty += t.qty;
      const s = src[t.source === 'input' ? 'input' : 'demo']; s.rev += t.revenue; s.cogs += t.cogs; s.tx++;
      let p = byProduct.get(t.product); if (!p) { p = { product: t.product, rev: 0, cogs: 0, qty: 0, count: 0 }; byProduct.set(t.product, p); }
      p.rev += t.revenue; p.cogs += t.cogs; p.qty += t.qty; p.count++;
    }
    for (const e of db.expenses) {
      if (e.date < range.from || e.date > range.to) continue;
      if (outletId && e.outletId !== outletId) continue;
      slot(e.outletId).opex += e.amount;
      tot.opex += e.amount;
      const s = src[e.source === 'input' ? 'input' : 'demo']; s.opex += e.amount; s.exp++;
    }
    const profit = tot.rev - tot.cogs - tot.opex; // Laba Bersih = Omzet - HPP - Biaya Operasional
    return { ...tot, profit, gross: tot.rev - tot.cogs, margin: tot.rev ? profit / tot.rev : NaN, byOutlet, byProduct, src };
  }

  function perfOf(a) {
    if (!a || a.rev <= 0) return { key: 'none', label: 'Tanpa Penjualan', cls: 'muted' };
    const m = (a.rev - a.cogs - a.opex) / a.rev;
    if (m >= 0.2) return { key: 'top', label: 'Unggul', cls: 'success' };
    if (m >= 0.05) return { key: 'stable', label: 'Stabil', cls: 'info' };
    return { key: 'risk', label: 'Perlu Perhatian', cls: 'danger' };
  }
  const PERF_OPTIONS = [['all', 'Semua kinerja'], ['top', 'Unggul (margin ≥ 20%)'], ['stable', 'Stabil (5-20%)'], ['risk', 'Perlu Perhatian (< 5%)'], ['none', 'Tanpa Penjualan']];

  function stockStatus(i) {
    if (i.stock <= 0) return { key: 'out', label: 'Habis', cls: 'danger' };
    if (i.stock <= i.minStock) return { key: 'low', label: 'Menipis', cls: 'warning' };
    return { key: 'ok', label: 'Aman', cls: 'success' };
  }
  function inventoryStats(outletId) {
    const items = db.inventory.filter(i => !outletId || i.outletId === outletId);
    let low = 0, out = 0;
    const alerts = [];
    items.forEach(i => { const s = stockStatus(i).key; if (s === 'low') low++; if (s === 'out') out++; if (s !== 'ok') alerts.push(i); });
    alerts.sort((a, b) => a.stock / (a.minStock || 1) - b.stock / (b.minStock || 1));
    return { total: items.length, low, out, alerts };
  }
  const delta = (c, p) => (p ? (c - p) / Math.abs(p) : null);

  // Deret waktu untuk grafik tren
  function bucketMode(range) { const d = daysBetween(range.from, range.to) + 1; return d <= 45 ? 'day' : d <= 210 ? 'week' : 'month'; }
  function bucketKey(iso, mode) {
    if (mode === 'day') return iso;
    if (mode === 'month') return iso.slice(0, 7);
    const d = fromISO(iso); d.setDate(d.getDate() - ((d.getDay() + 6) % 7)); return toISO(d);
  }
  function bucketLabel(key, mode) {
    if (mode === 'month') { const [y, m] = key.split('-'); return `${MONTHS[+m - 1]} ${y.slice(2)}`; }
    return fmtDateShort(key);
  }
  function series(range, outletId, mode = bucketMode(range)) {
    const keys = [];
    if (mode === 'day') { for (let c = range.from; c <= range.to; c = addDays(c, 1)) keys.push(c); }
    else if (mode === 'week') { for (let c = bucketKey(range.from, 'week'); c <= range.to; c = addDays(c, 7)) keys.push(c); }
    else {
      const d = fromISO(range.from.slice(0, 8) + '01');
      while (toISO(d) <= range.to) { keys.push(toISO(d).slice(0, 7)); d.setMonth(d.getMonth() + 1); }
    }
    const map = new Map(keys.map(k => [k, { rev: 0, cogs: 0, opex: 0 }]));
    db.transactions.forEach(t => {
      if (t.date < range.from || t.date > range.to || (outletId && t.outletId !== outletId)) return;
      const b = map.get(bucketKey(t.date, mode)); if (b) { b.rev += t.revenue; b.cogs += t.cogs; }
    });
    db.expenses.forEach(e => {
      if (e.date < range.from || e.date > range.to || (outletId && e.outletId !== outletId)) return;
      const b = map.get(bucketKey(e.date, mode)); if (b) b.opex += e.amount;
    });
    return { mode, labels: keys.map(k => bucketLabel(k, mode)), rows: keys.map(k => map.get(k)) };
  }
  const modeText = m => ({ day: 'harian', week: 'mingguan', month: 'bulanan' }[m]);

  /* ======================= Grafik ======================= */
  const charts = {};
  const fallbackCharts = {};
  function destroyChart(id) {
    if (charts[id]) { try { charts[id].destroy(); } catch (e) { /* abaikan */ } delete charts[id]; }
    delete fallbackCharts[id];
  }
  function destroyAllCharts() { Object.keys(charts).forEach(destroyChart); Object.keys(fallbackCharts).forEach(destroyChart); }

  function drawChart(id, cfg) {
    const el = document.getElementById(id);
    if (!el) return;
    destroyChart(id);
    const hasData = cfg.labels.length && cfg.datasets.some(d => d.data.some(v => v));
    if (!hasData) { el.innerHTML = `<div class="chart-empty">${icon('chart', 22)}<span>Belum ada data untuk filter ini</span></div>`; return; }
    if (window.Chart) {
      el.innerHTML = '<canvas role="img"></canvas>';
      el.firstChild.setAttribute('aria-label', cfg.aria || 'Grafik');
      try { charts[id] = new window.Chart(el.firstChild, chartJsConfig(cfg)); return; } catch (e) { console.warn('Chart.js gagal, memakai grafik SVG.', e); }
    }
    fallbackCharts[id] = cfg;
    el.innerHTML = svgChart(cfg, el.clientWidth || 600, el.clientHeight || 280);
  }

  function chartJsConfig(cfg) {
    const hz = !!cfg.horizontal, money = cfg.money !== false, isLine = cfg.type === 'line';
    const tick = v => (money ? fmtCompact(v).replace('Rp ', '') : fmtNum(v));
    const valAxis = hz ? 'x' : 'y', catAxis = hz ? 'y' : 'x';
    return {
      type: cfg.type,
      data: {
        labels: cfg.labels,
        datasets: cfg.datasets.map(d => ({
          label: d.label, data: d.data,
          backgroundColor: isLine ? d.color + '22' : (d.colors || d.color),
          borderColor: d.color, borderWidth: isLine ? 2.2 : 0, borderRadius: isLine ? 0 : 5,
          fill: isLine && !!d.fill, tension: 0.3,
          pointRadius: cfg.labels.length > 35 ? 0 : 2.5, pointHoverRadius: 5, maxBarThickness: 30,
        })),
      },
      options: {
        responsive: true, maintainAspectRatio: false, indexAxis: hz ? 'y' : 'x', animation: { duration: 350 },
        interaction: { mode: 'index', intersect: false },
        plugins: {
          legend: { display: cfg.datasets.length > 1, position: 'bottom', labels: { boxWidth: 10, boxHeight: 10, usePointStyle: true, padding: 14 } },
          tooltip: { callbacks: { label: c => ` ${c.dataset.label}: ${money ? fmtRp(c.parsed[valAxis]) : fmtNum(c.parsed[valAxis])}` } },
        },
        scales: {
          [valAxis]: { beginAtZero: true, ticks: { callback: tick, maxTicksLimit: 6 }, grid: { color: '#efedf5' }, border: { display: false } },
          [catAxis]: { grid: { display: false }, ticks: { autoSkip: true, maxRotation: 0, maxTicksLimit: hz ? 30 : 10, callback(v) { const l = this.getLabelForValue(v); return trunc(String(l), hz ? 20 : 14); } } },
        },
      },
    };
  }

  function niceScale(min, max, ticks) {
    if (max === min) max = min + 1;
    const rough = (max - min) / ticks;
    const mag = Math.pow(10, Math.floor(Math.log10(rough)));
    const r = rough / mag;
    const step = (r <= 1 ? 1 : r <= 2 ? 2 : r <= 2.5 ? 2.5 : r <= 5 ? 5 : 10) * mag;
    return { min: Math.floor(min / step) * step, max: Math.ceil(max / step) * step, step };
  }

  // Grafik cadangan bila Chart.js tidak tersedia (offline / CDN diblokir)
  function svgChart(cfg, W, H) {
    const money = cfg.money !== false, hz = !!cfg.horizontal, isLine = cfg.type === 'line';
    const n = cfg.labels.length, k = cfg.datasets.length;
    const legendH = k > 1 ? 24 : 0;
    const padT = 10 + legendH, padR = 16;
    const padL = hz ? Math.min(150, Math.max(80, W * 0.28)) : 56;
    const padB = 26;
    const pw = Math.max(10, W - padL - padR), ph = Math.max(10, H - padT - padB);
    const vals = cfg.datasets.flatMap(d => d.data.map(Number).filter(isFinite));
    const sc = niceScale(Math.min(0, ...vals), Math.max(0, ...vals), 4);
    const span = sc.max - sc.min || 1;
    const tick = v => (money ? fmtCompact(v).replace('Rp ', '') : fmtNum(v));
    const fmtV = v => (money ? fmtRp(v) : fmtNum(v));
    const vpos = v => (hz ? padL + ((v - sc.min) / span) * pw : padT + ph - ((v - sc.min) / span) * ph);
    let s = `<svg class="svg-chart" viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(cfg.aria || 'Grafik')}">`;
    if (k > 1) {
      let lx = padL;
      cfg.datasets.forEach(d => { s += `<rect x="${lx}" y="5" width="10" height="10" rx="2" fill="${d.color}"/><text x="${lx + 14}" y="14" class="svg-legend">${esc(d.label)}</text>`; lx += 30 + d.label.length * 6.6; });
    }
    for (let v = sc.min; v <= sc.max + sc.step / 2; v += sc.step) {
      const p = vpos(v).toFixed(1);
      s += hz
        ? `<line x1="${p}" x2="${p}" y1="${padT}" y2="${padT + ph}" class="svg-grid"/><text x="${p}" y="${H - 6}" text-anchor="middle" class="svg-tick">${tick(v)}</text>`
        : `<line x1="${padL}" x2="${padL + pw}" y1="${p}" y2="${p}" class="svg-grid"/><text x="${padL - 6}" y="${+p + 4}" text-anchor="end" class="svg-tick">${tick(v)}</text>`;
    }
    const every = Math.max(1, Math.ceil(n / 8));
    if (isLine) {
      const x = i => padL + (n > 1 ? (pw / (n - 1)) * i : pw / 2);
      cfg.datasets.forEach(d => {
        const pts = d.data.map((v, i) => `${x(i).toFixed(1)},${vpos(v || 0).toFixed(1)}`).join(' ');
        if (d.fill) s += `<polygon points="${x(0).toFixed(1)},${vpos(0).toFixed(1)} ${pts} ${x(n - 1).toFixed(1)},${vpos(0).toFixed(1)}" fill="${d.color}" opacity=".12"/>`;
        s += `<polyline points="${pts}" fill="none" stroke="${d.color}" stroke-width="2.2" stroke-linejoin="round" stroke-linecap="round"/>`;
        if (n <= 40) d.data.forEach((v, i) => { s += `<circle cx="${x(i).toFixed(1)}" cy="${vpos(v || 0).toFixed(1)}" r="3" fill="${d.color}"><title>${esc(cfg.labels[i])} · ${esc(d.label)}: ${fmtV(v)}</title></circle>`; });
      });
      cfg.labels.forEach((l, i) => { if (i % every === 0) s += `<text x="${x(i).toFixed(1)}" y="${H - 8}" text-anchor="middle" class="svg-tick">${esc(l)}</text>`; });
    } else if (!hz) {
      const band = pw / n, bw = Math.max(2, Math.min(28, (band * 0.72) / k));
      cfg.datasets.forEach((d, j) => d.data.forEach((v, i) => {
        const x0 = padL + band * i + (band - bw * k) / 2 + bw * j, y0 = vpos(0), y1 = vpos(v || 0);
        s += `<rect x="${x0.toFixed(1)}" y="${Math.min(y0, y1).toFixed(1)}" width="${bw.toFixed(1)}" height="${Math.max(1, Math.abs(y1 - y0)).toFixed(1)}" rx="3" fill="${(d.colors && d.colors[i]) || d.color}"><title>${esc(cfg.labels[i])} · ${esc(d.label)}: ${fmtV(v)}</title></rect>`;
      }));
      cfg.labels.forEach((l, i) => { if (i % every === 0) s += `<text x="${(padL + band * i + band / 2).toFixed(1)}" y="${H - 8}" text-anchor="middle" class="svg-tick">${esc(trunc(l, 12))}</text>`; });
    } else {
      const band = ph / n, bh = Math.max(2, Math.min(16, (band * 0.72) / k));
      cfg.datasets.forEach((d, j) => d.data.forEach((v, i) => {
        const y0 = padT + band * i + (band - bh * k) / 2 + bh * j, x0 = vpos(0), x1 = vpos(v || 0);
        s += `<rect x="${Math.min(x0, x1).toFixed(1)}" y="${y0.toFixed(1)}" width="${Math.max(1, Math.abs(x1 - x0)).toFixed(1)}" height="${bh.toFixed(1)}" rx="3" fill="${(d.colors && d.colors[i]) || d.color}"><title>${esc(cfg.labels[i])} · ${esc(d.label)}: ${fmtV(v)}</title></rect>`;
      }));
      cfg.labels.forEach((l, i) => { s += `<text x="${padL - 8}" y="${(padT + band * i + band / 2 + 4).toFixed(1)}" text-anchor="end" class="svg-tick">${esc(trunc(l, 20))}</text>`; });
    }
    return s + '</svg>';
  }
  const redrawFallbacks = debounce(() => {
    Object.entries(fallbackCharts).forEach(([id, cfg]) => { const el = document.getElementById(id); if (el) el.innerHTML = svgChart(cfg, el.clientWidth || 600, el.clientHeight || 280); });
  }, 200);

  // Konfigurasi grafik yang dipakai ulang
  function trendChart(id, range, outletId) {
    const s = series(range, outletId);
    drawChart(id, {
      type: 'line', labels: s.labels, aria: 'Tren omzet',
      datasets: [
        { label: 'Omzet', data: s.rows.map(r => r.rev), color: COLORS.rev, fill: true },
        { label: 'Laba kotor (Omzet - HPP)', data: s.rows.map(r => r.rev - r.cogs), color: COLORS.profit },
      ],
    });
    return s.mode;
  }
  function outletCompareChart(id, agg, limit) {
    let rows = visibleOutlets().map(o => { const a = agg.byOutlet.get(o.id) || zeroAgg(); return { name: shortName(o.name), rev: a.rev, profit: a.rev - a.cogs - a.opex }; })
      .sort((a, b) => b.rev - a.rev);
    if (limit) rows = rows.slice(0, limit);
    drawChart(id, {
      type: 'bar', horizontal: true, labels: rows.map(r => r.name), aria: 'Perbandingan omzet dan laba per outlet',
      datasets: [
        { label: 'Omzet', data: rows.map(r => r.rev), color: COLORS.rev },
        { label: 'Laba bersih', data: rows.map(r => r.profit), color: COLORS.profit, colors: rows.map(r => (r.profit < 0 ? COLORS.loss : COLORS.profit)) },
      ],
    });
  }
  function productChart(id, agg) {
    const rows = Array.from(agg.byProduct.values()).sort((a, b) => b.rev - a.rev);
    drawChart(id, {
      type: 'bar', horizontal: true, labels: rows.map(r => r.product), aria: 'Penjualan per produk',
      datasets: [{ label: 'Omzet', data: rows.map(r => r.rev), color: COLORS.rev }],
    });
  }

  /* ======================= Komponen UI ======================= */
  function toast(msg, type = 'success') {
    const root = $('#toasts');
    const el = document.createElement('div');
    el.className = `toast toast-${type}`;
    el.setAttribute('role', type === 'error' ? 'alert' : 'status');
    el.innerHTML = `${icon(type === 'error' ? 'alert' : type === 'info' ? 'info' : 'check')}<span>${esc(msg)}</span>`;
    root.appendChild(el);
    setTimeout(() => { el.classList.add('hide'); setTimeout(() => el.remove(), 300); }, 3200);
  }

  const badge = (text, cls) => `<span class="badge badge-${cls}">${esc(text)}</span>`;
  const sourceBadge = s => (s === 'input' ? '<span class="badge badge-input" title="Data yang Anda masukkan">Input</span>' : '<span class="badge badge-demo" title="Data simulasi demo">Demo</span>');
  const statusBadge = s => badge(s, s === 'Aktif' ? 'success' : s === 'Tutup Sementara' ? 'warning' : 'muted');

  function deltaHtml(d, invert = false) {
    if (d == null || !isFinite(d)) return '<span class="delta neutral">Belum ada pembanding</span>';
    const up = d >= 0, good = invert ? !up : up;
    return `<span class="delta ${good ? 'pos' : 'neg'}">${icon(up ? 'up' : 'down')}${fmtPct(Math.abs(d))}</span><span class="muted">vs periode lalu</span>`;
  }
  function kpi({ label, value, title = '', icon: ic, tone = 'purple', foot = '', action = '' }) {
    return `<div class="card kpi tone-${tone}${action ? ' clickable' : ''}"${action ? ` data-action="${action}" role="button" tabindex="0"` : ''}>
      <div class="kpi-top"><span class="kpi-label">${esc(label)}</span><span class="kpi-icon">${icon(ic)}</span></div>
      <div class="kpi-value"${title ? ` title="${esc(title)}"` : ''}>${value}</div>
      <div class="kpi-foot">${foot}</div></div>`;
  }
  function emptyState(title, text, cta = '') {
    return `<div class="empty"><div class="empty-icon">${icon('search', 22)}</div><strong>${esc(title)}</strong><p>${esc(text)}</p>${cta}</div>`;
  }
  const emptyRow = (cols, title, text, cta = '') => `<tr><td colspan="${cols}">${emptyState(title, text, cta)}</td></tr>`;

  function toolbar(left, right = '') {
    return `<div class="toolbar no-print"><div class="toolbar-filters">${left}</div>${right ? `<div class="toolbar-actions">${right}</div>` : ''}</div>`;
  }
  function periodControls(group, f, scope = 'page') {
    const t = todayISO();
    let h = `<label class="filter"><span>Periode</span><select class="input" data-filter="${group}.period" data-scope="${scope}">${PERIODS.map(([v, l]) => opt(v, l, f.period)).join('')}</select></label>`;
    if (f.period === 'custom') {
      h += `<label class="filter"><span>Dari tanggal</span><input type="date" class="input" data-filter="${group}.from" data-scope="${scope}" value="${esc(f.from)}" max="${t}"></label>
            <label class="filter"><span>Sampai tanggal</span><input type="date" class="input" data-filter="${group}.to" data-scope="${scope}" value="${esc(f.to)}" max="${t}"></label>`;
    }
    return h;
  }
  function outletFilter(group, f, scope = 'page') {
    if (isManager()) return '';
    return `<label class="filter"><span>Outlet</span><select class="input" data-filter="${group}.outlet" data-scope="${scope}"><option value="all">Semua outlet</option>${sortedOutlets().map(o => opt(o.id, shortName(o.name), f.outlet)).join('')}</select></label>`;
  }
  function searchBox(group, value, placeholder, scope) {
    return `<label class="filter"><span>Cari</span><span class="search">${icon('search')}<input type="search" class="input" data-filter="${group}.q" data-scope="${scope}" value="${esc(value)}" placeholder="${esc(placeholder)}" aria-label="${esc(placeholder)}"></span></label>`;
  }
  function selectFilter(label, group, key, value, options, scope) {
    return `<label class="filter"><span>${esc(label)}</span><select class="input" data-filter="${group}.${key}" data-scope="${scope}">${options.map(([v, l]) => opt(v, l, value)).join('')}</select></label>`;
  }
  const rangeChip = r => `<span class="range-chip" title="Rentang data yang ditampilkan">${icon('calendar')}${rangeText(r)}</span>`;
  const sourceOptions = [['all', 'Semua sumber'], ['input', 'Input aktual'], ['demo', 'Data demo']];

  function pager(total, page, size, action) {
    const pages = Math.max(1, Math.ceil(total / size));
    if (!total) return '';
    const info = `<span class="muted">Menampilkan ${fmtNum((page - 1) * size + 1)}-${fmtNum(Math.min(total, page * size))} dari ${fmtNum(total)} data</span>`;
    if (pages <= 1) return info;
    return `${info}<div class="pager-btns"><button type="button" class="btn btn-ghost btn-sm" data-action="${action}" data-id="${page - 1}"${page <= 1 ? ' disabled' : ''}>Sebelumnya</button><span class="pager-num">${page} / ${pages}</span><button type="button" class="btn btn-ghost btn-sm" data-action="${action}" data-id="${page + 1}"${page >= pages ? ' disabled' : ''}>Berikutnya</button></div>`;
  }

  /* ---------- Modal & form ---------- */
  let modalState = null;
  function openModal(o) {
    closeModal(true);
    const root = $('#modal-root');
    const foot = o.footer != null ? o.footer
      : `<button type="button" class="btn btn-ghost" data-modal-close>${esc(o.cancelLabel || 'Batal')}</button>${o.hideSubmit ? '' : `<button type="submit" class="btn ${o.danger ? 'btn-danger' : 'btn-primary'}">${esc(o.submitLabel || 'Simpan')}</button>`}`;
    root.innerHTML = `<div class="modal-backdrop"><div class="modal ${o.size || ''}" role="dialog" aria-modal="true" aria-labelledby="modal-title">
      <form id="modal-form" novalidate autocomplete="off">
        <div class="modal-head"><h2 id="modal-title">${esc(o.title)}</h2><button type="button" class="icon-btn" data-modal-close aria-label="Tutup">${icon('x')}</button></div>
        <div class="modal-body">${o.body}</div>
        <div class="modal-foot">${foot}</div>
      </form></div></div>`;
    const backdrop = root.firstElementChild, form = $('#modal-form', root);
    modalState = { onCancel: o.onCancel, lastFocus: document.activeElement };
    backdrop.addEventListener('mousedown', e => { if (e.target === backdrop) closeModal(); });
    $$('[data-modal-close]', root).forEach(b => b.addEventListener('click', () => closeModal()));
    form.addEventListener('submit', e => {
      e.preventDefault();
      if (!o.onSubmit) { closeModal(); return; }
      if (o.onSubmit(form) !== false) { if (modalState) modalState.onCancel = null; closeModal(); }
    });
    document.body.classList.add('modal-open');
    requestAnimationFrame(() => {
      backdrop.classList.add('show');
      const first = form.querySelector('.modal-body input:not([type=hidden]):not([disabled]):not([type=radio]), .modal-body select:not([disabled]), .modal-body textarea');
      (first || form.querySelector('[type=submit]') || form.querySelector('[data-modal-close]')).focus();
    });
    if (o.onOpen) o.onOpen(form);
  }
  function closeModal(silent) {
    const root = $('#modal-root');
    if (!root.firstElementChild) return;
    const st = modalState;
    modalState = null;
    destroyChart('chart-outlet-detail');
    root.innerHTML = '';
    document.body.classList.remove('modal-open');
    if (!silent && st && st.onCancel) st.onCancel();
    if (!silent && st && st.lastFocus && document.contains(st.lastFocus)) { try { st.lastFocus.focus(); } catch (e) { /* abaikan */ } }
  }
  function confirmDialog({ title, message, confirmLabel = 'Hapus', danger = true }) {
    return new Promise(resolve => {
      openModal({ title, size: 'sm', body: `<p class="confirm-text">${message}</p>`, submitLabel: confirmLabel, danger, onSubmit: () => { resolve(true); }, onCancel: () => resolve(false) });
    });
  }

  function field({ label, name, type = 'text', value = '', required = false, options = [], attrs = '', hint = '', full = false }) {
    const id = 'f-' + name;
    let control;
    if (type === 'select') control = `<select class="input" id="${id}" name="${name}" ${attrs}>${options.map(([v, l]) => opt(v, l, value)).join('')}</select>`;
    else if (type === 'textarea') control = `<textarea class="input" id="${id}" name="${name}" rows="2" ${attrs}>${esc(value)}</textarea>`;
    else control = `<input class="input" id="${id}" name="${name}" type="${type}" value="${esc(value)}" ${attrs}>`;
    return `<div class="field${full ? ' full' : ''}"><label for="${id}">${esc(label)}${required ? ' <span class="req">*</span>' : ''}</label>${control}${hint ? `<small class="hint">${esc(hint)}</small>` : ''}<small class="field-error"></small></div>`;
  }
  const fv = (form, n) => (form.elements[n] ? String(form.elements[n].value).trim() : '');
  function showErrors(form, errs) {
    $$('.invalid', form).forEach(e => e.classList.remove('invalid'));
    $$('.field-error', form).forEach(e => { e.textContent = ''; });
    let first = null;
    Object.entries(errs).forEach(([n, m]) => {
      const el = form.elements[n];
      if (!el) return;
      const target = el.length && !el.tagName ? el[0] : el;
      if (target.classList) target.classList.add('invalid');
      const fe = target.closest('.field') && target.closest('.field').querySelector('.field-error');
      if (fe) fe.textContent = m;
      first = first || target;
    });
    if (first) first.focus();
    return Object.keys(errs).length === 0;
  }
  const isInt = v => v !== '' && Number.isInteger(Number(v));
  function outletOptions() { return sortedOutlets().map(o => [o.id, `${shortName(o.name)} (${o.id})`]); }
  function outletField(value) {
    const fixed = isManager();
    return field({ label: 'Outlet', name: 'outletId', type: 'select', value: fixed ? ui.managerOutletId : value, required: true, full: true, options: [['', 'Pilih outlet']].concat(outletOptions()), attrs: fixed ? 'disabled' : '', hint: fixed ? 'Manajer outlet hanya dapat mengelola outlet sendiri.' : '' });
  }
  function validateOutletDate(form, errs, { allowFuture = false } = {}) {
    const outletId = isManager() ? ui.managerOutletId : fv(form, 'outletId');
    if (!outletId || !outletById(outletId)) errs.outletId = 'Pilih outlet.';
    const date = fv(form, 'date');
    if (!isISODate(date)) errs.date = 'Tanggal wajib diisi dengan format yang benar.';
    else if (!allowFuture && date > todayISO()) errs.date = 'Tanggal tidak boleh melebihi hari ini.';
    return { outletId, date };
  }

  /* ---------- CSV ---------- */
  function downloadCSV(filename, columns, rows) {
    if (!rows.length) { toast('Tidak ada data untuk diekspor dengan filter saat ini.', 'info'); return; }
    const cell = v => {
      if (v == null) return '';
      let s = String(v);
      if (typeof v === 'string' && /^[=+\-@\t\r]/.test(s)) s = "'" + s; // cegah formula injection di spreadsheet
      return /[",\n\r]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
    };
    const lines = [columns.map(c => cell(c[0])).join(',')];
    rows.forEach(r => lines.push(columns.map(c => cell(typeof c[1] === 'function' ? c[1](r) : r[c[1]])).join(',')));
    const blob = new Blob(['﻿' + lines.join('\r\n')], { type: 'text/csv;charset=utf-8' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 800);
    toast(`${fmtNum(rows.length)} baris diekspor ke ${filename}`);
  }
  const fileStamp = () => todayISO().replace(/-/g, '');
  const outletNameOf = id => { const o = outletById(id); return o ? o.name : '(outlet dihapus)'; };

  /* ======================= Shell & navigasi ======================= */
  const view = $('#view');

  function renderShell() {
    const role = ROLES[ui.role];
    const alerts = inventoryStats(isManager() ? ui.managerOutletId : null);
    const alertCount = alerts.low + alerts.out;
    $('#nav').innerHTML = `<div class="nav-label">Menu</div>` + role.pages.map(p => `<a href="#${p}" class="${ui.page === p ? 'active' : ''}"${ui.page === p ? ' aria-current="page"' : ''}>${icon(PAGES[p].icon)}<span>${PAGES[p].title}</span>${p === 'inventory' && alertCount ? `<span class="nav-badge" title="Item perlu restock">${alertCount}</span>` : ''}</a>`).join('');
    $('#role-select').innerHTML = Object.entries(ROLES).map(([k, r]) => opt(k, r.label, ui.role)).join('');
    const wrap = $('#manager-outlet-wrap');
    wrap.hidden = !isManager();
    if (isManager()) $('#manager-outlet').innerHTML = db.outlets.length ? sortedOutlets().map(o => opt(o.id, shortName(o.name), ui.managerOutletId)).join('') : '<option value="">Belum ada outlet</option>';
    $('#page-title').textContent = PAGES[ui.page].title;
    $('#page-sub').textContent = isManager() && outletById(ui.managerOutletId) ? `${PAGES[ui.page].sub} · ${outletById(ui.managerOutletId).name}` : PAGES[ui.page].sub;
    document.title = `${PAGES[ui.page].title} · MitraCek`;
    const kb = storedBytes * 2 / 1024;
    $('#storage-info').innerHTML = storageOK
      ? `${icon('database', 13)} Tersimpan di browser ini<br><strong>${kb >= 1024 ? (kb / 1024).toFixed(1).replace('.', ',') + ' MB' : Math.round(kb) + ' KB'}</strong> dari kuota ±5 MB`
      : `<span class="neg-text">${icon('alert', 13)} Penyimpanan browser tidak tersedia. Perubahan hilang saat halaman dimuat ulang.</span>`;
    renderBanner();
  }

  function renderBanner() {
    const b = $('#banner');
    const demoCount = db.transactions.filter(t => t.source !== 'input').length + db.expenses.filter(e => e.source !== 'input').length;
    if (ui.bannerHidden || !demoCount) { b.hidden = true; return; }
    const stale = db.seededAt && daysBetween(db.seededAt, todayISO()) > 7;
    b.hidden = false;
    b.innerHTML = `${icon('info')}<p><strong>Mode prototipe.</strong> Data berlabel <span class="badge badge-demo">Demo</span> adalah simulasi, sedangkan <span class="badge badge-input">Input</span> adalah data yang Anda masukkan. Semua data tersimpan di browser ini.${stale ? ` Data demo dibuat ${fmtDate(db.seededAt)}; tekan "Reset data demo" agar tanggalnya mengikuti hari ini.` : ''}</p><button type="button" class="icon-btn" id="btn-banner-close" aria-label="Tutup info">${icon('x')}</button>`;
    $('#btn-banner-close').onclick = () => { ui.bannerHidden = true; saveUI(); b.hidden = true; };
  }

  const RENDERERS = {};
  const PARTIALS = {};
  function renderPage() {
    if (!ROLES[ui.role].pages.includes(ui.page)) ui.page = 'dashboard';
    if (isManager()) ensureManagerOutlet();
    destroyAllCharts();
    renderShell();
    RENDERERS[ui.page]();
  }
  function navigate(page) {
    if (!PAGES[page]) page = 'dashboard';
    if (!ROLES[ui.role].pages.includes(page)) page = 'dashboard';
    ui.page = page;
    if (location.hash !== '#' + page) history.replaceState(null, '', '#' + page);
    closeSidebar();
    renderPage();
    window.scrollTo(0, 0);
  }
  function openSidebar() { $('#sidebar').classList.add('open'); $('#overlay').hidden = false; $('#btn-menu').setAttribute('aria-expanded', 'true'); }
  function closeSidebar() { $('#sidebar').classList.remove('open'); $('#overlay').hidden = true; $('#btn-menu').setAttribute('aria-expanded', 'false'); }

  function roleIntro() {
    const r = ROLES[ui.role];
    const o = isManager() && outletById(ui.managerOutletId);
    return `<div class="role-intro no-print"><span class="ri-icon">${icon(r.icon)}</span><div><strong>${esc(r.intro)}${o ? `: ${esc(o.name)}` : ''}</strong><span>${esc(r.desc)} Simulasi tampilan saja, bukan sistem login.</span></div></div>`;
  }
  function noOutletsState() {
    const cta = canManageOutlets() ? `<button type="button" class="btn btn-primary" data-action="add-outlet">${icon('plus')}Tambah outlet pertama</button>`
      : `<p class="muted">Pilih peran Pemilik Bisnis atau Kantor Pusat untuk menambah outlet.</p>`;
    return `<div class="card">${emptyState('Belum ada outlet', 'Tambahkan outlet terlebih dahulu, atau kembalikan data demo dari tombol "Reset data demo" di menu samping.', cta)}</div>`;
  }

  /* ======================= Halaman: Dasbor ======================= */
  RENDERERS.dashboard = function () {
    if (!db.outlets.length) { view.innerHTML = noOutletsState(); return; }
    const f = ui.f.dash, oid = scopeOutletId(f.outlet), range = resolveRange(f), prev = prevRange(range);
    const cur = aggregate(range, oid), pre = aggregate(prev, oid), inv = inventoryStats(oid);
    const outs = visibleOutlets().filter(o => !oid || o.id === oid);
    const active = outs.filter(o => o.status === 'Aktif').length;
    const addBtn = `<button type="button" class="btn btn-primary" data-action="add-tx">${icon('plus')}Input transaksi</button>`;
    const head = roleIntro() + toolbar(periodControls('dash', f) + outletFilter('dash', f) + rangeChip(range), addBtn);

    const kRev = kpi({ label: 'Total Omzet', value: fmtKpi(cur.rev), title: fmtRp(cur.rev), icon: 'coins', tone: 'purple', foot: deltaHtml(delta(cur.rev, pre.rev)) });
    const kTx = kpi({ label: 'Total Transaksi', value: fmtNum(cur.count), icon: 'bag', tone: 'blue', foot: deltaHtml(delta(cur.count, pre.count)) });
    const kOpex = kpi({ label: 'Biaya Operasional', value: fmtKpi(cur.opex), title: fmtRp(cur.opex), icon: 'wallet', tone: 'amber', foot: deltaHtml(delta(cur.opex, pre.opex), true) });
    const kProfit = kpi({ label: 'Laba Bersih (Estimasi)', value: fmtKpi(cur.profit), title: fmtRp(cur.profit), icon: cur.profit >= 0 ? 'up' : 'down', tone: cur.profit >= 0 ? 'green' : 'red', foot: `${deltaHtml(delta(cur.profit, pre.profit))}<span class="muted">· margin ${fmtPct(cur.margin)}</span>` });
    const kActive = kpi({ label: 'Outlet Aktif', value: `${active}<small> / ${outs.length}</small>`, icon: 'store', tone: 'navy', foot: `<span class="muted">${outs.length - active} tutup sementara / nonaktif</span>` });
    const kStock = kpi({ label: 'Peringatan Stok', value: fmtNum(inv.low + inv.out), icon: 'alert', tone: inv.low + inv.out ? 'red' : 'green', foot: `<span class="muted">${inv.out} habis · ${inv.low} menipis · lihat detail</span>`, action: 'goto-stock-alerts' });

    let html = head;
    if (ui.role === 'owner') {
      html += `<div class="grid kpi-grid">${kRev}${kTx}${kOpex}${kProfit}${kActive}${kStock}</div>
      <div class="grid grid-2-1">
        <div class="card chart-card"><div class="card-head"><h3>Tren Omzet</h3><span class="sub" id="trend-sub"></span></div><div class="chart-box" id="chart-trend"></div></div>
        <div class="stack">${growthCard(cur, pre, prev)}${oid ? topProductCard(cur) : topOutletCard(cur)}</div>
      </div>
      <div class="grid grid-1-1">
        <div class="card"><div class="card-head"><h3>${oid ? 'Penjualan per Produk' : 'Perbandingan Kinerja Outlet'}</h3><span class="sub">${oid ? 'Omzet per produk' : '10 outlet dengan omzet tertinggi'}</span></div><div class="chart-box tall" id="chart-compare"></div></div>
        ${recentTxCard(range, oid)}
      </div>`;
    } else if (ui.role === 'hq') {
      const attention = attentionRows(cur, outs);
      html += `<div class="grid kpi-grid">${kRev}${kTx}${kActive}
        ${kpi({ label: 'Outlet Perlu Perhatian', value: fmtNum(attention.length), icon: 'alert', tone: attention.length ? 'red' : 'green', foot: '<span class="muted">margin &lt; 5% atau tanpa penjualan</span>' })}
        ${kpi({ label: 'Stok Menipis', value: fmtNum(inv.low), icon: 'package', tone: inv.low ? 'amber' : 'green', foot: '<span class="muted">di bawah batas minimum</span>', action: 'goto-stock-alerts' })}
        ${kpi({ label: 'Stok Habis', value: fmtNum(inv.out), icon: 'x', tone: inv.out ? 'red' : 'green', foot: '<span class="muted">perlu restock segera</span>', action: 'goto-stock-alerts' })}
      </div>
      <div class="grid grid-1-1">
        <div class="card"><div class="card-head"><h3>${oid ? 'Penjualan per Produk' : 'Peringkat Outlet'}</h3><span class="sub">${oid ? 'Omzet per produk' : 'Omzet dan laba bersih semua outlet'}</span></div><div class="chart-box tall" id="chart-compare"></div></div>
        ${attentionCard(attention)}
      </div>
      <div class="grid grid-1-1">
        <div class="card chart-card"><div class="card-head"><h3>Tren Omzet</h3><span class="sub" id="trend-sub"></span></div><div class="chart-box" id="chart-trend"></div></div>
        ${stockAlertCard(inv)}
      </div>`;
    } else {
      html += `<div class="grid kpi-grid">${kRev}${kTx}
        ${kpi({ label: 'HPP', value: fmtKpi(cur.cogs), title: fmtRp(cur.cogs), icon: 'package', tone: 'amber', foot: `<span class="muted">${fmtPct(cur.rev ? cur.cogs / cur.rev : NaN)} dari omzet</span>` })}
        ${kOpex}${kProfit}${kStock}
      </div>
      <div class="grid grid-1-1">
        <div class="card chart-card"><div class="card-head"><h3>Tren Omzet Outlet</h3><span class="sub" id="trend-sub"></span></div><div class="chart-box" id="chart-trend"></div></div>
        <div class="card chart-card"><div class="card-head"><h3>Penjualan per Produk</h3><span class="sub">Omzet per produk pada periode ini</span></div><div class="chart-box" id="chart-compare"></div></div>
      </div>
      <div class="grid grid-1-1">${recentTxCard(range, oid)}${stockAlertCard(inv)}</div>`;
    }
    view.innerHTML = html;
    const mode = trendChart('chart-trend', range, oid);
    const sub = $('#trend-sub'); if (sub) sub.textContent = `Data ${modeText(mode)}`;
    if (oid || isManager()) productChart('chart-compare', cur);
    else outletCompareChart('chart-compare', cur, ui.role === 'owner' ? 10 : 0);
  };

  function growthCard(cur, pre, prev) {
    const avg = a => (a.count ? a.rev / a.count : 0);
    const rows = [
      ['Omzet', delta(cur.rev, pre.rev), fmtCompact(cur.rev)],
      ['Transaksi', delta(cur.count, pre.count), fmtNum(cur.count)],
      ['Laba bersih', delta(cur.profit, pre.profit), fmtCompact(cur.profit)],
      ['Omzet per transaksi', delta(avg(cur), avg(pre)), fmtCompact(avg(cur))],
    ];
    const d = delta(cur.rev, pre.rev);
    let verdict;
    if (d == null) verdict = '<div class="verdict flat">' + icon('info') + 'Belum ada data periode sebelumnya untuk dibandingkan.</div>';
    else if (d > 0.02) verdict = `<div class="verdict good">${icon('up')}Bisnis tumbuh ${fmtPct(d)} dibanding periode sebelumnya.</div>`;
    else if (d < -0.02) verdict = `<div class="verdict bad">${icon('down')}Omzet turun ${fmtPct(-d)}. Cek outlet dengan kinerja menurun.</div>`;
    else verdict = `<div class="verdict flat">${icon('info')}Omzet relatif stabil dibanding periode sebelumnya.</div>`;
    return `<div class="card"><div class="card-head"><h3>Indikator Pertumbuhan</h3><span class="sub">vs ${rangeText(prev)}</span></div>
      <ul class="list">${rows.map(([l, dd, v]) => `<li><div class="li-main"><strong>${l}</strong><span>${v}</span></div><div class="li-side">${deltaHtml(dd).replace('<span class="muted">vs periode lalu</span>', '')}</div></li>`).join('')}</ul>${verdict}</div>`;
  }
  function topOutletCard(cur) {
    let best = null;
    cur.byOutlet.forEach((a, id) => { if (!best || a.rev > best.a.rev) best = { id, a }; });
    if (!best || !best.a.rev) return `<div class="card"><div class="card-head"><h3>Outlet Terbaik</h3></div>${emptyState('Belum ada penjualan', 'Belum ada transaksi pada periode ini.')}</div>`;
    const o = outletById(best.id), a = best.a, profit = a.rev - a.cogs - a.opex;
    return `<div class="card"><div class="card-head"><h3>Outlet Terbaik</h3><span class="sub">berdasarkan omzet</span></div>
      <div class="top-outlet"><div class="to-name"><span class="to-medal">${icon('trophy', 20)}</span><div><strong>${esc(o ? o.name : best.id)}</strong><span>${esc(o ? o.location : '')} · ${esc(o ? o.manager : '')}</span></div></div>
      <div class="mini-stats"><div><span>Omzet</span><strong>${fmtCompact(a.rev)}</strong></div><div><span>Laba</span><strong class="${profit < 0 ? 'neg-text' : ''}">${fmtCompact(profit)}</strong></div><div><span>Kontribusi</span><strong>${fmtPct(cur.rev ? a.rev / cur.rev : NaN)}</strong></div></div>
      ${o ? `<button type="button" class="btn btn-ghost btn-sm" data-action="view-outlet" data-id="${esc(o.id)}">${icon('eye')}Lihat detail outlet</button>` : ''}</div></div>`;
  }
  function topProductCard(cur) {
    const rows = Array.from(cur.byProduct.values()).sort((a, b) => b.rev - a.rev).slice(0, 5);
    return `<div class="card"><div class="card-head"><h3>Produk Terlaris</h3><span class="sub">berdasarkan omzet</span></div>
      ${rows.length ? `<ul class="list">${rows.map((r, i) => `<li><div class="li-main"><strong>${i + 1}. ${esc(r.product)}</strong><span>${fmtNum(r.qty)} terjual</span></div><div class="li-side"><strong>${fmtCompact(r.rev)}</strong></div></li>`).join('')}</ul>` : emptyState('Belum ada penjualan', 'Belum ada transaksi pada periode ini.')}</div>`;
  }
  function recentTxCard(range, oid) {
    const rows = db.transactions.filter(t => t.date >= range.from && t.date <= range.to && (!oid || t.outletId === oid))
      .sort((a, b) => (b.date === a.date ? b.id.localeCompare(a.id) : b.date.localeCompare(a.date))).slice(0, 8);
    return `<div class="card card-flush"><div class="card-head"><h3>Transaksi Terbaru</h3><a href="#transactions" class="link">Lihat semua</a></div>
      <div class="table-wrap" style="margin-top:12px"><table class="table table-compact"><thead><tr><th>Tanggal</th>${oid ? '' : '<th>Outlet</th>'}<th>Produk</th><th class="num">Qty</th><th class="num">Omzet</th><th>Sumber</th></tr></thead>
      <tbody>${rows.length ? rows.map(t => `<tr><td class="nowrap">${fmtDateShort(t.date)}</td>${oid ? '' : `<td class="nowrap">${esc(shortName(outletNameOf(t.outletId)))}</td>`}<td>${esc(t.product)}</td><td class="num">${fmtNum(t.qty)}</td><td class="num">${fmtRp(t.revenue)}</td><td>${sourceBadge(t.source)}</td></tr>`).join('')
        : emptyRow(6, 'Belum ada transaksi', 'Belum ada transaksi pada periode ini.')}</tbody></table></div></div>`;
  }
  function attentionRows(cur, outs) {
    return outs.map(o => { const a = cur.byOutlet.get(o.id) || zeroAgg(); return { o, a, perf: perfOf(a), profit: a.rev - a.cogs - a.opex }; })
      .filter(r => r.perf.key === 'risk' || r.perf.key === 'none')
      .sort((x, y) => x.profit - y.profit);
  }
  function attentionCard(rows) {
    return `<div class="card card-flush"><div class="card-head"><h3>Outlet Perlu Perhatian</h3><a href="#outlets" class="link">Kelola outlet</a></div>
      <div class="table-wrap" style="margin-top:12px"><table class="table table-compact"><thead><tr><th>Outlet</th><th class="num">Omzet</th><th class="num">Laba</th><th>Kondisi</th><th></th></tr></thead>
      <tbody>${rows.length ? rows.map(r => `<tr><td><div class="cell-title"><strong>${esc(shortName(r.o.name))}</strong><span>${esc(r.o.manager)}</span></div></td><td class="num">${fmtCompact(r.a.rev)}</td><td class="num ${r.profit < 0 ? 'neg-text' : ''}">${fmtCompact(r.profit)}</td><td>${r.o.status !== 'Aktif' ? statusBadge(r.o.status) : badge(r.perf.label, r.perf.cls)}</td><td><button type="button" class="icon-btn" data-action="view-outlet" data-id="${esc(r.o.id)}" aria-label="Detail ${esc(r.o.name)}">${icon('eye')}</button></td></tr>`).join('')
        : emptyRow(5, 'Semua outlet sehat', 'Tidak ada outlet dengan margin di bawah 5% pada periode ini.')}</tbody></table></div></div>`;
  }
  function stockAlertCard(inv) {
    const rows = inv.alerts.slice(0, 7);
    return `<div class="card card-flush"><div class="card-head"><h3>Peringatan Stok</h3><button type="button" class="link" data-action="goto-stock-alerts">Lihat semua (${inv.alerts.length})</button></div>
      <div class="table-wrap" style="margin-top:12px"><table class="table table-compact"><thead><tr><th>Produk</th>${isManager() ? '' : '<th>Outlet</th>'}<th class="num">Stok / Min</th><th>Status</th><th></th></tr></thead>
      <tbody>${rows.length ? rows.map(i => { const s = stockStatus(i); return `<tr><td>${esc(i.product)}</td>${isManager() ? '' : `<td class="nowrap">${esc(shortName(outletNameOf(i.outletId)))}</td>`}<td class="num">${fmtNum(i.stock)} / ${fmtNum(i.minStock)} ${esc(i.unit)}</td><td>${badge(s.label, s.cls)}</td><td><button type="button" class="btn btn-ghost btn-sm" data-action="stock-inv" data-id="${esc(i.id)}">${icon('swap')}Update</button></td></tr>`; }).join('')
        : emptyRow(5, 'Stok aman', 'Tidak ada item di bawah batas minimum.')}</tbody></table></div></div>`;
  }

  /* ======================= Halaman: Outlet ======================= */
  RENDERERS.outlets = function () {
    const f = ui.f.outlets;
    const range = resolveRange(f);
    const actions = `<button type="button" class="btn btn-ghost" data-action="export-outlets">${icon('download')}Ekspor CSV</button>` +
      (canManageOutlets() ? `<button type="button" class="btn btn-primary" data-action="add-outlet">${icon('plus')}Tambah Outlet</button>` : '');
    view.innerHTML = toolbar(
      searchBox('outlets', f.q, 'Nama, lokasi, manajer, ID', 'outlets-table') +
      periodControls('outlets', f) +
      selectFilter('Kinerja', 'outlets', 'perf', f.perf, PERF_OPTIONS, 'outlets-table') +
      selectFilter('Status', 'outlets', 'status', f.status, [['all', 'Semua status']].concat(STATUSES.map(s => [s, s])), 'outlets-table') +
      selectFilter('Urutkan', 'outlets', 'sort', f.sort, [['rev', 'Omzet tertinggi'], ['profit', 'Laba tertinggi'], ['margin', 'Margin terendah'], ['name', 'Nama A-Z']], 'outlets-table') +
      rangeChip(range), actions) +
      `<div class="summary-strip" id="outlet-summary"></div>
      <div class="card card-flush"><div class="table-wrap"><table class="table">
        <thead><tr><th>Outlet</th><th>Lokasi</th><th>Manajer</th><th class="num">Omzet</th><th class="num">Transaksi</th><th class="num">Biaya Ops.</th><th class="num">Laba Estimasi</th><th class="num">Margin</th><th>Kinerja</th><th>Status</th><th class="num">Aksi</th></tr></thead>
        <tbody id="outlets-tbody"></tbody></table></div><div class="table-meta" id="outlets-meta"></div></div>
      <p class="chart-note">Omzet, transaksi, biaya operasional, dan laba dihitung otomatis dari data transaksi dan biaya pada periode terpilih. Laba Bersih = Omzet - HPP - Biaya Operasional.</p>`;
    PARTIALS['outlets-table']();
  };
  function outletRows() {
    const agg = aggregate(resolveRange(ui.f.outlets), null);
    return db.outlets.map(o => {
      const a = agg.byOutlet.get(o.id) || zeroAgg();
      const profit = a.rev - a.cogs - a.opex;
      return { o, ...a, profit, margin: a.rev ? profit / a.rev : NaN, perf: perfOf(a) };
    });
  }
  function filteredOutletRows() {
    const f = ui.f.outlets, q = f.q.trim().toLowerCase();
    const base = outletRows().filter(r => (!q || [r.o.name, r.o.location, r.o.manager, r.o.id].some(v => String(v).toLowerCase().includes(q))) && (f.status === 'all' || r.o.status === f.status));
    const counts = { all: base.length, top: 0, stable: 0, risk: 0, none: 0 };
    base.forEach(r => counts[r.perf.key]++);
    const rows = base.filter(r => f.perf === 'all' || r.perf.key === f.perf);
    const sorters = {
      rev: (a, b) => b.rev - a.rev, profit: (a, b) => b.profit - a.profit,
      margin: (a, b) => (isFinite(a.margin) ? a.margin : -Infinity) - (isFinite(b.margin) ? b.margin : -Infinity),
      name: (a, b) => a.o.name.localeCompare(b.o.name, 'id'),
    };
    rows.sort(sorters[f.sort] || sorters.rev);
    return { rows, counts };
  }
  PARTIALS['outlets-table'] = function () {
    const { rows, counts } = filteredOutletRows();
    const f = ui.f.outlets;
    $('#outlet-summary').innerHTML = PERF_OPTIONS.map(([k, l]) => `<button type="button" class="chip${f.perf === k ? ' active' : ''}" data-action="perf-chip" data-id="${k}">${esc(l.replace(/ \(.*\)/, ''))} <strong>${counts[k]}</strong></button>`).join('');
    const tb = $('#outlets-tbody');
    if (!db.outlets.length) { tb.innerHTML = `<tr><td colspan="11">${noOutletsState()}</td></tr>`; $('#outlets-meta').innerHTML = ''; return; }
    tb.innerHTML = rows.length ? rows.map(r => `<tr>
        <td><div class="cell-title"><strong>${esc(r.o.name)}</strong><span>${esc(r.o.id)} ${sourceBadge(r.o.source)}</span></div></td>
        <td class="nowrap">${esc(r.o.location)}</td><td class="nowrap">${esc(r.o.manager)}</td>
        <td class="num">${fmtRp(r.rev)}</td><td class="num">${fmtNum(r.count)}</td><td class="num">${fmtRp(r.opex)}</td>
        <td class="num ${r.profit < 0 ? 'neg-text' : ''}">${fmtRp(r.profit)}</td><td class="num">${fmtPct(r.margin)}</td>
        <td>${badge(r.perf.label, r.perf.cls)}</td><td>${statusBadge(r.o.status)}</td>
        <td><div class="actions">
          <button type="button" class="icon-btn" data-action="view-outlet" data-id="${esc(r.o.id)}" title="Detail" aria-label="Detail ${esc(r.o.name)}">${icon('eye')}</button>
          ${canManageOutlets() ? `<button type="button" class="icon-btn" data-action="edit-outlet" data-id="${esc(r.o.id)}" title="Edit" aria-label="Edit ${esc(r.o.name)}">${icon('edit')}</button>` : ''}
          ${canDeleteOutlets() ? `<button type="button" class="icon-btn danger" data-action="delete-outlet" data-id="${esc(r.o.id)}" title="Hapus" aria-label="Hapus ${esc(r.o.name)}">${icon('trash')}</button>` : ''}
        </div></td></tr>`).join('')
      : emptyRow(11, 'Outlet tidak ditemukan', 'Ubah kata kunci atau filter kinerja dan status.', `<button type="button" class="btn btn-ghost btn-sm" data-action="reset-outlet-filters">Reset filter</button>`);
    const tot = rows.reduce((s, r) => ({ rev: s.rev + r.rev, profit: s.profit + r.profit }), { rev: 0, profit: 0 });
    $('#outlets-meta').innerHTML = `<span class="muted">${rows.length} dari ${db.outlets.length} outlet${canDeleteOutlets() ? '' : ' · hapus outlet hanya untuk Pemilik Bisnis'}</span><span>Total omzet <strong>${fmtRp(tot.rev)}</strong> · laba <strong class="${tot.profit < 0 ? 'neg-text' : ''}">${fmtRp(tot.profit)}</strong></span>`;
  };

  function outletForm(o) {
    return `<div class="form-grid">
      ${field({ label: 'Nama outlet', name: 'name', value: o.name || '', required: true, full: true, attrs: 'maxlength="60" placeholder="Contoh: Kopi Rumpun Ketintang"' })}
      ${field({ label: 'Lokasi', name: 'location', value: o.location || '', required: true, full: true, attrs: 'maxlength="80" placeholder="Area, Kota"' })}
      ${field({ label: 'Nama manajer', name: 'manager', value: o.manager || '', required: true, attrs: 'maxlength="50"' })}
      ${field({ label: 'No. telepon', name: 'phone', value: o.phone || '', attrs: 'inputmode="tel" maxlength="16" placeholder="08xxxxxxxxxx"', hint: 'Opsional' })}
      ${field({ label: 'Status', name: 'status', type: 'select', value: o.status || 'Aktif', options: STATUSES.map(s => [s, s]) })}
      ${field({ label: 'Tanggal mulai beroperasi', name: 'openedAt', type: 'date', value: o.openedAt || todayISO(), attrs: `max="${todayISO()}"` })}
    </div><p class="form-note">${icon('info')}Omzet, jumlah transaksi, biaya operasional, dan estimasi laba tidak diisi manual. Semuanya dihitung otomatis dari data transaksi dan biaya outlet ini.</p>`;
  }
  function openOutletForm(id) {
    const o = id ? outletById(id) : null;
    if (id && !o) return toast('Outlet tidak ditemukan.', 'error');
    openModal({
      title: o ? `Edit Outlet ${o.id}` : 'Tambah Outlet', body: outletForm(o || {}), submitLabel: o ? 'Simpan perubahan' : 'Tambah outlet',
      onSubmit(form) {
        const v = { name: fv(form, 'name').replace(/\s+/g, ' '), location: fv(form, 'location'), manager: fv(form, 'manager'), phone: fv(form, 'phone'), status: fv(form, 'status'), openedAt: fv(form, 'openedAt') };
        const errs = {};
        if (v.name.length < 3) errs.name = 'Nama outlet minimal 3 karakter.';
        else if (db.outlets.some(x => x.name.toLowerCase() === v.name.toLowerCase() && x.id !== (o && o.id))) errs.name = 'Nama outlet sudah dipakai.';
        if (v.location.length < 3) errs.location = 'Lokasi wajib diisi (minimal 3 karakter).';
        if (v.manager.length < 3) errs.manager = 'Nama manajer wajib diisi (minimal 3 karakter).';
        if (v.phone && !/^(\+62|0)\d{8,13}$/.test(v.phone.replace(/[\s-]/g, ''))) errs.phone = 'Format nomor tidak valid. Contoh: 081234567890.';
        if (!STATUSES.includes(v.status)) errs.status = 'Pilih status.';
        if (v.openedAt && (!isISODate(v.openedAt) || v.openedAt > todayISO())) errs.openedAt = 'Tanggal tidak valid atau melebihi hari ini.';
        if (!showErrors(form, errs)) return false;
        const now = new Date().toISOString();
        if (o) { Object.assign(o, v, { updatedAt: now }); }
        else { db.outlets.push({ id: nextId(db, 'outlet'), ...v, source: 'input', createdAt: now, updatedAt: now }); }
        if (!persist()) return false;
        renderPage();
        toast(o ? `Outlet "${v.name}" diperbarui.` : `Outlet "${v.name}" ditambahkan.`);
      },
    });
  }
  async function deleteOutlet(id) {
    const o = outletById(id); if (!o) return;
    const nTx = db.transactions.filter(t => t.outletId === id).length, nExp = db.expenses.filter(e => e.outletId === id).length, nInv = db.inventory.filter(i => i.outletId === id).length;
    const ok = await confirmDialog({ title: 'Hapus outlet?', message: `Outlet <strong>${esc(o.name)}</strong> akan dihapus beserta <strong>${fmtNum(nTx)} transaksi</strong>, <strong>${fmtNum(nExp)} catatan biaya</strong>, dan <strong>${fmtNum(nInv)} item stok</strong> terkait. Tindakan ini tidak dapat dibatalkan.`, confirmLabel: 'Hapus outlet' });
    if (!ok) return;
    db.outlets = db.outlets.filter(x => x.id !== id);
    db.transactions = db.transactions.filter(t => t.outletId !== id);
    db.expenses = db.expenses.filter(e => e.outletId !== id);
    db.inventory = db.inventory.filter(i => i.outletId !== id);
    Object.values(ui.f).forEach(f => { if (f.outlet === id) f.outlet = 'all'; });
    if (ui.managerOutletId === id) { ui.managerOutletId = null; ensureManagerOutlet(); saveUI(); }
    persist();
    renderPage();
    toast(`Outlet "${o.name}" dan data terkaitnya dihapus.`);
  }
  function viewOutlet(id) {
    const o = outletById(id); if (!o) return;
    const range = resolveRange(ui.page === 'outlets' ? ui.f.outlets : ui.f.dash);
    const a = aggregate(range, id), perf = perfOf(a);
    const items = db.inventory.filter(i => i.outletId === id);
    const prods = Array.from(a.byProduct.values()).sort((x, y) => y.rev - x.rev).slice(0, 5);
    const body = `
      <div class="detail-info"><span>${icon('pin')}${esc(o.location)}</span><span>${icon('user')}${esc(o.manager)}</span>${o.phone ? `<span>${icon('phone')}${esc(o.phone)}</span>` : ''}<span>${icon('calendar')}Beroperasi sejak ${fmtDate(o.openedAt)}</span><span>${statusBadge(o.status)} ${badge(perf.label, perf.cls)} ${sourceBadge(o.source)}</span></div>
      <p class="muted" style="font-size:12px;margin-bottom:8px">Periode: ${rangeText(range)}</p>
      <div class="detail-grid">
        <div><span>Omzet</span><strong>${fmtRp(a.rev)}</strong></div><div><span>Transaksi</span><strong>${fmtNum(a.count)}</strong></div>
        <div><span>HPP</span><strong>${fmtRp(a.cogs)}</strong></div><div><span>Biaya operasional</span><strong>${fmtRp(a.opex)}</strong></div>
        <div><span>Laba bersih (estimasi)</span><strong class="${a.profit < 0 ? 'neg-text' : 'pos-text'}">${fmtRp(a.profit)}</strong></div><div><span>Margin laba</span><strong>${fmtPct(a.margin)}</strong></div>
        <div><span>Rata-rata per transaksi</span><strong>${fmtRp(a.count ? a.rev / a.count : 0)}</strong></div><div><span>Item stok perlu restock</span><strong>${items.filter(i => stockStatus(i).key !== 'ok').length} / ${items.length}</strong></div>
      </div>
      <div class="section-title">Tren omzet</div><div class="chart-box short" id="chart-outlet-detail"></div>
      <div class="grid grid-1-1" style="margin:12px 0 0">
        <div><div class="section-title">Produk terlaris</div>${prods.length ? `<ul class="list">${prods.map(p => `<li><div class="li-main"><strong>${esc(p.product)}</strong><span>${fmtNum(p.qty)} terjual</span></div><div class="li-side">${fmtCompact(p.rev)}</div></li>`).join('')}</ul>` : '<p class="muted">Belum ada penjualan.</p>'}</div>
        <div><div class="section-title">Stok</div>${items.length ? `<ul class="list">${items.map(i => { const s = stockStatus(i); return `<li><div class="li-main"><strong>${esc(i.product)}</strong><span>${fmtNum(i.stock)} ${esc(i.unit)} (min ${fmtNum(i.minStock)})</span></div><div class="li-side">${badge(s.label, s.cls)}</div></li>`; }).join('')}</ul>` : '<p class="muted">Belum ada data stok.</p>'}</div>
      </div>`;
    const foot = `<button type="button" class="btn btn-ghost" data-modal-close>Tutup</button>${canManageOutlets() ? `<button type="button" class="btn btn-primary" id="detail-edit">${icon('edit')}Edit outlet</button>` : ''}`;
    openModal({
      title: o.name, size: 'lg', body, footer: foot,
      onOpen() {
        trendChart('chart-outlet-detail', range, id);
        const b = $('#detail-edit'); if (b) b.onclick = () => openOutletForm(id);
      },
    });
  }

  /* ======================= Halaman: Transaksi ======================= */
  RENDERERS.transactions = function () {
    if (!db.outlets.length) { view.innerHTML = noOutletsState(); return; }
    const f = ui.f.tx, t = todayISO();
    view.innerHTML = toolbar(
      searchBox('tx', f.q, 'ID transaksi atau produk', 'tx-table') +
      outletFilter('tx', f, 'tx-table') +
      `<label class="filter"><span>Dari tanggal</span><input type="date" class="input" data-filter="tx.from" data-scope="tx-table" value="${esc(f.from)}" max="${t}"></label>
       <label class="filter"><span>Sampai tanggal</span><input type="date" class="input" data-filter="tx.to" data-scope="tx-table" value="${esc(f.to)}" max="${t}"></label>` +
      selectFilter('Sumber data', 'tx', 'source', f.source, sourceOptions, 'tx-table') +
      `<button type="button" class="btn btn-ghost" data-action="reset-tx-filters">${icon('refresh')}Reset filter</button>`,
      `<button type="button" class="btn btn-ghost" data-action="export-tx">${icon('download')}Ekspor CSV</button><button type="button" class="btn btn-primary" data-action="add-tx">${icon('plus')}Tambah Transaksi</button>`) +
      `<div class="summary-strip" id="tx-summary"></div>
      <div class="card card-flush"><div class="table-wrap"><table class="table">
        <thead><tr><th>ID Transaksi</th><th>Tanggal</th>${isManager() ? '' : '<th>Outlet</th>'}<th>Produk</th><th class="num">Qty</th><th class="num">Omzet</th><th class="num">HPP</th><th class="num">Laba Kotor</th><th>Sumber</th><th class="num">Aksi</th></tr></thead>
        <tbody id="tx-tbody"></tbody></table></div><div class="table-meta" id="tx-meta"></div></div>
      <p class="chart-note">Data demo berupa rekap penjualan harian per produk. Transaksi yang Anda tambahkan ditandai "Input" dan langsung memperbarui dasbor, keuangan, dan laporan.</p>`;
    PARTIALS['tx-table']();
  };
  function filteredTx() {
    const f = ui.f.tx, q = f.q.trim().toLowerCase();
    const oid = scopeOutletId(f.outlet);
    let from = isISODate(f.from) ? f.from : '0000-00-00', to = isISODate(f.to) ? f.to : '9999-12-31';
    if (from > to) [from, to] = [to, from];
    return db.transactions.filter(t => (!oid || t.outletId === oid) && t.date >= from && t.date <= to
        && (f.source === 'all' || (f.source === 'input' ? t.source === 'input' : t.source !== 'input'))
        && (!q || t.id.toLowerCase().includes(q) || t.product.toLowerCase().includes(q)))
      .sort((a, b) => (b.date === a.date ? b.id.localeCompare(a.id) : b.date.localeCompare(a.date)));
  }
  PARTIALS['tx-table'] = function () {
    const f = ui.f.tx, rows = filteredTx();
    const pages = Math.max(1, Math.ceil(rows.length / TX_PAGE_SIZE));
    f.page = Math.min(Math.max(1, +f.page || 1), pages);
    const tot = rows.reduce((s, t) => { s.rev += t.revenue; s.cogs += t.cogs; s.qty += t.qty; return s; }, { rev: 0, cogs: 0, qty: 0 });
    $('#tx-summary').innerHTML = `<span class="chip">Transaksi <strong>${fmtNum(rows.length)}</strong></span><span class="chip">Item terjual <strong>${fmtNum(tot.qty)}</strong></span><span class="chip">Omzet <strong>${fmtRp(tot.rev)}</strong></span><span class="chip">HPP <strong>${fmtRp(tot.cogs)}</strong></span><span class="chip">Laba kotor <strong>${fmtRp(tot.rev - tot.cogs)}</strong></span>`;
    const cols = isManager() ? 9 : 10;
    const slice = rows.slice((f.page - 1) * TX_PAGE_SIZE, f.page * TX_PAGE_SIZE);
    $('#tx-tbody').innerHTML = slice.length ? slice.map(t => `<tr>
        <td class="nowrap"><strong>${esc(t.id)}</strong></td><td class="nowrap">${fmtDate(t.date)}</td>
        ${isManager() ? '' : `<td class="nowrap">${esc(shortName(outletNameOf(t.outletId)))}</td>`}
        <td>${esc(t.product)}</td><td class="num">${fmtNum(t.qty)}</td><td class="num">${fmtRp(t.revenue)}</td><td class="num">${fmtRp(t.cogs)}</td>
        <td class="num ${t.revenue - t.cogs < 0 ? 'neg-text' : ''}">${fmtRp(t.revenue - t.cogs)}</td><td>${sourceBadge(t.source)}</td>
        <td><div class="actions"><button type="button" class="icon-btn" data-action="edit-tx" data-id="${esc(t.id)}" title="Edit" aria-label="Edit ${esc(t.id)}">${icon('edit')}</button><button type="button" class="icon-btn danger" data-action="delete-tx" data-id="${esc(t.id)}" title="Hapus" aria-label="Hapus ${esc(t.id)}">${icon('trash')}</button></div></td></tr>`).join('')
      : emptyRow(cols, 'Tidak ada transaksi', 'Tidak ada transaksi yang cocok dengan filter. Ubah rentang tanggal atau tambahkan transaksi baru.', `<button type="button" class="btn btn-primary btn-sm" data-action="add-tx">${icon('plus')}Tambah transaksi</button>`);
    $('#tx-meta').innerHTML = pager(rows.length, f.page, TX_PAGE_SIZE, 'tx-page');
  };

  function txForm(t) {
    const inMenu = t.product && MENU.some(m => m.name === t.product);
    const productSel = t.product ? (inMenu ? t.product : '__other') : MENU[0].name;
    const menuItem = MENU.find(m => m.name === productSel);
    const qty = t.qty || 1;
    const price = t.revenue != null ? Math.round(t.revenue / qty) : menuItem.price;
    const hpp = t.cogs != null ? Math.round(t.cogs / qty) : menuItem.hpp;
    return `<div class="form-grid">
      ${outletField(t.outletId || (ui.f.tx.outlet !== 'all' ? ui.f.tx.outlet : ''))}
      ${field({ label: 'Tanggal', name: 'date', type: 'date', value: t.date || todayISO(), required: true, attrs: `max="${todayISO()}"` })}
      ${field({ label: 'Produk', name: 'productSel', type: 'select', value: productSel, required: true, options: MENU.map(m => [m.name, m.name]).concat([['__other', 'Produk lain (tulis manual)']]) })}
      <div class="field full" id="custom-product-wrap"${productSel === '__other' ? '' : ' hidden'}><label for="f-productCustom">Nama produk <span class="req">*</span></label><input class="input" id="f-productCustom" name="productCustom" maxlength="60" value="${esc(inMenu ? '' : t.product || '')}"><small class="field-error"></small></div>
      ${field({ label: 'Jumlah (qty)', name: 'qty', type: 'number', value: qty, required: true, attrs: 'min="1" step="1" inputmode="numeric"' })}
      ${field({ label: 'Harga jual per unit (Rp)', name: 'price', type: 'number', value: price, required: true, attrs: 'min="1" step="100" inputmode="numeric"' })}
      ${field({ label: 'HPP per unit (Rp)', name: 'hpp', type: 'number', value: hpp, required: true, attrs: 'min="0" step="100" inputmode="numeric"', hint: 'Estimasi harga pokok penjualan' })}
      <div class="calc-preview" id="tx-preview"></div>
    </div>`;
  }
  function openTxForm(id) {
    if (!db.outlets.length) return toast('Tambahkan outlet terlebih dahulu.', 'info');
    const t = id ? db.transactions.find(x => x.id === id) : null;
    if (id && !t) return toast('Transaksi tidak ditemukan.', 'error');
    if (t && isManager() && t.outletId !== ui.managerOutletId) return toast('Transaksi ini bukan milik outlet Anda.', 'error');
    openModal({
      title: t ? `Edit Transaksi ${t.id}` : 'Tambah Transaksi', body: txForm(t || {}), submitLabel: t ? 'Simpan perubahan' : 'Simpan transaksi',
      onOpen(form) {
        const upd = () => {
          const q = Number(fv(form, 'qty')) || 0, p = Number(fv(form, 'price')) || 0, h = Number(fv(form, 'hpp')) || 0;
          $('#tx-preview').innerHTML = `<div><span>Omzet</span><strong>${fmtRp(q * p)}</strong></div><div><span>HPP</span><strong>${fmtRp(q * h)}</strong></div><div><span>Laba kotor</span><strong class="${q * (p - h) < 0 ? 'neg-text' : ''}">${fmtRp(q * (p - h))}</strong></div>`;
        };
        form.elements.productSel.addEventListener('change', () => {
          const v = form.elements.productSel.value, m = MENU.find(x => x.name === v);
          $('#custom-product-wrap').hidden = v !== '__other';
          if (m) { form.elements.price.value = m.price; form.elements.hpp.value = m.hpp; }
          else form.elements.productCustom.focus();
          upd();
        });
        ['qty', 'price', 'hpp'].forEach(n => form.elements[n].addEventListener('input', upd));
        upd();
      },
      onSubmit(form) {
        const errs = {};
        const { outletId, date } = validateOutletDate(form, errs);
        const sel = fv(form, 'productSel');
        const product = sel === '__other' ? fv(form, 'productCustom') : sel;
        if (sel === '__other' && product.length < 2) errs.productCustom = 'Tulis nama produk (minimal 2 karakter).';
        const qty = fv(form, 'qty'), price = fv(form, 'price'), hpp = fv(form, 'hpp');
        if (!isInt(qty) || +qty < 1) errs.qty = 'Jumlah harus bilangan bulat minimal 1.';
        else if (+qty > 100000) errs.qty = 'Jumlah terlalu besar.';
        if (price === '' || !(+price > 0)) errs.price = 'Harga jual harus lebih dari 0.';
        if (hpp === '' || !(+hpp >= 0)) errs.hpp = 'HPP tidak boleh negatif.';
        if (!showErrors(form, errs)) return false;
        const rec = { outletId, date, product, qty: +qty, revenue: Math.round(+qty * +price), cogs: Math.round(+qty * +hpp) };
        if (t) Object.assign(t, rec, { source: 'input', updatedAt: new Date().toISOString() });
        else db.transactions.push({ id: nextId(db, 'trx'), ...rec, source: 'input', createdAt: new Date().toISOString() });
        if (!persist()) return false;
        renderPage();
        toast(t ? `Transaksi ${t.id} diperbarui.` : `Transaksi tersimpan: ${product} × ${qty}, omzet ${fmtRp(rec.revenue)}.`);
      },
    });
  }
  async function deleteTx(id) {
    const t = db.transactions.find(x => x.id === id); if (!t) return;
    const ok = await confirmDialog({ title: 'Hapus transaksi?', message: `Transaksi <strong>${esc(t.id)}</strong> (${esc(t.product)} × ${fmtNum(t.qty)}, ${fmtRp(t.revenue)}) pada ${fmtDate(t.date)} akan dihapus. Dasbor dan laporan ikut diperbarui.` });
    if (!ok) return;
    db.transactions = db.transactions.filter(x => x.id !== id);
    persist(); renderPage();
    toast(`Transaksi ${id} dihapus.`);
  }

  /* ======================= Halaman: Keuangan ======================= */
  RENDERERS.finance = function () {
    if (!db.outlets.length) { view.innerHTML = noOutletsState(); return; }
    const f = ui.f.fin, oid = scopeOutletId(f.outlet), range = resolveRange(f);
    const a = aggregate(range, oid), pa = aggregate(prevRange(range), oid);
    const showOutletTable = !oid;
    view.innerHTML = toolbar(periodControls('fin', f) + outletFilter('fin', f) + rangeChip(range), `<button type="button" class="btn btn-primary" data-action="add-exp">${icon('plus')}Tambah Biaya</button>`) +
      `<div class="formula">${icon('percent')}Laba Bersih = Omzet - HPP - Biaya Operasional &nbsp;·&nbsp; Margin Laba = Laba Bersih ÷ Omzet</div>
      <div class="grid kpi-grid">
        ${kpi({ label: 'Omzet', value: fmtKpi(a.rev), title: fmtRp(a.rev), icon: 'coins', tone: 'purple', foot: deltaHtml(delta(a.rev, pa.rev)) })}
        ${kpi({ label: 'HPP', value: fmtKpi(a.cogs), title: fmtRp(a.cogs), icon: 'package', tone: 'amber', foot: `<span class="muted">${fmtPct(a.rev ? a.cogs / a.rev : NaN)} dari omzet</span>` })}
        ${kpi({ label: 'Biaya Operasional', value: fmtKpi(a.opex), title: fmtRp(a.opex), icon: 'wallet', tone: 'blue', foot: deltaHtml(delta(a.opex, pa.opex), true) })}
        ${kpi({ label: 'Laba Bersih (Estimasi)', value: fmtKpi(a.profit), title: fmtRp(a.profit), icon: a.profit >= 0 ? 'up' : 'down', tone: a.profit >= 0 ? 'green' : 'red', foot: deltaHtml(delta(a.profit, pa.profit)) })}
        ${kpi({ label: 'Margin Laba', value: fmtPct(a.margin), icon: 'percent', tone: a.margin >= 0.05 ? 'green' : 'red', foot: `<span class="muted">Laba kotor ${fmtPct(a.rev ? a.gross / a.rev : NaN)}</span>` })}
      </div>
      <div class="grid grid-2-1">
        <div class="card"><div class="card-head"><h3>Omzet, HPP, Biaya, dan Laba</h3><span class="sub">Per bulan</span></div><div class="chart-box" id="chart-fin"></div></div>
        ${sourceCard(a)}
      </div>
      ${showOutletTable ? `<div class="card card-flush" style="margin-bottom:16px"><div class="card-head"><h3>Laba Rugi per Outlet</h3><span class="sub">${rangeText(range)}</span></div><div class="table-wrap" style="margin-top:12px">${plTable(a)}</div></div>` : ''}
      <div class="card card-flush"><div class="card-head"><h3>Biaya Operasional</h3><span class="sub">Catatan biaya pada periode terpilih</span></div>
        <div style="padding:12px 20px 0">${toolbar(searchBox('exp', ui.f.exp.q, 'Keterangan atau ID', 'exp-table') + selectFilter('Kategori', 'exp', 'cat', ui.f.exp.cat, [['all', 'Semua kategori']].concat(EXPENSE_CATS.map(c => [c, c])), 'exp-table') + selectFilter('Sumber data', 'exp', 'source', ui.f.exp.source, sourceOptions, 'exp-table'), `<button type="button" class="btn btn-ghost" data-action="export-exp">${icon('download')}Ekspor CSV</button>`)}</div>
        <div class="table-wrap"><table class="table"><thead><tr><th>ID</th><th>Tanggal</th>${isManager() ? '' : '<th>Outlet</th>'}<th>Kategori</th><th>Keterangan</th><th class="num">Jumlah</th><th>Sumber</th><th class="num">Aksi</th></tr></thead><tbody id="exp-tbody"></tbody></table></div>
        <div class="table-meta" id="exp-meta"></div></div>`;
    const s = series(range, oid, 'month');
    drawChart('chart-fin', {
      type: 'bar', labels: s.labels, aria: 'Omzet, HPP, biaya, dan laba per bulan',
      datasets: [
        { label: 'Omzet', data: s.rows.map(r => r.rev), color: COLORS.rev },
        { label: 'HPP', data: s.rows.map(r => r.cogs), color: COLORS.cogs },
        { label: 'Biaya operasional', data: s.rows.map(r => r.opex), color: COLORS.opex },
        { label: 'Laba bersih', data: s.rows.map(r => r.rev - r.cogs - r.opex), color: COLORS.profit, colors: s.rows.map(r => (r.rev - r.cogs - r.opex < 0 ? COLORS.loss : COLORS.profit)) },
      ],
    });
    PARTIALS['exp-table']();
  };
  function sourceCard(a) {
    const d = a.src.demo, i = a.src.input;
    const row = (l, x, y, fmt) => `<tr><td>${l}</td><td class="num">${fmt(y)}</td><td class="num">${fmt(x)}</td></tr>`;
    return `<div class="card card-flush"><div class="card-head"><h3>Data Aktual vs Demo</h3><span class="sub">komposisi angka di atas</span></div>
      <div class="table-wrap" style="margin-top:12px"><table class="table table-compact source-table"><thead><tr><th></th><th class="num">${sourceBadge('input')}</th><th class="num">${sourceBadge('demo')}</th></tr></thead><tbody>
      ${row('Omzet', d.rev, i.rev, fmtCompact)}${row('HPP', d.cogs, i.cogs, fmtCompact)}${row('Biaya ops.', d.opex, i.opex, fmtCompact)}${row('Jml. transaksi', d.tx, i.tx, fmtNum)}${row('Jml. catatan biaya', d.exp, i.exp, fmtNum)}
      </tbody></table></div><p class="chart-note" style="padding:0 20px 16px">"Input" adalah data yang Anda masukkan atau ubah. Gunakan "Hapus data demo" di menu samping untuk melihat angka aktual saja.</p></div>`;
  }
  function plTable(a) {
    const rows = sortedOutlets().map(o => { const x = a.byOutlet.get(o.id) || zeroAgg(); const p = x.rev - x.cogs - x.opex; return { o, ...x, p, m: x.rev ? p / x.rev : NaN }; }).sort((x, y) => y.p - x.p);
    const T = rows.reduce((s, r) => ({ rev: s.rev + r.rev, cogs: s.cogs + r.cogs, opex: s.opex + r.opex }), { rev: 0, cogs: 0, opex: 0 });
    const tp = T.rev - T.cogs - T.opex;
    return `<table class="table table-compact"><thead><tr><th>Outlet</th><th class="num">Omzet</th><th class="num">HPP</th><th class="num">Biaya Ops.</th><th class="num">Laba Bersih</th><th class="num">Margin</th><th>Kinerja</th></tr></thead><tbody>
      ${rows.map(r => { const pf = perfOf(r); return `<tr><td class="nowrap">${esc(shortName(r.o.name))}</td><td class="num">${fmtRp(r.rev)}</td><td class="num">${fmtRp(r.cogs)}</td><td class="num">${fmtRp(r.opex)}</td><td class="num ${r.p < 0 ? 'neg-text' : ''}">${fmtRp(r.p)}</td><td class="num">${fmtPct(r.m)}</td><td>${badge(pf.label, pf.cls)}</td></tr>`; }).join('')}
      </tbody><tfoot><tr><td>Total</td><td class="num">${fmtRp(T.rev)}</td><td class="num">${fmtRp(T.cogs)}</td><td class="num">${fmtRp(T.opex)}</td><td class="num ${tp < 0 ? 'neg-text' : ''}">${fmtRp(tp)}</td><td class="num">${fmtPct(T.rev ? tp / T.rev : NaN)}</td><td></td></tr></tfoot></table>`;
  }
  function filteredExp() {
    const f = ui.f.exp, ff = ui.f.fin, oid = scopeOutletId(ff.outlet), range = resolveRange(ff), q = f.q.trim().toLowerCase();
    return db.expenses.filter(e => e.date >= range.from && e.date <= range.to && (!oid || e.outletId === oid)
        && (f.cat === 'all' || e.category === f.cat)
        && (f.source === 'all' || (f.source === 'input' ? e.source === 'input' : e.source !== 'input'))
        && (!q || (e.note || '').toLowerCase().includes(q) || e.id.toLowerCase().includes(q) || e.category.toLowerCase().includes(q)))
      .sort((a, b) => (b.date === a.date ? b.id.localeCompare(a.id) : b.date.localeCompare(a.date)));
  }
  PARTIALS['exp-table'] = function () {
    const f = ui.f.exp, rows = filteredExp();
    const pages = Math.max(1, Math.ceil(rows.length / EXP_PAGE_SIZE));
    f.page = Math.min(Math.max(1, +f.page || 1), pages);
    const slice = rows.slice((f.page - 1) * EXP_PAGE_SIZE, f.page * EXP_PAGE_SIZE);
    $('#exp-tbody').innerHTML = slice.length ? slice.map(e => `<tr><td class="nowrap"><strong>${esc(e.id)}</strong></td><td class="nowrap">${fmtDate(e.date)}</td>${isManager() ? '' : `<td class="nowrap">${esc(shortName(outletNameOf(e.outletId)))}</td>`}<td>${badge(e.category, 'navy')}</td><td>${esc(e.note || '-')}</td><td class="num">${fmtRp(e.amount)}</td><td>${sourceBadge(e.source)}</td>
      <td><div class="actions"><button type="button" class="icon-btn" data-action="edit-exp" data-id="${esc(e.id)}" title="Edit" aria-label="Edit ${esc(e.id)}">${icon('edit')}</button><button type="button" class="icon-btn danger" data-action="delete-exp" data-id="${esc(e.id)}" title="Hapus" aria-label="Hapus ${esc(e.id)}">${icon('trash')}</button></div></td></tr>`).join('')
      : emptyRow(8, 'Belum ada catatan biaya', 'Tidak ada biaya pada filter ini.', `<button type="button" class="btn btn-primary btn-sm" data-action="add-exp">${icon('plus')}Tambah biaya</button>`);
    const total = rows.reduce((s, e) => s + e.amount, 0);
    $('#exp-meta').innerHTML = `${pager(rows.length, f.page, EXP_PAGE_SIZE, 'exp-page') || '<span></span>'}<span>Total biaya terfilter <strong>${fmtRp(total)}</strong></span>`;
  };
  function openExpForm(id) {
    if (!db.outlets.length) return toast('Tambahkan outlet terlebih dahulu.', 'info');
    const e = id ? db.expenses.find(x => x.id === id) : null;
    if (id && !e) return toast('Catatan biaya tidak ditemukan.', 'error');
    if (e && isManager() && e.outletId !== ui.managerOutletId) return toast('Catatan ini bukan milik outlet Anda.', 'error');
    const v = e || {};
    openModal({
      title: e ? `Edit Biaya ${e.id}` : 'Tambah Biaya Operasional', submitLabel: e ? 'Simpan perubahan' : 'Simpan biaya',
      body: `<div class="form-grid">
        ${outletField(v.outletId || (ui.f.fin.outlet !== 'all' ? ui.f.fin.outlet : ''))}
        ${field({ label: 'Tanggal', name: 'date', type: 'date', value: v.date || todayISO(), required: true, attrs: `max="${todayISO()}"` })}
        ${field({ label: 'Kategori', name: 'category', type: 'select', value: v.category || EXPENSE_CATS[0], required: true, options: EXPENSE_CATS.map(c => [c, c]) })}
        ${field({ label: 'Jumlah (Rp)', name: 'amount', type: 'number', value: v.amount || '', required: true, full: true, attrs: 'min="1" step="1000" inputmode="numeric" placeholder="Contoh: 1500000"' })}
        ${field({ label: 'Keterangan', name: 'note', type: 'textarea', value: v.note || '', full: true, attrs: 'maxlength="120" placeholder="Contoh: Tagihan listrik bulan ini"', hint: 'Opsional, maksimal 120 karakter' })}
      </div>`,
      onSubmit(form) {
        const errs = {};
        const { outletId, date } = validateOutletDate(form, errs);
        const category = fv(form, 'category'), amount = fv(form, 'amount'), note = fv(form, 'note');
        if (!EXPENSE_CATS.includes(category)) errs.category = 'Pilih kategori.';
        if (amount === '' || !(+amount > 0)) errs.amount = 'Jumlah biaya harus lebih dari 0.';
        else if (+amount > 1e11) errs.amount = 'Jumlah terlalu besar.';
        if (!showErrors(form, errs)) return false;
        const rec = { outletId, date, category, amount: Math.round(+amount), note };
        if (e) Object.assign(e, rec, { source: 'input', updatedAt: new Date().toISOString() });
        else db.expenses.push({ id: nextId(db, 'exp'), ...rec, source: 'input', createdAt: new Date().toISOString() });
        if (!persist()) return false;
        renderPage();
        toast(e ? `Biaya ${e.id} diperbarui.` : `Biaya ${category} ${fmtRp(rec.amount)} tersimpan.`);
      },
    });
  }
  async function deleteExp(id) {
    const e = db.expenses.find(x => x.id === id); if (!e) return;
    const ok = await confirmDialog({ title: 'Hapus catatan biaya?', message: `Biaya <strong>${esc(e.category)}</strong> sebesar <strong>${fmtRp(e.amount)}</strong> pada ${fmtDate(e.date)} akan dihapus.` });
    if (!ok) return;
    db.expenses = db.expenses.filter(x => x.id !== id);
    persist(); renderPage();
    toast(`Catatan biaya ${id} dihapus.`);
  }

  /* ======================= Halaman: Inventori ======================= */
  const INV_STATUS = [['all', 'Semua status'], ['alert', 'Perlu restock'], ['out', 'Habis'], ['low', 'Menipis'], ['ok', 'Aman']];
  RENDERERS.inventory = function () {
    if (!db.outlets.length) { view.innerHTML = noOutletsState(); return; }
    const f = ui.f.inv, inv = inventoryStats(isManager() ? ui.managerOutletId : null);
    view.innerHTML = toolbar(
      searchBox('inv', f.q, 'Nama produk atau ID', 'inv-table') + outletFilter('inv', f, 'inv-table') +
      selectFilter('Status stok', 'inv', 'status', f.status, INV_STATUS, 'inv-table'),
      `<button type="button" class="btn btn-ghost" data-action="export-inv">${icon('download')}Ekspor CSV</button><button type="button" class="btn btn-primary" data-action="add-inv">${icon('plus')}Tambah Produk</button>`) +
      `<div class="grid kpi-grid">
        ${kpi({ label: 'Total Item Stok', value: fmtNum(inv.total), icon: 'package', tone: 'purple', foot: `<span class="muted">${isManager() ? 'di outlet ini' : `di ${db.outlets.length} outlet`}</span>` })}
        ${kpi({ label: 'Stok Aman', value: fmtNum(inv.total - inv.low - inv.out), icon: 'check', tone: 'green', foot: '<span class="muted">di atas batas minimum</span>' })}
        ${kpi({ label: 'Stok Menipis', value: fmtNum(inv.low), icon: 'alert', tone: inv.low ? 'amber' : 'green', foot: '<span class="muted">≤ batas minimum</span>', action: 'inv-filter-low' })}
        ${kpi({ label: 'Stok Habis', value: fmtNum(inv.out), icon: 'x', tone: inv.out ? 'red' : 'green', foot: '<span class="muted">stok 0, restock segera</span>', action: 'inv-filter-out' })}
      </div>
      <div class="card card-flush"><div class="table-wrap"><table class="table">
        <thead><tr><th>Produk</th>${isManager() ? '' : '<th>Outlet</th>'}<th>Stok</th><th class="num">Min. Stok</th><th>Status</th><th>Update Terakhir</th><th>Sumber</th><th class="num">Aksi</th></tr></thead>
        <tbody id="inv-tbody"></tbody></table></div><div class="table-meta" id="inv-meta"></div></div>`;
    PARTIALS['inv-table']();
  };
  function filteredInv() {
    const f = ui.f.inv, oid = scopeOutletId(f.outlet), q = f.q.trim().toLowerCase();
    return db.inventory.filter(i => {
      if (oid && i.outletId !== oid) return false;
      const s = stockStatus(i).key;
      if (f.status === 'alert' ? s === 'ok' : f.status !== 'all' && s !== f.status) return false;
      return !q || i.product.toLowerCase().includes(q) || i.id.toLowerCase().includes(q);
    }).sort((a, b) => {
      const r = s => ({ out: 0, low: 1, ok: 2 }[stockStatus(s).key]);
      return r(a) - r(b) || outletNameOf(a.outletId).localeCompare(outletNameOf(b.outletId), 'id') || a.product.localeCompare(b.product, 'id');
    });
  }
  PARTIALS['inv-table'] = function () {
    const rows = filteredInv();
    $('#inv-tbody').innerHTML = rows.length ? rows.map(i => {
      const s = stockStatus(i), pct = Math.min(100, (i.stock / Math.max(1, i.minStock * 3)) * 100);
      return `<tr><td><div class="cell-title"><strong>${esc(i.product)}</strong><span>${esc(i.id)}</span></div></td>${isManager() ? '' : `<td class="nowrap">${esc(shortName(outletNameOf(i.outletId)))}</td>`}
        <td><div class="stock-cell"><strong>${fmtNum(i.stock)} ${esc(i.unit)}</strong><div class="bar ${s.key}"><span style="width:${pct.toFixed(0)}%"></span></div></div></td>
        <td class="num">${fmtNum(i.minStock)} ${esc(i.unit)}</td><td>${badge(s.label, s.cls)}</td><td class="nowrap">${fmtDate(i.updatedAt)}</td><td>${sourceBadge(i.source)}</td>
        <td><div class="actions"><button type="button" class="btn btn-ghost btn-sm" data-action="stock-inv" data-id="${esc(i.id)}">${icon('swap')}Update stok</button><button type="button" class="icon-btn" data-action="edit-inv" data-id="${esc(i.id)}" title="Edit" aria-label="Edit ${esc(i.product)}">${icon('edit')}</button><button type="button" class="icon-btn danger" data-action="delete-inv" data-id="${esc(i.id)}" title="Hapus" aria-label="Hapus ${esc(i.product)}">${icon('trash')}</button></div></td></tr>`;
    }).join('') : emptyRow(8, 'Tidak ada item stok', 'Tidak ada item yang cocok dengan filter.', `<button type="button" class="btn btn-primary btn-sm" data-action="add-inv">${icon('plus')}Tambah produk</button>`);
    $('#inv-meta').innerHTML = `<span class="muted">${fmtNum(rows.length)} item ditampilkan</span><span class="muted">Status "Menipis" jika stok ≤ batas minimum, "Habis" jika stok 0.</span>`;
  };
  function openInvForm(id) {
    if (!db.outlets.length) return toast('Tambahkan outlet terlebih dahulu.', 'info');
    const it = id ? db.inventory.find(x => x.id === id) : null;
    if (id && !it) return toast('Item stok tidak ditemukan.', 'error');
    const v = it || {};
    openModal({
      title: it ? `Edit Produk ${it.id}` : 'Tambah Produk Stok', submitLabel: it ? 'Simpan perubahan' : 'Tambah produk',
      body: `<div class="form-grid">
        ${outletField(v.outletId || (ui.f.inv.outlet !== 'all' ? ui.f.inv.outlet : ''))}
        ${field({ label: 'Nama produk / bahan', name: 'product', value: v.product || '', required: true, full: true, attrs: 'maxlength="60" list="stock-suggest" placeholder="Contoh: Susu UHT"' })}
        <datalist id="stock-suggest">${STOCK_ITEMS.map(s => `<option value="${esc(s.name)}"></option>`).join('')}</datalist>
        ${field({ label: 'Satuan', name: 'unit', type: 'select', value: v.unit || 'pcs', options: UNITS.map(u => [u, u]) })}
        ${field({ label: 'Jumlah stok', name: 'stock', type: 'number', value: v.stock != null ? v.stock : '', required: true, attrs: 'min="0" step="1" inputmode="numeric"' })}
        ${field({ label: 'Batas minimum stok', name: 'minStock', type: 'number', value: v.minStock != null ? v.minStock : '', required: true, attrs: 'min="0" step="1" inputmode="numeric"', hint: 'Peringatan muncul jika stok ≤ angka ini' })}
      </div>`,
      onSubmit(form) {
        const errs = {};
        const outletId = isManager() ? ui.managerOutletId : fv(form, 'outletId');
        if (!outletById(outletId)) errs.outletId = 'Pilih outlet.';
        const product = fv(form, 'product').replace(/\s+/g, ' '), unit = fv(form, 'unit'), stock = fv(form, 'stock'), minStock = fv(form, 'minStock');
        if (product.length < 2) errs.product = 'Nama produk minimal 2 karakter.';
        else if (db.inventory.some(x => x.outletId === outletId && x.product.toLowerCase() === product.toLowerCase() && x.id !== (it && it.id))) errs.product = 'Produk ini sudah ada di outlet tersebut. Gunakan "Update stok".';
        if (!UNITS.includes(unit)) errs.unit = 'Pilih satuan.';
        if (!isInt(stock) || +stock < 0) errs.stock = 'Stok harus bilangan bulat ≥ 0.';
        if (!isInt(minStock) || +minStock < 0) errs.minStock = 'Batas minimum harus bilangan bulat ≥ 0.';
        if (!showErrors(form, errs)) return false;
        const rec = { outletId, product, unit, stock: +stock, minStock: +minStock, updatedAt: todayISO() };
        if (it) Object.assign(it, rec, { source: 'input' });
        else db.inventory.push({ id: nextId(db, 'inv'), ...rec, source: 'input' });
        if (!persist()) return false;
        renderPage();
        const st = stockStatus(rec);
        toast(`${product} ${it ? 'diperbarui' : 'ditambahkan'}. Status: ${st.label}.`, st.key === 'ok' ? 'success' : 'info');
      },
    });
  }
  function openStockUpdate(id) {
    const it = db.inventory.find(x => x.id === id);
    if (!it) return toast('Item stok tidak ditemukan.', 'error');
    const s = stockStatus(it);
    openModal({
      title: 'Update Stok', size: 'sm', submitLabel: 'Simpan stok',
      body: `<p class="confirm-text" style="margin-bottom:14px"><strong>${esc(it.product)}</strong><br><span class="muted">${esc(outletNameOf(it.outletId))}</span><br>Stok sekarang: <strong>${fmtNum(it.stock)} ${esc(it.unit)}</strong> ${badge(s.label, s.cls)} · min ${fmtNum(it.minStock)}</p>
        <div class="field"><label>Jenis perubahan</label><div class="segmented">
          <label><input type="radio" name="mode" value="in" checked>${icon('plus', 14)}Stok masuk</label>
          <label><input type="radio" name="mode" value="out">${icon('down', 14)}Stok keluar</label>
          <label><input type="radio" name="mode" value="set">${icon('edit', 14)}Atur ulang</label>
        </div></div>
        <div style="margin-top:12px">${field({ label: 'Jumlah', name: 'qty', type: 'number', value: '', required: true, attrs: `min="0" step="1" inputmode="numeric" placeholder="dalam ${esc(it.unit)}"` })}</div>
        <p class="form-note" id="stock-preview">${icon('info')}<span>Masukkan jumlah untuk melihat stok baru.</span></p>`,
      onOpen(form) {
        const prev = () => {
          const mode = form.elements.mode.value, q = Number(fv(form, 'qty'));
          const el = $('#stock-preview span');
          if (fv(form, 'qty') === '' || !isFinite(q)) { el.textContent = 'Masukkan jumlah untuk melihat stok baru.'; return; }
          const n = mode === 'in' ? it.stock + q : mode === 'out' ? it.stock - q : q;
          el.textContent = `Stok baru: ${fmtNum(n)} ${it.unit}` + (n < 0 ? ' (tidak valid)' : '');
        };
        form.elements.qty.addEventListener('input', prev);
        $$('input[name=mode]', form).forEach(r => r.addEventListener('change', prev));
        setTimeout(() => form.elements.qty.focus(), 30);
      },
      onSubmit(form) {
        const mode = form.elements.mode.value, q = fv(form, 'qty'), errs = {};
        if (!isInt(q) || +q < 0) errs.qty = 'Jumlah harus bilangan bulat ≥ 0.';
        else if (mode !== 'set' && +q === 0) errs.qty = 'Jumlah harus lebih dari 0.';
        else if (mode === 'out' && +q > it.stock) errs.qty = `Stok keluar melebihi stok tersedia (${fmtNum(it.stock)}).`;
        if (!showErrors(form, errs)) return false;
        const before = it.stock;
        it.stock = mode === 'in' ? it.stock + +q : mode === 'out' ? it.stock - +q : +q;
        it.updatedAt = todayISO();
        it.source = 'input';
        if (!persist()) { it.stock = before; return false; }
        renderPage();
        const st = stockStatus(it);
        toast(`Stok ${it.product}: ${fmtNum(before)} → ${fmtNum(it.stock)} ${it.unit} (${st.label}).`, st.key === 'ok' ? 'success' : 'info');
      },
    });
  }
  async function deleteInv(id) {
    const it = db.inventory.find(x => x.id === id); if (!it) return;
    const ok = await confirmDialog({ title: 'Hapus produk stok?', message: `<strong>${esc(it.product)}</strong> di ${esc(outletNameOf(it.outletId))} akan dihapus dari daftar inventori.` });
    if (!ok) return;
    db.inventory = db.inventory.filter(x => x.id !== id);
    persist(); renderPage();
    toast(`${it.product} dihapus dari inventori.`);
  }

  /* ======================= Halaman: Laporan ======================= */
  RENDERERS.reports = function () {
    if (!db.outlets.length) { view.innerHTML = noOutletsState(); return; }
    const f = ui.f.rep, oid = scopeOutletId(f.outlet), range = resolveRange(f);
    const a = aggregate(range, oid), inv = inventoryStats(oid);
    const o = oid && outletById(oid);
    const prods = Array.from(a.byProduct.values()).sort((x, y) => y.rev - x.rev);
    const outletInv = visibleOutlets().filter(x => !oid || x.id === oid).map(x => {
      const items = db.inventory.filter(i => i.outletId === x.id);
      const c = { ok: 0, low: 0, out: 0 }; items.forEach(i => c[stockStatus(i).key]++);
      return { o: x, total: items.length, ...c };
    }).filter(r => r.total).sort((p, q) => (q.out * 10 + q.low) - (p.out * 10 + p.low));
    const days = daysBetween(range.from, range.to) + 1;

    view.innerHTML = toolbar(periodControls('rep', f) + outletFilter('rep', f) + rangeChip(range),
      `<button type="button" class="btn btn-ghost" data-action="export-report">${icon('download')}Rekap outlet</button>
       <button type="button" class="btn btn-ghost" data-action="export-products">${icon('download')}Ringkasan produk</button>
       <button type="button" class="btn btn-ghost" data-action="export-tx-report">${icon('download')}Transaksi</button>
       <button type="button" class="btn btn-ghost" data-action="export-inv">${icon('download')}Inventori</button>
       <button type="button" class="btn btn-primary" data-action="print">${icon('printer')}Cetak</button>`) +
      `<div class="print-only print-header"><img src="logo.png" alt=""><div><h1>Laporan Bisnis MitraCek</h1><p>Periode ${rangeText(range)} · ${o ? esc(o.name) : 'Semua outlet'} · Dicetak ${fmtDate(todayISO())} · Peran: ${esc(ROLES[ui.role].label)}</p></div></div>
      <div class="grid kpi-grid">
        ${kpi({ label: 'Omzet', value: fmtKpi(a.rev), title: fmtRp(a.rev), icon: 'coins', tone: 'purple', foot: `<span class="muted">rata-rata ${fmtCompact(a.rev / days)}/hari</span>` })}
        ${kpi({ label: 'Laba Bersih (Estimasi)', value: fmtKpi(a.profit), title: fmtRp(a.profit), icon: 'up', tone: a.profit >= 0 ? 'green' : 'red', foot: `<span class="muted">margin ${fmtPct(a.margin)}</span>` })}
        ${kpi({ label: 'Transaksi', value: fmtNum(a.count), icon: 'bag', tone: 'blue', foot: `<span class="muted">${fmtNum(a.qty)} item terjual</span>` })}
        ${kpi({ label: 'Stok Perlu Restock', value: fmtNum(inv.low + inv.out), icon: 'alert', tone: inv.low + inv.out ? 'red' : 'green', foot: `<span class="muted">${inv.out} habis · ${inv.low} menipis</span>` })}
      </div>
      ${oid ? '' : `<div class="grid grid-1-1">
        <div class="card"><div class="card-head"><h3>Omzet per Outlet</h3></div><div class="chart-box tall" id="chart-rev-outlet"></div></div>
        <div class="card"><div class="card-head"><h3>Laba Bersih per Outlet</h3><span class="sub">merah = rugi</span></div><div class="chart-box tall" id="chart-profit-outlet"></div></div>
      </div>`}
      <div class="grid grid-1-1">
        <div class="card chart-card"><div class="card-head"><h3>Tren Omzet Bulanan</h3><span class="sub">Omzet dan laba bersih</span></div><div class="chart-box" id="chart-monthly"></div></div>
        <div class="card card-flush"><div class="card-head"><h3>Ringkasan Transaksi per Produk</h3></div><div class="table-wrap" style="margin-top:12px">
          <table class="table table-compact"><thead><tr><th>Produk</th><th class="num">Transaksi</th><th class="num">Qty</th><th class="num">Omzet</th><th class="num">Laba Kotor</th><th class="num">Porsi</th></tr></thead><tbody>
          ${prods.length ? prods.map(p => `<tr><td>${esc(p.product)}</td><td class="num">${fmtNum(p.count)}</td><td class="num">${fmtNum(p.qty)}</td><td class="num">${fmtRp(p.rev)}</td><td class="num">${fmtRp(p.rev - p.cogs)}</td><td class="num">${fmtPct(a.rev ? p.rev / a.rev : NaN)}</td></tr>`).join('') : emptyRow(6, 'Belum ada transaksi', 'Tidak ada transaksi pada periode ini.')}
          </tbody>${prods.length ? `<tfoot><tr><td>Total</td><td class="num">${fmtNum(a.count)}</td><td class="num">${fmtNum(a.qty)}</td><td class="num">${fmtRp(a.rev)}</td><td class="num">${fmtRp(a.gross)}</td><td class="num">100%</td></tr></tfoot>` : ''}</table></div></div>
      </div>
      ${oid ? '' : `<div class="card card-flush" style="margin-bottom:16px"><div class="card-head"><h3>Rekap Kinerja Outlet</h3><span class="sub">${rangeText(range)}</span></div><div class="table-wrap" style="margin-top:12px">${plTable(a)}</div></div>`}
      <div class="card card-flush"><div class="card-head"><h3>Ringkasan Inventori</h3><span class="sub">${fmtNum(inv.total)} item · ${inv.total - inv.low - inv.out} aman · ${inv.low} menipis · ${inv.out} habis</span></div><div class="table-wrap" style="margin-top:12px">
        <table class="table table-compact"><thead><tr><th>Outlet</th><th class="num">Total Item</th><th class="num">Aman</th><th class="num">Menipis</th><th class="num">Habis</th><th>Kondisi</th></tr></thead><tbody>
        ${outletInv.length ? outletInv.map(r => `<tr><td class="nowrap">${esc(shortName(r.o.name))}</td><td class="num">${r.total}</td><td class="num">${r.ok}</td><td class="num">${r.low}</td><td class="num ${r.out ? 'neg-text' : ''}">${r.out}</td><td>${r.out ? badge('Perlu restock segera', 'danger') : r.low ? badge('Pantau', 'warning') : badge('Aman', 'success')}</td></tr>`).join('') : emptyRow(6, 'Belum ada data stok', 'Tambahkan produk di halaman Inventori.')}
        </tbody></table></div></div>`;

    if (!oid) {
      const rows = visibleOutlets().map(x => { const g = a.byOutlet.get(x.id) || zeroAgg(); return { n: shortName(x.name), rev: g.rev, p: g.rev - g.cogs - g.opex }; });
      const byRev = rows.slice().sort((p, q) => q.rev - p.rev), byP = rows.slice().sort((p, q) => q.p - p.p);
      drawChart('chart-rev-outlet', { type: 'bar', horizontal: true, labels: byRev.map(r => r.n), aria: 'Omzet per outlet', datasets: [{ label: 'Omzet', data: byRev.map(r => r.rev), color: COLORS.rev }] });
      drawChart('chart-profit-outlet', { type: 'bar', horizontal: true, labels: byP.map(r => r.n), aria: 'Laba bersih per outlet', datasets: [{ label: 'Laba bersih', data: byP.map(r => r.p), color: COLORS.profit, colors: byP.map(r => (r.p < 0 ? COLORS.loss : COLORS.profit)) }] });
    }
    const s = series(range, oid, 'month');
    drawChart('chart-monthly', {
      type: 'line', labels: s.labels, aria: 'Tren omzet bulanan',
      datasets: [
        { label: 'Omzet', data: s.rows.map(r => r.rev), color: COLORS.rev, fill: true },
        { label: 'Laba bersih', data: s.rows.map(r => r.rev - r.cogs - r.opex), color: COLORS.profit },
      ],
    });
  };

  /* ======================= Ekspor ======================= */
  function exportOutlets(group) {
    const range = resolveRange(ui.f[group]);
    const a = aggregate(range, null);
    const list = group === 'outlets' ? filteredOutletRows().rows.map(r => r.o) : visibleOutlets().filter(o => { const id = scopeOutletId(ui.f[group].outlet); return !id || o.id === id; });
    const rows = list.map(o => { const g = a.byOutlet.get(o.id) || zeroAgg(); const p = g.rev - g.cogs - g.opex; return { o, g, p }; });
    downloadCSV(`mitracek-rekap-outlet-${range.from}_${range.to}.csv`, [
      ['ID Outlet', r => r.o.id], ['Nama Outlet', r => r.o.name], ['Lokasi', r => r.o.location], ['Manajer', r => r.o.manager], ['Status', r => r.o.status],
      ['Omzet (Rp)', r => r.g.rev], ['Jumlah Transaksi', r => r.g.count], ['HPP (Rp)', r => r.g.cogs], ['Biaya Operasional (Rp)', r => r.g.opex],
      ['Laba Bersih Estimasi (Rp)', r => r.p], ['Margin (%)', r => (r.g.rev ? ((r.p / r.g.rev) * 100).toFixed(2) : '')], ['Kinerja', r => perfOf(r.g).label],
      ['Periode Mulai', () => range.from], ['Periode Akhir', () => range.to], ['Sumber', r => r.o.source],
    ], rows);
  }
  const TX_COLS = [['ID Transaksi', 'id'], ['Tanggal', 'date'], ['ID Outlet', 'outletId'], ['Outlet', t => outletNameOf(t.outletId)], ['Produk', 'product'], ['Qty', 'qty'], ['Omzet (Rp)', 'revenue'], ['HPP (Rp)', 'cogs'], ['Laba Kotor (Rp)', t => t.revenue - t.cogs], ['Sumber', 'source']];
  const ACTIONS = {
    'add-outlet': () => openOutletForm(),
    'edit-outlet': id => openOutletForm(id),
    'delete-outlet': id => deleteOutlet(id),
    'view-outlet': id => viewOutlet(id),
    'add-tx': () => openTxForm(),
    'edit-tx': id => openTxForm(id),
    'delete-tx': id => deleteTx(id),
    'add-exp': () => openExpForm(),
    'edit-exp': id => openExpForm(id),
    'delete-exp': id => deleteExp(id),
    'add-inv': () => openInvForm(),
    'edit-inv': id => openInvForm(id),
    'delete-inv': id => deleteInv(id),
    'stock-inv': id => openStockUpdate(id),
    'tx-page': p => { ui.f.tx.page = +p; PARTIALS['tx-table'](); },
    'exp-page': p => { ui.f.exp.page = +p; PARTIALS['exp-table'](); },
    'perf-chip': k => { ui.f.outlets.perf = k; renderPage(); },
    'reset-outlet-filters': () => { Object.assign(ui.f.outlets, { q: '', perf: 'all', status: 'all' }); renderPage(); },
    'reset-tx-filters': () => { ui.f.tx = defaultFilters().tx; renderPage(); },
    'goto-stock-alerts': () => { ui.f.inv.status = 'alert'; ui.f.inv.outlet = ui.f.dash.outlet; navigate('inventory'); },
    'inv-filter-low': () => { ui.f.inv.status = 'low'; renderPage(); },
    'inv-filter-out': () => { ui.f.inv.status = 'out'; renderPage(); },
    'export-outlets': () => exportOutlets('outlets'),
    'export-report': () => exportOutlets('rep'),
    'export-tx': () => downloadCSV(`mitracek-transaksi-${fileStamp()}.csv`, TX_COLS, filteredTx()),
    'export-tx-report': () => {
      const r = resolveRange(ui.f.rep), oid = scopeOutletId(ui.f.rep.outlet);
      downloadCSV(`mitracek-transaksi-${r.from}_${r.to}.csv`, TX_COLS, db.transactions.filter(t => t.date >= r.from && t.date <= r.to && (!oid || t.outletId === oid)).sort((a, b) => a.date.localeCompare(b.date) || a.id.localeCompare(b.id)));
    },
    'export-products': () => {
      const r = resolveRange(ui.f.rep), a = aggregate(r, scopeOutletId(ui.f.rep.outlet));
      downloadCSV(`mitracek-ringkasan-produk-${r.from}_${r.to}.csv`, [['Produk', 'product'], ['Jumlah Transaksi', 'count'], ['Qty', 'qty'], ['Omzet (Rp)', 'rev'], ['HPP (Rp)', 'cogs'], ['Laba Kotor (Rp)', p => p.rev - p.cogs]], Array.from(a.byProduct.values()).sort((x, y) => y.rev - x.rev));
    },
    'export-exp': () => downloadCSV(`mitracek-biaya-${fileStamp()}.csv`, [['ID', 'id'], ['Tanggal', 'date'], ['ID Outlet', 'outletId'], ['Outlet', e => outletNameOf(e.outletId)], ['Kategori', 'category'], ['Keterangan', 'note'], ['Jumlah (Rp)', 'amount'], ['Sumber', 'source']], filteredExp()),
    'export-inv': () => {
      const list = ui.page === 'inventory' ? filteredInv() : db.inventory.filter(i => { const id = scopeOutletId(ui.f.rep.outlet); return !id || i.outletId === id; });
      downloadCSV(`mitracek-inventori-${fileStamp()}.csv`, [['ID', 'id'], ['ID Outlet', 'outletId'], ['Outlet', i => outletNameOf(i.outletId)], ['Produk', 'product'], ['Stok', 'stock'], ['Satuan', 'unit'], ['Minimum Stok', 'minStock'], ['Status', i => stockStatus(i).label], ['Update Terakhir', 'updatedAt'], ['Sumber', 'source']], list);
    },
    'print': () => window.print(),
  };

  /* ======================= Reset & data demo ======================= */
  async function resetDemo() {
    const ok = await confirmDialog({ title: 'Reset ke data demo?', message: 'Semua data di browser ini, termasuk data yang Anda input, akan <strong>dihapus</strong> dan diganti dengan data demo awal (20 outlet, 6 bulan transaksi). Ekspor CSV terlebih dahulu jika ingin menyimpan data Anda.', confirmLabel: 'Reset data demo' });
    if (!ok) return;
    db = generateDemoData();
    persist();
    ui.f = defaultFilters();
    ui.bannerHidden = false;
    ui.managerOutletId = null;
    ensureManagerOutlet();
    saveUI();
    renderPage();
    toast('Data demo berhasil dipulihkan.');
  }
  async function clearDemo() {
    const n = db.transactions.filter(t => t.source !== 'input').length + db.expenses.filter(e => e.source !== 'input').length + db.inventory.filter(i => i.source !== 'input').length;
    if (!n) return toast('Tidak ada data demo yang tersisa.', 'info');
    const ok = await confirmDialog({ title: 'Hapus data demo?', message: `<strong>${fmtNum(n)}</strong> catatan demo (transaksi, biaya, dan stok) akan dihapus. Data berlabel <strong>Input</strong> tetap disimpan. Outlet demo yang tidak memiliki data input juga dihapus. Anda bisa memulihkannya dengan "Reset data demo".`, confirmLabel: 'Hapus data demo' });
    if (!ok) return;
    db.transactions = db.transactions.filter(t => t.source === 'input');
    db.expenses = db.expenses.filter(e => e.source === 'input');
    db.inventory = db.inventory.filter(i => i.source === 'input');
    const used = new Set([...db.transactions, ...db.expenses, ...db.inventory].map(x => x.outletId));
    db.outlets = db.outlets.filter(o => o.source === 'input' || used.has(o.id));
    Object.values(ui.f).forEach(f => { if (f.outlet && f.outlet !== 'all' && !outletById(f.outlet)) f.outlet = 'all'; });
    ensureManagerOutlet(); saveUI();
    persist(); renderPage();
    toast('Data demo dihapus. Sekarang hanya data input yang ditampilkan.');
  }

  /* ======================= Event ======================= */
  function onFilter(e) {
    const el = e.target.closest('[data-filter]');
    if (!el) return;
    const isText = el.type === 'search' || el.type === 'text';
    if (e.type === 'input' && !isText) return;
    if (e.type === 'change' && isText) return;
    const [group, key] = el.dataset.filter.split('.');
    const f = ui.f[group];
    f[key] = el.value;
    if ('page' in f && key !== 'page') f.page = 1;
    if (group === 'fin' && ui.f.exp) ui.f.exp.page = 1;
    if (key === 'period' && el.value === 'custom') { const r = resolveRange({ period: '30' }); f.from = f.from || r.from; f.to = f.to || r.to; }
    const scope = el.dataset.scope || 'page';
    if (scope === 'page') {
      const focusSel = `[data-filter="${el.dataset.filter}"]`;
      renderPage();
      const again = $(focusSel, view); if (again) again.focus();
    } else if (PARTIALS[scope]) PARTIALS[scope]();
  }
  const onFilterText = debounce(onFilter, 160);

  function bindEvents() {
    view.addEventListener('click', e => {
      const btn = e.target.closest('[data-action]');
      if (!btn || btn.disabled) return;
      const fn = ACTIONS[btn.dataset.action];
      if (fn) { e.preventDefault(); fn(btn.dataset.id, btn); }
    });
    view.addEventListener('keydown', e => {
      const card = e.target.closest('.kpi.clickable');
      if (card && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); card.click(); }
    });
    view.addEventListener('change', onFilter);
    view.addEventListener('input', e => { if (e.target.matches('[data-filter][type=search], [data-filter][type=text]')) onFilterText(e); });
    $('#modal-root').addEventListener('click', e => {
      const btn = e.target.closest('[data-action]');
      if (btn && ACTIONS[btn.dataset.action]) { closeModal(true); ACTIONS[btn.dataset.action](btn.dataset.id, btn); }
    });

    $('#role-select').addEventListener('change', e => {
      ui.role = e.target.value;
      if (isManager()) ensureManagerOutlet();
      saveUI();
      if (!ROLES[ui.role].pages.includes(ui.page)) navigate('dashboard'); else renderPage();
      toast(`Tampilan diganti ke ${ROLES[ui.role].label}.`, 'info');
    });
    $('#manager-outlet').addEventListener('change', e => {
      ui.managerOutletId = e.target.value;
      saveUI(); renderPage();
      const o = outletById(ui.managerOutletId);
      if (o) toast(`Mengelola ${o.name}.`, 'info');
    });
    $('#btn-reset').innerHTML = `${icon('refresh')}Reset data demo`;
    $('#btn-clear-demo').innerHTML = `${icon('eraser')}Hapus data demo`;
    $('#btn-menu').innerHTML = icon('menu');
    $('#btn-reset').addEventListener('click', resetDemo);
    $('#btn-clear-demo').addEventListener('click', clearDemo);
    $('#btn-menu').addEventListener('click', () => ($('#sidebar').classList.contains('open') ? closeSidebar() : openSidebar()));
    $('#overlay').addEventListener('click', closeSidebar);
    $('#nav').addEventListener('click', e => { const a = e.target.closest('a[href^="#"]'); if (a) { e.preventDefault(); navigate(a.getAttribute('href').slice(1)); } });
    view.addEventListener('click', e => { const a = e.target.closest('a[href^="#"]'); if (a) { e.preventDefault(); navigate(a.getAttribute('href').slice(1)); } });
    window.addEventListener('hashchange', () => { const p = location.hash.slice(1); if (p && p !== ui.page) navigate(p); });
    document.addEventListener('keydown', e => {
      if (e.key !== 'Escape') return;
      if ($('#modal-root').firstElementChild) closeModal(); else closeSidebar();
    });
    window.addEventListener('resize', redrawFallbacks);
    window.addEventListener('storage', e => { if (e.key === STORAGE_KEY) { db = loadData(); renderPage(); toast('Data diperbarui dari tab lain.', 'info'); } });
  }

  /* ======================= Mulai ======================= */
  function init() {
    if (window.Chart) {
      window.Chart.defaults.font.family = getComputedStyle(document.body).fontFamily;
      window.Chart.defaults.font.size = 11.5;
      window.Chart.defaults.color = '#756d8c';
    }
    db = loadData();
    ensureManagerOutlet();
    bindEvents();
    const p = location.hash.slice(1);
    ui.page = PAGES[p] && ROLES[ui.role].pages.includes(p) ? p : 'dashboard';
    renderPage();
    if (!storageOK) toast('Browser memblokir localStorage. Data tidak akan tersimpan setelah refresh.', 'error');
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
