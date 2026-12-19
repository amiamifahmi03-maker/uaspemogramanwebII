/**
 * data.js — Data Simulasi (Dummy Data) untuk BayarKita
 * Berisi data pelanggan PLN, PDAM, Internet, Seminar, SPP Mahasiswa,
 * daftar provider seluler, prefix nomor HP, paket data, dan gerai teller.
 */

const billData = {
  pln: {
    '123456789012': {
      id: '123456789012',
      name: 'Ahmad Fauzi',
      address: 'Jl. Merdeka No. 45, Bandung',
      tariff: 'R1 / 1300 VA',
      period: 'Desember 2026',
      usage: '218 kWh',
      amount: 315000,
      fine: 0,
      adminFee: 2500,
      dueDate: '20 Desember 2026',
    },
    '512345678901': {
      id: '512345678901',
      name: 'Siti Aminah',
      address: 'Perum Griya Asri Blok B4, Bekasi',
      tariff: 'R1M / 900 VA',
      period: 'Desember 2026',
      usage: '142 kWh',
      amount: 192500,
      fine: 5000,
      adminFee: 2500,
      dueDate: '20 Desember 2026',
    },
    '523456789012': {
      id: '523456789012',
      name: 'Budi Santoso',
      address: 'Jl. Sudirman Kav. 12, Jakarta Selatan',
      tariff: 'R2 / 3500 VA',
      period: 'Desember 2026',
      usage: '485 kWh',
      amount: 824000,
      fine: 0,
      adminFee: 2500,
      dueDate: '20 Desember 2026',
    },
    '534567890123': {
      id: '534567890123',
      name: 'Dewi Lestari',
      address: 'Jl. Kaliurang KM 7, Yogyakarta',
      tariff: 'R1 / 2200 VA',
      period: 'Desember 2026',
      usage: '310 kWh',
      amount: 448000,
      fine: 15000,
      adminFee: 2500,
      dueDate: '20 Desember 2026',
    },
    '545678901234': {
      id: '545678901234',
      name: 'Rizky Pratama',
      address: 'Jl. Diponegoro No. 88, Surabaya',
      tariff: 'B1 / 1300 VA',
      period: 'Desember 2026',
      usage: '185 kWh',
      amount: 267500,
      fine: 0,
      adminFee: 2500,
      dueDate: '20 Desember 2026',
    },
  },

  pdam: {
    '1002003001': {
      id: '1002003001',
      name: 'Hendra Wijaya',
      address: 'PDAM Tirtawening — Kota Bandung',
      period: 'Desember 2026',
      usage: '24 m³',
      amount: 118000,
      fine: 0,
      adminFee: 2500,
      dueDate: '25 Desember 2026',
    },
    '1002003002': {
      id: '1002003002',
      name: 'Nurul Hidayah',
      address: 'PAM Jaya — Jakarta Timur',
      period: 'Desember 2026',
      usage: '31 m³',
      amount: 164500,
      fine: 10000,
      adminFee: 2500,
      dueDate: '25 Desember 2026',
    },
    '1002003003': {
      id: '1002003003',
      name: 'Andi Kurniawan',
      address: 'PDAM Surya Sembada — Surabaya',
      period: 'Desember 2026',
      usage: '18 m³',
      amount: 89000,
      fine: 0,
      adminFee: 2500,
      dueDate: '25 Desember 2026',
    },
  },

  internet: {
    '122100010001': {
      id: '122100010001',
      name: 'Fahmi Fahrozi',
      address: 'IndiHome Fiber 50 Mbps',
      period: 'Desember 2026',
      usage: 'Unlimited',
      amount: 375000,
      fine: 0,
      adminFee: 2500,
      dueDate: '20 Desember 2026',
    },
    '122100020002': {
      id: '122100020002',
      name: 'Clara Octavia',
      address: 'Biznet Home Internet 100 Mbps',
      period: 'Desember 2026',
      usage: 'Unlimited',
      amount: 425000,
      fine: 0,
      adminFee: 2500,
      dueDate: '22 Desember 2026',
    },
    '122100030003': {
      id: '122100030003',
      name: 'Dimas Anggara',
      address: 'MyRepublic Fast 75 Mbps',
      period: 'Desember 2026',
      usage: 'Unlimited',
      amount: 335000,
      fine: 15000,
      adminFee: 2500,
      dueDate: '20 Desember 2026',
    },
  },

  seminar: {
    'SEM2026WEB1': {
      id: 'SEM2026WEB1',
      name: 'Peserta Reguler — Web Dev Summit',
      address: 'National Web Engineering Conference 2026',
      period: '28 Desember 2026 (Online/Hybrid)',
      usage: '1 Tiket + E-Sertifikat',
      amount: 150000,
      fine: 0,
      adminFee: 2000,
      dueDate: '26 Desember 2026',
    },
    'TECHCONF2026': {
      id: 'TECHCONF2026',
      name: 'Tiket VIP — Indonesia Tech Fest',
      address: 'Jakarta Convention Center',
      period: '10 Januari 2027',
      usage: 'VIP Pass + Merchandise',
      amount: 350000,
      fine: 0,
      adminFee: 2500,
      dueDate: '05 Januari 2027',
    },
    'UIUXFEST26': {
      id: 'UIUXFEST26',
      name: 'Workshop Mobile-First UI/UX',
      address: 'Kampus Digital Nusantara',
      period: '30 Desember 2026',
      usage: '1 Seat Workshop',
      amount: 95000,
      fine: 0,
      adminFee: 2000,
      dueDate: '28 Desember 2026',
    },
  },
};

