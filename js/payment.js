/**
 * payment.js — Komponen Pembayaran 3 Metode (VA, QRIS, Teller) & Struk/PDF
 */

const PaymentModule = (() => {
  let activeQrisTimer = null;
  let lastReceiptData = null;

  function clearQrisTimer() {
    if (activeQrisTimer) {
      clearInterval(activeQrisTimer);
      activeQrisTimer = null;
    }
  }

  /**
   * Render antarmuka pemilihan 3 metode pembayaran ke dalam container target
   * @param {HTMLElement} container
   * @param {object} payload { category, categoryLabel, targetId, targetName, description, amount, adminFee, total, onSuccess }
   */
  function renderPaymentBox(container, payload) {
    if (!container) return;
    clearQrisTimer();

    let selectedMethod = null; // 'va' | 'qris' | 'teller'
    let selectedBank = bankList[0];
    let currentVaNumber = generateVANumber(selectedBank.prefix, payload.targetId);
    const tellerCode = generateTellerCode();

    container.classList.remove('hidden');
    container.innerHTML = `
      <div class="flex items-center justify-between gap-2">
        <h3 class="text-sm sm:text-base font-extrabold text-slate-900 dark:text-white">Pilih Metode Pembayaran</h3>
        <span class="text-xs font-mono font-bold text-brand-600 dark:text-brand-400">${formatRupiah(payload.total)}</span>
      </div>

      <!-- 3 Metode Pembayaran Wajib -->
      <div class="grid grid-cols-1 sm:grid-cols-3 gap-2.5" role="radiogroup" aria-label="Metode Pembayaran">
        <button type="button" data-method="va" class="pay-method-btn p-3 rounded-xl border-2 border-slate-200 dark:border-slate-700 text-left hover:border-brand-400 transition-all">
          <div class="flex items-center gap-2">
            <div class="w-8 h-8 rounded-lg bg-sky-100 dark:bg-sky-900/50 text-sky-600 dark:text-sky-400 flex items-center justify-center shrink-0">
              <i class="fa-solid fa-building-columns"></i>
            </div>
            <div>
              <p class="text-xs font-bold text-slate-900 dark:text-white">Virtual Account</p>
              <p class="text-[11px] text-slate-500 dark:text-slate-400">BCA, BNI, Mandiri, BRI</p>
            </div>
          </div>
        </button>

        <button type="button" data-method="qris" class="pay-method-btn p-3 rounded-xl border-2 border-slate-200 dark:border-slate-700 text-left hover:border-brand-400 transition-all">
          <div class="flex items-center gap-2">
            <div class="w-8 h-8 rounded-lg bg-emerald-100 dark:bg-emerald-900/50 text-emerald-600 dark:text-emerald-400 flex items-center justify-center shrink-0">
              <i class="fa-solid fa-qrcode"></i>
            </div>
            <div>
              <p class="text-xs font-bold text-slate-900 dark:text-white">QRIS</p>
              <p class="text-[11px] text-slate-500 dark:text-slate-400">Scan semua e-wallet</p>
            </div>
          </div>
        </button>

        <button type="button" data-method="teller" class="pay-method-btn p-3 rounded-xl border-2 border-slate-200 dark:border-slate-700 text-left hover:border-brand-400 transition-all">
          <div class="flex items-center gap-2">
            <div class="w-8 h-8 rounded-lg bg-amber-100 dark:bg-amber-900/50 text-amber-600 dark:text-amber-400 flex items-center justify-center shrink-0">
              <i class="fa-solid fa-store"></i>
            </div>
            <div>
              <p class="text-xs font-bold text-slate-900 dark:text-white">Teller / Kasir</p>
              <p class="text-[11px] text-slate-500 dark:text-slate-400">Gerai &amp; Kantor Pos</p>
            </div>
          </div>
        </button>
      </div>

      <!-- Detail Instruksi Metode Terpilih -->
      <div class="pay-detail-area hidden rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 p-4 text-xs sm:text-sm"></div>

      <p class="pay-method-error hidden text-xs text-rose-600 dark:text-rose-400 font-semibold" role="alert">
        <i class="fa-solid fa-circle-exclamation mr-1"></i> Silakan pilih salah satu metode pembayaran terlebih dahulu.
      </p>

      <button type="button" class="btn-pay-now btn-primary w-full py-3 text-sm">
        <i class="fa-solid fa-lock"></i> Bayar Sekarang (${formatRupiah(payload.total)})
      </button>
    `;

    const methodBtns = container.querySelectorAll('.pay-method-btn');
    const detailArea = container.querySelector('.pay-detail-area');
    const errorEl = container.querySelector('.pay-method-error');
    const payNowBtn = container.querySelector('.btn-pay-now');

    function renderMethodDetail(method) {
      clearQrisTimer();
      detailArea.classList.remove('hidden');

      if (method === 'va') {
        detailArea.innerHTML = `
          <div class="space-y-3">
            <div>
              <label class="block text-xs font-bold text-slate-600 dark:text-slate-300 mb-1.5">Pilih Bank Virtual Account</label>
              <div class="grid grid-cols-2 sm:grid-cols-4 gap-2">
                ${bankList.map((b) => `
                  <button type="button" data-bank="${b.code}" class="va-bank-btn px-2.5 py-2 rounded-lg border text-xs font-bold transition-all ${b.code === selectedBank.code ? 'border-brand-600 bg-brand-50 text-brand-700 dark:bg-brand-900/40 dark:text-brand-300' : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-300'}">
                    ${b.code}
                  </button>
                `).join('')}
              </div>
            </div>
            <div class="p-3 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 flex items-center justify-between gap-2">
              <div>
                <p class="text-[11px] text-slate-500 dark:text-slate-400">Nomor Virtual Account (${selectedBank.name})</p>
                <p class="font-mono text-base sm:text-lg font-extrabold text-slate-900 dark:text-white tracking-wider mt-0.5" id="va-number-text">${currentVaNumber}</p>
              </div>
              <button type="button" class="btn-copy-va px-3 py-1.5 rounded-lg bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 text-xs font-bold text-slate-700 dark:text-slate-200">
                <i class="fa-regular fa-copy mr-1"></i> Salin
              </button>
            </div>
            <ol class="list-decimal list-inside space-y-1 text-xs text-slate-600 dark:text-slate-400">
              <li>Buka aplikasi Mobile Banking / ATM <strong>${selectedBank.code}</strong>.</li>
              <li>Pilih menu <strong>Transfer &rarr; Virtual Account</strong>.</li>
              <li>Masukkan nomor VA di atas dan pastikan nominal sesuai (<strong>${formatRupiah(payload.total)}</strong>).</li>
              <li>Klik tombol <strong>Bayar Sekarang</strong> di bawah untuk simulasi konfirmasi.</li>
            </ol>
          </div>
        `;

        detailArea.querySelectorAll('.va-bank-btn').forEach((btn) => {
          btn.addEventListener('click', () => {
            selectedBank = bankList.find((b) => b.code === btn.dataset.bank) || bankList[0];
            currentVaNumber = generateVANumber(selectedBank.prefix, payload.targetId);
            renderMethodDetail('va');
          });
        });

        detailArea.querySelector('.btn-copy-va').addEventListener('click', () => {
          copyToClipboard(currentVaNumber);
        });
      } else if (method === 'qris') {
        let secondsLeft = 300; // 5 menit
        detailArea.innerHTML = `
          <div class="flex flex-col sm:flex-row items-center gap-4">
            <div class="p-3 bg-white rounded-2xl border border-slate-200 shadow-sm shrink-0">
              <div class="qris-canvas-box w-36 h-36 flex items-center justify-center"></div>
            </div>
            <div class="flex-1 text-center sm:text-left space-y-2">
              <div class="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-amber-100 dark:bg-amber-900/50 text-amber-800 dark:text-amber-300 text-xs font-bold">
                <i class="fa-regular fa-clock"></i>
                <span>Berlaku: <span class="qris-countdown font-mono">05:00</span></span>
              </div>
              <p class="font-bold text-slate-900 dark:text-white">Scan QRIS BayarKita</p>
              <p class="text-xs text-slate-600 dark:text-slate-400">Mendukung GoPay, OVO, DANA, ShopeePay, LinkAja, dan seluruh Mobile Banking berlogo QRIS.</p>
              <p class="text-xs font-mono text-slate-500">NMID: ID1020260088123 • ${formatRupiah(payload.total)}</p>
            </div>
          </div>
        `;

        const qrTarget = detailArea.querySelector('.qris-canvas-box');
        const qrPayload = `BAYARKITA|QRIS|${payload.category}|${payload.targetId}|${payload.total}|${Date.now()}`;
        if (typeof QRCode !== 'undefined') {
          new QRCode(qrTarget, {
            text: qrPayload,
            width: 136,
            height: 136,
            colorDark: '#0f172a',
            colorLight: '#ffffff',
            correctLevel: QRCode.CorrectLevel.M,
          });
        } else {
          qrTarget.innerHTML = `<div class="text-center text-xs text-slate-500"><i class="fa-solid fa-qrcode text-5xl mb-1"></i><p>QRIS Simulasi</p></div>`;
        }

        const timerEl = detailArea.querySelector('.qris-countdown');
        activeQrisTimer = setInterval(() => {
          secondsLeft -= 1;
          if (secondsLeft <= 0) {
            clearQrisTimer();
            timerEl.textContent = '00:00';
            showToast('Waktu QRIS habis, silakan muat ulang metode QRIS.', 'warning');
            return;
          }
          const m = String(Math.floor(secondsLeft / 60)).padStart(2, '0');
          const s = String(secondsLeft % 60).padStart(2, '0');
          timerEl.textContent = `${m}:${s}`;
        }, 1000);
      } else if (method === 'teller') {
        detailArea.innerHTML = `
          <div class="space-y-3">
            <div class="p-3 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 flex items-center justify-between gap-2">
              <div>
                <p class="text-[11px] text-slate-500 dark:text-slate-400">Kode Pembayaran Kasir / Teller</p>
                <p class="font-mono text-base sm:text-lg font-extrabold text-slate-900 dark:text-white tracking-wider mt-0.5">${tellerCode}</p>
              </div>
              <button type="button" class="btn-copy-teller px-3 py-1.5 rounded-lg bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 text-xs font-bold text-slate-700 dark:text-slate-200">
                <i class="fa-regular fa-copy mr-1"></i> Salin
              </button>
            </div>
            <div>
              <p class="text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">Lokasi Pembayaran Terdekat (Simulasi):</p>
              <ul class="space-y-1.5">
                ${tellerLocations.map((loc) => `
                  <li class="flex items-start gap-2 text-xs text-slate-600 dark:text-slate-400">
                    <i class="fa-solid fa-location-dot text-brand-600 mt-0.5 shrink-0"></i>
                    <span><strong class="text-slate-800 dark:text-slate-200">${loc.name}</strong> — ${loc.address}</span>
                  </li>
                `).join('')}
              </ul>
            </div>
          </div>
        `;
        detailArea.querySelector('.btn-copy-teller').addEventListener('click', () => {
          copyToClipboard(tellerCode);
        });
      }
    }

    methodBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        selectedMethod = btn.dataset.method;
        errorEl.classList.add('hidden');
        methodBtns.forEach((b) => {
          b.classList.remove('border-brand-600', 'bg-brand-50/50', 'dark:bg-brand-950/30');
          b.classList.add('border-slate-200', 'dark:border-slate-700');
        });
        btn.classList.remove('border-slate-200', 'dark:border-slate-700');
        btn.classList.add('border-brand-600', 'bg-brand-50/50', 'dark:bg-brand-950/30');
        renderMethodDetail(selectedMethod);
      });
    });

    payNowBtn.addEventListener('click', () => {
      if (!selectedMethod) {
        errorEl.classList.remove('hidden');
        showToast('Pilih metode pembayaran terlebih dahulu!', 'error');
        return;
      }

      const currentBalance = Storage.getBalance();
      if (currentBalance < payload.total) {
        showToast('Saldo simulasi tidak mencukupi! Klik "Isi Saldo Demo" di Beranda.', 'error');
        return;
      }

      setButtonLoading(payNowBtn, true, 'Memproses pembayaran...');

      // Simulasi proses pembayaran (1100ms)
      setTimeout(() => {
        clearQrisTimer();
        setButtonLoading(payNowBtn, false);

        const methodLabelMap = {
          va: `Virtual Account ${selectedBank.code}`,
          qris: 'QRIS Instan',
          teller: 'Teller / Kasir',
        };

        const trx = {
          id: generateTrxId(),
          date: new Date().toISOString(),
          category: payload.category,
          categoryLabel: payload.categoryLabel,
          targetId: payload.targetId,
          targetName: payload.targetName,
          description: payload.description,
          method: selectedMethod,
          methodLabel: methodLabelMap[selectedMethod],
          amount: payload.amount,
          adminFee: payload.adminFee || 0,
          total: payload.total,
          status: 'Berhasil',
        };

        Storage.deductBalance(payload.total);
        Storage.addTransaction(trx);

        if (typeof payload.onSuccess === 'function') {
          payload.onSuccess(trx);
        }

        if (typeof window.refreshGlobalUI === 'function') {
          window.refreshGlobalUI();
        }

        showToast('Pembayaran berhasil diproses!', 'success');
        openReceiptModal(trx);
      }, 1100);
    });
  }

  /**
   * Tampilkan Modal Struk / Bukti Pembayaran
   * @param {object} trx
   */
  function openReceiptModal(trx) {
    lastReceiptData = trx;
    const modal = document.getElementById('modal-receipt');
    if (!modal) return;

    document.getElementById('rcp-amount').textContent = formatRupiah(trx.total);
    document.getElementById('rcp-date').textContent = formatDateTime(trx.date);

    const detailsEl = document.getElementById('rcp-details');
    detailsEl.innerHTML = `
      <div class="flex justify-between gap-2">
        <span class="text-slate-500 dark:text-slate-400">ID Transaksi</span>
        <span class="font-mono font-bold text-slate-900 dark:text-white">${escapeHtml(trx.id)}</span>
      </div>
      <div class="flex justify-between gap-2">
        <span class="text-slate-500 dark:text-slate-400">Layanan</span>
        <span class="font-semibold text-slate-900 dark:text-white text-right">${escapeHtml(trx.categoryLabel)}</span>
      </div>
      <div class="flex justify-between gap-2">
        <span class="text-slate-500 dark:text-slate-400">No. Pelanggan / Tujuan</span>
        <span class="font-mono font-semibold text-slate-900 dark:text-white">${escapeHtml(trx.targetId)}</span>
      </div>
      <div class="flex justify-between gap-2">
        <span class="text-slate-500 dark:text-slate-400">Nama</span>
        <span class="font-semibold text-slate-900 dark:text-white text-right">${escapeHtml(trx.targetName)}</span>
      </div>
      <div class="flex justify-between gap-2">
        <span class="text-slate-500 dark:text-slate-400">Keterangan</span>
        <span class="text-slate-700 dark:text-slate-300 text-right max-w-[60%]">${escapeHtml(trx.description)}</span>
      </div>
      <div class="flex justify-between gap-2">
        <span class="text-slate-500 dark:text-slate-400">Metode Bayar</span>
        <span class="font-semibold text-slate-900 dark:text-white">${escapeHtml(trx.methodLabel)}</span>
      </div>
      <div class="flex justify-between gap-2">
        <span class="text-slate-500 dark:text-slate-400">Nominal</span>
        <span class="font-mono text-slate-700 dark:text-slate-300">${formatRupiah(trx.amount)}</span>
      </div>
      <div class="flex justify-between gap-2">
        <span class="text-slate-500 dark:text-slate-400">Biaya Admin</span>
        <span class="font-mono text-slate-700 dark:text-slate-300">${formatRupiah(trx.adminFee)}</span>
      </div>
      <div class="flex justify-between gap-2 pt-2 border-t border-slate-200 dark:border-slate-700 font-extrabold text-sm">
        <span>Total Dibayar</span>
        <span class="font-mono text-brand-600 dark:text-brand-400">${formatRupiah(trx.total)}</span>
      </div>
    `;

    modal.classList.remove('hidden');
  }

  /**
   * Generate PDF Struk menggunakan jsPDF CDN
   */
  function downloadReceiptPDF() {
    if (!lastReceiptData) return;
    if (!window.jspdf || !window.jspdf.jsPDF) {
      showToast('Library PDF sedang dimuat atau tidak tersedia. Gunakan Cetak Struk.', 'warning');
      return;
    }

    const { jsPDF } = window.jspdf;
    const doc = new jsPDF({ unit: 'mm', format: [105, 165] });
    const trx = lastReceiptData;

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(14);
    doc.setTextColor(5, 150, 105);
    doc.text('BayarKita', 52.5, 14, { align: 'center' });

    doc.setFontSize(9);
    doc.setTextColor(100, 116, 139);
    doc.text('BUKTI PEMBAYARAN SIMULASI', 52.5, 20, { align: 'center' });

    doc.setDrawColor(203, 213, 225);
    doc.line(10, 24, 95, 24);

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(13);
    doc.setTextColor(15, 23, 42);
    doc.text(formatRupiah(trx.total), 52.5, 32, { align: 'center' });

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8);
    doc.setTextColor(100, 116, 139);
    doc.text(formatDateTime(trx.date), 52.5, 37, { align: 'center' });

    let y = 46;
    const rows = [
      ['ID Transaksi', trx.id],
      ['Layanan', trx.categoryLabel],
      ['No. Tujuan', trx.targetId],
      ['Nama', trx.targetName],
      ['Metode', trx.methodLabel],
      ['Nominal', formatRupiah(trx.amount)],
      ['Biaya Admin', formatRupiah(trx.adminFee)],
      ['Total', formatRupiah(trx.total)],
      ['Status', 'BERHASIL'],
    ];

    rows.forEach(([label, val]) => {
      doc.setFont('helvetica', 'normal');
      doc.setTextColor(100, 116, 139);
      doc.text(label, 10, y);

      doc.setFont('helvetica', 'bold');
      doc.setTextColor(15, 23, 42);
      doc.text(String(val).slice(0, 32), 95, y, { align: 'right' });
      y += 7;
    });

    doc.line(10, y + 2, 95, y + 2);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(7.5);
    doc.setTextColor(148, 163, 184);
    doc.text('Terima kasih telah menggunakan BayarKita.', 52.5, y + 9, { align: 'center' });

    doc.save(`Struk-${trx.id}.pdf`);
    showToast('Struk PDF berhasil diunduh!', 'success');
  }

  return {
    renderPaymentBox,
    openReceiptModal,
    downloadReceiptPDF,
    clearQrisTimer,
  };
})();
