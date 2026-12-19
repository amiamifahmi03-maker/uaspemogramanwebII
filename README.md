# BayarKita — Aplikasi Web Pembayaran Tagihan Multi-Layanan & Pengisian Pulsa

**BayarKita** adalah aplikasi web frontend (*client-side SPA*) yang mensimulasikan pembayaran berbagai tagihan rutin masyarakat Indonesia, cicilan biaya kuliah/SPP, serta pengisian pulsa dan paket data. Aplikasi ini dirancang dengan pendekatan **Mobile-First** (khusus fokus NIM Genap dalam mempercantik tampilan mobile) dengan *bottom navigation bar*, tampilan modern bertema hijau/teal finansial, dan dukungan **Dark/Light Mode**.

---

## Cara Menjalankan Aplikasi

Aplikasi ini berjalan 100% di sisi klien tanpa memerlukan server backend atau instalasi dependensi.

1. Unduh atau *clone* folder proyek ini.
2. Buka file **`index.html`** langsung menggunakan browser modern (Google Chrome, Microsoft Edge, Firefox, atau Safari).
3. Untuk menguji tampilan mobile, buka **Chrome DevTools** (`F12` atau `Ctrl+Shift+I`) lalu aktifkan **Toggle Device Toolbar** (`Ctrl+Shift+M`).

---

## Fitur yang Diimplementasikan

### 1. Beranda / Dashboard
- Kartu **Saldo Simulasi BayarKita** dengan fitur sembunyikan/tampilkan saldo dan tombol **Isi Saldo Demo** (`+Rp 1.000.000`).
- **Promo Banner Carousel** interaktif.
- **Quick Access Layanan** (Listrik PLN, PDAM, Internet, Seminar, SPP Kuliah, Pulsa & Data).
- Ringkasan statistik pengeluaran dan daftar transaksi terbaru.

### 2. Bayar Tagihan Multi-Layanan
- Mendukung 4 kategori: **Listrik (PLN)**, **Air (PDAM)**, **Internet & TV**, serta **Seminar / Event**.
- Validasi input *real-time* & *on-submit* (8–12 digit angka; alphanumeric untuk Seminar).
- Menampilkan rincian pelanggan, periode, tagihan pokok, denda, biaya admin, jatuh tempo, dan status lunas/belum lunas.
- Mendukung **3 Metode Pembayaran Wajib**:
  1. **Virtual Account** (pilihan bank BCA, BNI, Mandiri, BRI + generate nomor VA unik + tombol salin).
  2. **QRIS** (QR Code dinamis via `qrcode.js` + *countdown timer* 5 menit).
  3. **Bayar di Teller / Kasir** (kode pembayaran unik + daftar lokasi gerai/kantor mitra).

### 3. Biaya Kuliah / SPP (Fitur Unggulan)
- **Cek via NIM** (validasi 12 digit angka): Menampilkan profil mahasiswa dan 6–7 item cicilan satu semester (tabel responsif di desktop & *card list* di mobile).
- Mahasiswa dapat mencentang **beberapa cicilan sekaligus** (atau klik *Pilih Semua Belum Lunas*), total tagihan terhitung otomatis, dan cicilan yang sudah lunas tidak dapat dipilih ulang.
- **Cek via No. Tagihan (Kode Tagihan)**: Contoh `986248962486438` menampilkan detail `986248962486438 | Tagihan UTS | Semester 20252 | Belum Lunas` dan dapat langsung dibayar.

### 4. Isi Pulsa & Paket Data
- Pilihan **6 Provider**: Telkomsel, XL Axiata, Indosat Ooredoo, Tri (3), Smartfren, dan Axis.
- **Deteksi Operator Otomatis** berdasarkan 4 digit prefix nomor HP (`0812...`, `0878...`, `0857...`, `0896...`, dll).
- Validasi nomor HP (diawali `08`, 10–13 digit).
- Pilihan nominal pulsa reguler (`Rp10.000` s/d `Rp200.000` + input custom) serta pilihan **Paket Data** populer.
- *Preview* pembelian sebelum memilih metode pembayaran.

### 5. Riwayat Transaksi, Struk & Fitur Tambahan
- Penyimpanan persisten di **`localStorage`** (saldo, histori transaksi, status tagihan/SPP lunas, profil, dan tema).
- Pencarian transaksi, filter per kategori, dan grafik proporsi pengeluaran menggunakan **Chart.js**.
- **Modal Bukti Pembayaran (Struk)** dengan tombol **Cetak Struk** (`window.print()` + `@media print`) dan **Unduh PDF** (`jsPDF`).
- Fitur hapus seluruh riwayat transaksi dan reset data demo.
- **Dark / Light Mode Toggle**, **Modal Profil**, dan **Modal Bantuan / FAQ**.

---

## Data Demo untuk Pengujian

Di setiap form tersedia tombol **chip demo** agar Anda dapat langsung mengisi data sekali klik, atau masukkan manual:

- **PLN**: `123456789012`, `512345678901`, `523456789012`, `534567890123`, `545678901234`
- **PDAM**: `1002003001`, `1002003002`, `1002003003`
- **Internet**: `122100010001`, `122100020002`, `122100030003`
- **Seminar**: `SEM2026WEB1`, `TECHCONF2026`, `UIUXFEST26`
- **SPP via NIM**: `202310001001`, `202310001002`, `202310001003`
- **SPP via Kode Tagihan**: `986248962486438`, `986248962486439`, `986248962486440`
- **Nomor HP**: `081234567890` (Telkomsel), `087812345678` (XL), `085712345678` (Indosat), `089612345678` (Tri)

---

## Struktur Proyek

```text
├── index.html          # Struktur utama SPA (Semantic HTML5 & Tailwind CDN)
├── css/
│   └── style.css       # Styling mobile-first, animasi, & @media print struk
├── js/
│   ├── data.js         # Data simulasi tagihan, SPP, provider, & paket data
│   ├── utils.js        # Formatter Rupiah, validator form, & toast notification
│   ├── storage.js      # Manajemen state client-side via localStorage
│   ├── payment.js      # Modul 3 metode pembayaran (VA, QRIS, Teller) & Struk/PDF
│   └── app.js          # Controller utama, navigasi SPA, & event handlers
└── README.md           # Dokumentasi proyek
```
