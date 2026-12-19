/**
 * utils.js — Fungsi Utilitas & Validasi untuk BayarKita
 */

/**
 * Format angka menjadi format mata uang Rupiah (contoh: Rp 125.000)
 * @param {number} amount
 * @returns {string}
 */
function formatRupiah(amount) {
  const num = Number(amount) || 0;
  return 'Rp ' + num.toLocaleString('id-ID');
}

/**
 * Format ISO date string menjadi tanggal & waktu lokal Indonesia
 * @param {string} isoString
 * @returns {string}
 */
function formatDateTime(isoString) {
  const d = new Date(isoString);
  return d.toLocaleString('id-ID', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

/**
 * Generate ID Transaksi unik (simulasi)
 * @returns {string}
 */
function generateTrxId() {
  const now = new Date();
  const y = now.getFullYear().toString().slice(-2);
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  const rand = Math.floor(100000 + Math.random() * 900000);
  return `BK-${y}${m}${d}-${rand}`;
}

/**
 * Generate nomor Virtual Account unik berdasarkan kode bank & ID pelanggan
 * @param {string} prefix
 * @param {string} customerId
 * @returns {string}
 */
function generateVANumber(prefix, customerId) {
  const cleanId = String(customerId).replace(/\D/g, '').slice(-8).padStart(8, '0');
  const suffix = Math.floor(10 + Math.random() * 89);
  return `${prefix}${cleanId}${suffix}`;
}

/**
 * Generate kode pembayaran untuk Teller / Kasir
 * @returns {string}
 */
function generateTellerCode() {
  const p1 = Math.floor(1000 + Math.random() * 9000);
  const p2 = Math.floor(1000 + Math.random() * 9000);
  const p3 = Math.floor(1000 + Math.random() * 9000);
  return `BYR-${p1}-${p2}-${p3}`;
}

/**
 * Tampilkan notifikasi Toast (success, error, info, warning)
 * @param {string} message
 * @param {'success'|'error'|'info'|'warning'} type
 */
function showToast(message, type = 'info') {
  const container = document.getElementById('toast-container');
  if (!container) return;

  const styles = {
    success: {
      bg: 'bg-emerald-600 text-white',
      icon: 'fa-circle-check',
    },
    error: {
      bg: 'bg-rose-600 text-white',
      icon: 'fa-circle-exclamation',
    },
    warning: {
      bg: 'bg-amber-500 text-slate-950',
      icon: 'fa-triangle-exclamation',
    },
    info: {
      bg: 'bg-slate-800 dark:bg-slate-700 text-white',
      icon: 'fa-circle-info',
    },
  };

  const cfg = styles[type] || styles.info;
  const toast = document.createElement('div');
  toast.className = `toast-item flex items-center gap-2.5 px-4 py-3 rounded-xl shadow-lg text-xs sm:text-sm font-semibold ${cfg.bg}`;
  toast.innerHTML = `
    <i class="fa-solid ${cfg.icon} text-base shrink-0"></i>
    <span class="flex-1">${escapeHtml(message)}</span>
    <button type="button" aria-label="Tutup notifikasi" class="opacity-75 hover:opacity-100 ml-1">
      <i class="fa-solid fa-xmark"></i>
    </button>
  `;

  toast.querySelector('button').addEventListener('click', () => toast.remove());
  container.appendChild(toast);

  setTimeout(() => {
    toast.style.opacity = '0';
    toast.style.transform = 'translateY(-6px)';
    toast.style.transition = 'all 0.2s ease';
    setTimeout(() => toast.remove(), 220);
  }, 3500);
}

/**
 * Escape karakter HTML untuk mencegah XSS saat merender string dinamis
 * @param {string} str
 * @returns {string}
 */
function escapeHtml(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

/**
 * Atur status loading pada tombol dengan spinner
 * @param {HTMLButtonElement} btn
 * @param {boolean} isLoading
 * @param {string} loadingText
 */
function setButtonLoading(btn, isLoading, loadingText = 'Memproses...') {
  if (!btn) return;
  if (isLoading) {
    btn.dataset.origHtml = btn.innerHTML;
    btn.disabled = true;
    btn.innerHTML = `<i class="fa-solid fa-circle-notch fa-spin"></i> <span>${escapeHtml(loadingText)}</span>`;
  } else {
    btn.disabled = false;
    if (btn.dataset.origHtml) {
      btn.innerHTML = btn.dataset.origHtml;
      delete btn.dataset.origHtml;
    }
  }
}

/**
 * Validasi nomor pelanggan tagihan umum (8-12 karakter)
 * @param {string} value
 * @param {boolean} alphanumeric
 * @returns {{valid: boolean, message: string}}
 */
function validateBillId(value, alphanumeric = false) {
  const trimmed = value.trim();
  if (!trimmed) {
    return { valid: false, message: 'Nomor pelanggan wajib diisi.' };
  }
  if (alphanumeric) {
    if (!/^[A-Za-z0-9]{8,12}$/.test(trimmed)) {
      return { valid: false, message: 'Kode harus 8–12 karakter huruf atau angka (tanpa spasi).' };
    }
  } else {
    if (!/^\d{8,12}$/.test(trimmed)) {
      return { valid: false, message: 'Nomor pelanggan harus berupa 8–12 digit angka.' };
    }
  }
  return { valid: true, message: '' };
}

/**
 * Validasi NIM mahasiswa (12 digit angka)
 * @param {string} nim
 * @returns {{valid: boolean, message: string}}
 */
function validateNim(nim) {
  const trimmed = nim.trim();
  if (!trimmed) {
    return { valid: false, message: 'NIM wajib diisi.' };
  }
  if (!/^\d{12}$/.test(trimmed)) {
    return { valid: false, message: 'Format NIM harus tepat 12 digit angka (contoh: 202310001001).' };
  }
  return { valid: true, message: '' };
}

/**
 * Validasi Nomor HP Indonesia (mulai 08, 10-13 digit angka)
 * @param {string} phone
 * @returns {{valid: boolean, message: string}}
 */
function validatePhone(phone) {
  const trimmed = phone.trim();
  if (!trimmed) {
    return { valid: false, message: 'Nomor HP wajib diisi.' };
  }
  if (!/^08\d{8,11}$/.test(trimmed)) {
    return { valid: false, message: 'Nomor HP harus diawali 08 dan terdiri dari 10–13 digit angka.' };
  }
  return { valid: true, message: '' };
}

/**
 * Deteksi otomatis provider seluler berdasarkan 4 digit awal nomor HP
 * @param {string} phone
 * @returns {object|null}
 */
function detectProviderByPhone(phone) {
  const clean = phone.trim();
  if (clean.length < 4) return null;
  const prefix = clean.slice(0, 4);
  return telecomProviders.find((p) => p.prefixes.includes(prefix)) || null;
}

/**
 * Salin teks ke clipboard dengan feedback toast
 * @param {string} text
 */
function copyToClipboard(text) {
  if (navigator.clipboard && navigator.clipboard.writeText) {
    navigator.clipboard.writeText(text).then(() => {
      showToast(`Berhasil disalin: ${text}`, 'success');
    }).catch(() => {
      showToast('Gagal menyalin teks.', 'error');
    });
  } else {
    showToast(`Kode: ${text}`, 'info');
  }
}