const billCategoryMeta = {
  pln: {
    title: 'Listrik PLN Pascabayar',
    label: 'ID Pelanggan / Nomor Meter PLN',
    placeholder: 'Contoh: 123456789012',
    hint: 'Masukkan 8–12 digit angka ID Pelanggan PLN.',
    alphanumeric: false,
    icon: 'fa-bolt',
    demos: ['123456789012', '512345678901', '523456789012', '534567890123', '545678901234'],
  },
  pdam: {
    title: 'Tagihan Air PDAM',
    label: 'Nomor Pelanggan PDAM',
    placeholder: 'Contoh: 1002003001',
    hint: 'Masukkan 8–12 digit angka Nomor Pelanggan PDAM.',
    alphanumeric: false,
    icon: 'fa-droplet',
    demos: ['1002003001', '1002003002', '1002003003'],
  },
  internet: {
    title: 'Internet & TV Kabel',
    label: 'Nomor Pelanggan Internet',
    placeholder: 'Contoh: 122100010001',
    hint: 'Masukkan 8–12 digit angka ID Pelanggan Internet.',
    alphanumeric: false,
    icon: 'fa-wifi',
    demos: ['122100010001', '122100020002', '122100030003'],
  },
  seminar: {
    title: 'Tiket Seminar / Event',
    label: 'Kode Referensi / Pendaftaran Seminar',
    placeholder: 'Contoh: SEM2026WEB1',
    hint: 'Masukkan 8–12 karakter huruf/angka kode booking seminar.',
    alphanumeric: true,
    icon: 'fa-ticket',
    demos: ['SEM2026WEB1', 'TECHCONF2026', 'UIUXFEST26'],
  },
};

/**
 * Data Simulasi Biaya Kuliah / SPP (Fitur Unggulan)
 */
const sppStudents = {
  '202310001001': {
    nim: '202310001001',
    name: 'Siti Rahmawati',
    prodi: 'S1 Teknik Informatika',
    semester: 'Ganjil 2025/2026',
    installments: [
      { id: 'SPP-1001-1', desc: 'SPP Semester Ganjil 2025/2026 - Cicilan ke-1', dueDate: '10 Agu 2025', amount: 1250000, status: 'paid' },
      { id: 'SPP-1001-2', desc: 'SPP Semester Ganjil 2025/2026 - Cicilan ke-2', dueDate: '10 Sep 2025', amount: 1250000, status: 'paid' },
      { id: 'SPP-1001-3', desc: 'SPP Semester Ganjil 2025/2026 - Cicilan ke-3', dueDate: '10 Okt 2025', amount: 1250000, status: 'unpaid' },
      { id: 'SPP-1001-4', desc: 'SPP Semester Ganjil 2025/2026 - Cicilan ke-4', dueDate: '10 Nov 2025', amount: 1250000, status: 'unpaid' },
      { id: 'SPP-1001-5', desc: 'Biaya Praktikum Laboratorium Komputer', dueDate: '25 Nov 2025', amount: 450000, status: 'unpaid' },
      { id: 'SPP-1001-6', desc: 'SPP Semester Ganjil 2025/2026 - Cicilan ke-5', dueDate: '10 Des 2025', amount: 1250000, status: 'unpaid' },
      { id: 'SPP-1001-7', desc: 'SPP Semester Ganjil 2025/2026 - Cicilan ke-6 (Akhir)', dueDate: '10 Jan 2026', amount: 1250000, status: 'unpaid' },
    ],
  },
  '202310001002': {
    nim: '202310001002',
    name: 'Budi Setiawan',
    prodi: 'S1 Sistem Informasi',
    semester: 'Ganjil 2025/2026',
    installments: [
      { id: 'SPP-1002-1', desc: 'SPP Semester Ganjil 2025/2026 - Cicilan ke-1', dueDate: '10 Agu 2025', amount: 1150000, status: 'paid' },
      { id: 'SPP-1002-2', desc: 'SPP Semester Ganjil 2025/2026 - Cicilan ke-2', dueDate: '10 Sep 2025', amount: 1150000, status: 'paid' },
      { id: 'SPP-1002-3', desc: 'SPP Semester Ganjil 2025/2026 - Cicilan ke-3', dueDate: '10 Okt 2025', amount: 1150000, status: 'paid' },
      { id: 'SPP-1002-4', desc: 'SPP Semester Ganjil 2025/2026 - Cicilan ke-4', dueDate: '10 Nov 2025', amount: 1150000, status: 'unpaid' },
      { id: 'SPP-1002-5', desc: 'SPP Semester Ganjil 2025/2026 - Cicilan ke-5', dueDate: '10 Des 2025', amount: 1150000, status: 'unpaid' },
      { id: 'SPP-1002-6', desc: 'Biaya Ujian Akhir Semester (UAS)', dueDate: '20 Des 2025', amount: 350000, status: 'unpaid' },
    ],
  },
  '202310001003': {
    nim: '202310001003',
    name: 'Fahmi Fahrozi',
    prodi: 'S1 Teknik Informatika',
    semester: 'Ganjil 2025/2026',
    installments: [
      { id: 'SPP-1003-1', desc: 'SPP Semester Ganjil 2025/2026 - Cicilan ke-1', dueDate: '10 Agu 2025', amount: 1300000, status: 'paid' },
      { id: 'SPP-1003-2', desc: 'SPP Semester Ganjil 2025/2026 - Cicilan ke-2', dueDate: '10 Sep 2025', amount: 1300000, status: 'unpaid' },
      { id: 'SPP-1003-3', desc: 'SPP Semester Ganjil 2025/2026 - Cicilan ke-3', dueDate: '10 Okt 2025', amount: 1300000, status: 'unpaid' },
      { id: 'SPP-1003-4', desc: 'SPP Semester Ganjil 2025/2026 - Cicilan ke-4', dueDate: '10 Nov 2025', amount: 1300000, status: 'unpaid' },
      { id: 'SPP-1003-5', desc: 'SPP Semester Ganjil 2025/2026 - Cicilan ke-5', dueDate: '10 Des 2025', amount: 1300000, status: 'unpaid' },
      { id: 'SPP-1003-6', desc: 'SPP Semester Ganjil 2025/2026 - Cicilan ke-6', dueDate: '10 Jan 2026', amount: 1300000, status: 'unpaid' },
      { id: 'SPP-1003-7', desc: 'Biaya Kemahasiswaan & Perpustakaan', dueDate: '15 Jan 2026', amount: 250000, status: 'unpaid' },
    ],
  },
};

const sppInvoiceCodes = {
  '986248962486438': {
    code: '986248962486438',
    studentName: 'Fahmi Fahrozi',
    nim: '202310001003',
    desc: 'Tagihan UTS',
    semester: 'Semester 20252',
    amount: 750000,
    dueDate: '25 Desember 2026',
    status: 'unpaid',
  },
  '986248962486439': {
    code: '986248962486439',
    studentName: 'Siti Rahmawati',
    nim: '202310001001',
    desc: 'Tagihan UAS',
    semester: 'Semester 20252',
    amount: 850000,
    dueDate: '10 Januari 2027',
    status: 'unpaid',
  },
  '986248962486440': {
    code: '986248962486440',
    studentName: 'Budi Setiawan',
    nim: '202310001002',
    desc: 'Tagihan Praktikum Jaringan',
    semester: 'Semester 20252',
    amount: 400000,
    dueDate: '30 Desember 2026',
    status: 'paid',
  },
};

/**
 * Provider Seluler, Prefix Mapping, Nominal Pulsa, & Paket Data
 */
const telecomProviders = [
  {
    id: 'telkomsel',
    name: 'Telkomsel',
    short: 'TSEL',
    color: 'text-red-600 dark:text-red-400',
    bg: 'bg-red-50 dark:bg-red-950/40',
    border: 'border-red-200 dark:border-red-900/60',
    prefixes: ['0811', '0812', '0813', '0821', '0822', '0823', '0851', '0852', '0853'],
  },
  {
    id: 'xl',
    name: 'XL Axiata',
    short: 'XL',
    color: 'text-blue-600 dark:text-blue-400',
    bg: 'bg-blue-50 dark:bg-blue-950/40',
    border: 'border-blue-200 dark:border-blue-900/60',
    prefixes: ['0817', '0818', '0819', '0859', '0877', '0878'],
  },
  {
    id: 'indosat',
    name: 'Indosat Ooredoo',
    short: 'IM3',
    color: 'text-amber-600 dark:text-amber-400',
    bg: 'bg-amber-50 dark:bg-amber-950/40',
    border: 'border-amber-200 dark:border-amber-900/60',
    prefixes: ['0814', '0815', '0816', '0855', '0856', '0857', '0858'],
  },
  {
    id: 'tri',
    name: 'Tri (3)',
    short: '3',
    color: 'text-purple-600 dark:text-purple-400',
    bg: 'bg-purple-50 dark:bg-purple-950/40',
    border: 'border-purple-200 dark:border-purple-900/60',
    prefixes: ['0895', '0896', '0897', '0898', '0899'],
  },
  {
    id: 'smartfren',
    name: 'Smartfren',
    short: 'SF',
    color: 'text-pink-600 dark:text-pink-400',
    bg: 'bg-pink-50 dark:bg-pink-950/40',
    border: 'border-pink-200 dark:border-pink-900/60',
    prefixes: ['0881', '0882', '0883', '0884', '0885', '0886', '0887', '0888', '0889'],
  },
  {
    id: 'axis',
    name: 'Axis',
    short: 'AXIS',
    color: 'text-fuchsia-600 dark:text-fuchsia-400',
    bg: 'bg-fuchsia-50 dark:bg-fuchsia-950/40',
    border: 'border-fuchsia-200 dark:border-fuchsia-900/60',
    prefixes: ['0831', '0832', '0833', '0838'],
  },
];

const pulsaNominals = [
  { value: 10000, price: 11500, label: 'Pulsa Rp10.000' },
  { value: 25000, price: 26000, label: 'Pulsa Rp25.000' },
  { value: 50000, price: 50500, label: 'Pulsa Rp50.000' },
  { value: 100000, price: 99500, label: 'Pulsa Rp100.000' },
  { value: 200000, price: 198500, label: 'Pulsa Rp200.000' },
];

const dataPackages = [
  { id: 'pkg-1', name: 'Combo Hemat 12 GB', quota: '12 GB • 30 Hari', price: 48000 },
  { id: 'pkg-2', name: 'Freedom Internet 25 GB', quota: '25 GB • 30 Hari', price: 75000 },
  { id: 'pkg-3', name: 'Super Kuota 50 GB', quota: '50 GB • 30 Hari', price: 115000 },
  { id: 'pkg-4', name: 'Unlimited Belajar & Kerja', quota: 'FUP 80 GB • 30 Hari', price: 145000 },
];

const bankList = [
  { code: 'BCA', name: 'Bank Central Asia (BCA)', prefix: '3901' },
  { code: 'BNI', name: 'Bank Negara Indonesia (BNI)', prefix: '8808' },
  { code: 'MANDIRI', name: 'Bank Mandiri', prefix: '8950' },
  { code: 'BRI', name: 'Bank Rakyat Indonesia (BRI)', prefix: '8881' },
];

const tellerLocations = [
  { name: 'Alfamart / Alfamidi Terdekat', address: 'Tunjukkan kode pembayaran ke kasir (Buka 24 Jam)' },
  { name: 'Indomaret / Ceriamart', address: 'Pembayaran via kasir seluruh cabang Indonesia' },
  { name: 'Kantor Pos Indonesia', address: 'Jl. Cilaki No. 73 / Loket PosPay terdekat' },
  { name: 'Teller Bank Mitra (BRI / BNI / Mandiri)', address: 'Loket pembayaran multi-biller jam operasional 08.00–15.00' },
];
