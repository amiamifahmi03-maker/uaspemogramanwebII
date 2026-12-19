/**
 * app.js — Logika Utama Aplikasi SPA BayarKita
 */

document.addEventListener('DOMContentLoaded', () => {
  // ==================== STATE GLOBAL ====================
  let isBalanceHidden = false;
  let currentView = 'beranda';
  let currentBillCat = 'pln';
  let currentSppStudent = null;
  let selectedSppIds = new Set();
  let selectedProviderId = 'telkomsel';
  let currentPulsaType = 'pulsa'; // 'pulsa' | 'data'
  let selectedPulsaValue = 25000;
  let selectedPulsaPrice = 26000;
  let selectedDataPkg = dataPackages[0];
  let spendingChartInstance = null;

  // ==================== INISIALISASI TEMA ====================
  function applyTheme(theme) {
    if (theme === 'dark') {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
    Storage.setTheme(theme);
    if (currentView === 'riwayat') {
      renderSpendingChart();
    }
  }

  applyTheme(Storage.getTheme());

  document.getElementById('btn-theme-toggle').addEventListener('click', () => {
    const next = document.documentElement.classList.contains('dark') ? 'light' : 'dark';
    applyTheme(next);
    showToast(`Mode ${next === 'dark' ? 'Gelap' : 'Terang'} diaktifkan`, 'info');
  });

  // ==================== NAVIGASI SPA ====================
  function navigateTo(viewName) {
    currentView = viewName;
    PaymentModule.clearQrisTimer();

    document.querySelectorAll('.view-section').forEach((sec) => {
      sec.classList.add('hidden');
      sec.classList.remove('active');
    });

    const target = document.getElementById(`view-${viewName}`);
    if (target) {
      target.classList.remove('hidden');
      target.classList.add('active');
    }

    document.querySelectorAll('[data-nav]').forEach((btn) => {
      if (btn.classList.contains('nav-link-desktop') || btn.classList.contains('nav-link-mobile')) {
        btn.classList.toggle('active', btn.dataset.nav === viewName);
      }
    });

    window.scrollTo({ top: 0, behavior: 'smooth' });

    if (viewName === 'riwayat') {
      renderHistory();
    } else if (viewName === 'beranda') {
      renderDashboard();
    }
  }

  document.querySelectorAll('[data-nav]').forEach((el) => {
    el.addEventListener('click', (e) => {
      e.preventDefault();
      navigateTo(el.dataset.nav);
    });
  });

  // Quick access dari Beranda langsung ke kategori Tagihan Umum
  document.querySelectorAll('[data-quick]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const cat = btn.dataset.quick;
      navigateTo('tagihan');
      selectBillCategory(cat);
    });
  });

  // ==================== GLOBAL UI REFRESH ====================
  function renderBalance() {
    const el = document.getElementById('dashboard-balance');
    if (!el) return;
    const bal = Storage.getBalance();
    el.textContent = isBalanceHidden ? 'Rp ••••••••' : formatRupiah(bal);
  }

  function renderUserHeader() {
    const user = Storage.getUser();
    const initials = user.name
      .split(' ')
      .map((w) => w[0])
      .join('')
      .toUpperCase()
      .slice(0, 2);
    document.getElementById('header-avatar').textContent = initials || 'BK';
    document.getElementById('header-username').textContent = user.name;
  }

  window.refreshGlobalUI = () => {
    renderBalance();
    renderUserHeader();
    renderDashboard();
    if (currentView === 'riwayat') renderHistory();
  };

  // ==================== BERANDA / DASHBOARD ====================
  function renderDashboard() {
    renderBalance();
    const trxs = Storage.getTransactions();

    document.getElementById('stat-total-count').textContent = trxs.length;
    const totalSpent = trxs.reduce((sum, t) => sum + (Number(t.total) || 0), 0);
    document.getElementById('stat-total-spent').textContent = formatRupiah(totalSpent);

    const recentList = document.getElementById('dashboard-recent-list');
    if (trxs.length === 0) {
      recentList.innerHTML = `
        <div class="text-center py-6 text-xs text-slate-400">
          <i class="fa-regular fa-folder-open text-2xl mb-2 block"></i>
          Belum ada transaksi. Yuk coba bayar tagihan atau isi pulsa!
        </div>
      `;
      return;
    }

    recentList.innerHTML = trxs
      .slice(0, 4)
      .map(
        (t) => `
        <div class="flex items-center justify-between gap-3 p-2.5 rounded-xl hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors border border-transparent hover:border-slate-200 dark:hover:border-slate-800">
          <div class="flex items-center gap-3 min-w-0">
            <div class="w-9 h-9 rounded-xl bg-brand-100 dark:bg-brand-900/40 text-brand-600 dark:text-brand-400 flex items-center justify-center shrink-0">
              <i class="fa-solid fa-check text-sm"></i>
            </div>
            <div class="min-w-0">
              <p class="text-xs sm:text-sm font-bold text-slate-900 dark:text-white truncate">${escapeHtml(t.categoryLabel)}</p>
              <p class="text-[11px] text-slate-500 dark:text-slate-400 truncate">${escapeHtml(t.targetName)} • ${formatDateTime(t.date)}</p>
            </div>
          </div>
          <span class="font-mono text-xs sm:text-sm font-bold text-slate-900 dark:text-white shrink-0">${formatRupiah(t.total)}</span>
        </div>
      `
      )
      .join('');
  }

  document.getElementById('btn-toggle-balance').addEventListener('click', () => {
    isBalanceHidden = !isBalanceHidden;
    const icon = document.querySelector('#btn-toggle-balance i');
    icon.className = isBalanceHidden ? 'fa-regular fa-eye-slash' : 'fa-regular fa-eye';
    renderBalance();
  });

  document.getElementById('btn-topup-saldo').addEventListener('click', () => {
    Storage.addBalance(1000000);
    renderBalance();
    showToast('Saldo simulasi berhasil ditambah Rp 1.000.000!', 'success');
  });

  // Promo Slider
  let promoIdx = 0;
  const promoSlides = document.querySelectorAll('.promo-slide');
  const promoDots = document.querySelectorAll('#promo-dots button');

  function showPromoSlide(idx) {
    promoIdx = idx;
    promoSlides.forEach((s, i) => {
      s.classList.toggle('hidden', i !== idx);
      s.classList.toggle('flex', i === idx);
    });
    promoDots.forEach((d, i) => {
      d.className =
        i === idx
          ? 'w-6 h-1.5 rounded-full bg-brand-600 transition-all'
          : 'w-2 h-1.5 rounded-full bg-slate-300 dark:bg-slate-700 transition-all';
    });
  }

  promoDots.forEach((dot) => {
    dot.addEventListener('click', () => showPromoSlide(Number(dot.dataset.slide)));
  });

  setInterval(() => {
    if (currentView === 'beranda') {
      showPromoSlide((promoIdx + 1) % promoSlides.length);
    }
  }, 5500);

  // ==================== SECTION 2: BAYAR TAGIHAN UMUM ====================
  const inputBillId = document.getElementById('input-bill-id');
  const errorBillId = document.getElementById('error-bill-id');
  const btnClearBillId = document.getElementById('btn-clear-bill-id');

  function selectBillCategory(cat) {
    currentBillCat = cat;
    const meta = billCategoryMeta[cat];

    document.querySelectorAll('.bill-cat-tab').forEach((t) => {
      t.classList.toggle('active', t.dataset.billCat === cat);
    });

    document.getElementById('label-bill-id').textContent = meta.label;
    inputBillId.placeholder = meta.placeholder;
    inputBillId.inputMode = meta.alphanumeric ? 'text' : 'numeric';
    inputBillId.value = '';
    errorBillId.classList.add('hidden');
    inputBillId.classList.remove('input-error');
    btnClearBillId.classList.add('hidden');
    document.getElementById('hint-bill-id').textContent = meta.hint;

    // Render demo chips
    const chipsBox = document.getElementById('bill-demo-chips');
    chipsBox.innerHTML = meta.demos
      .map((code) => `<button type="button" class="demo-chip" data-fill-bill="${code}">${code}</button>`)
      .join('');

    chipsBox.querySelectorAll('[data-fill-bill]').forEach((chip) => {
      chip.addEventListener('click', () => {
        inputBillId.value = chip.dataset.fillBill;
        btnClearBillId.classList.remove('hidden');
        errorBillId.classList.add('hidden');
        inputBillId.classList.remove('input-error');
      });
    });

    // Reset hasil
    document.getElementById('bill-empty-state').classList.remove('hidden');
    document.getElementById('bill-result-container').classList.add('hidden');
    PaymentModule.clearQrisTimer();
  }

  document.querySelectorAll('.bill-cat-tab').forEach((tab) => {
    tab.addEventListener('click', () => selectBillCategory(tab.dataset.billCat));
  });

  inputBillId.addEventListener('input', () => {
    btnClearBillId.classList.toggle('hidden', !inputBillId.value);
    const meta = billCategoryMeta[currentBillCat];
    if (inputBillId.value.trim().length > 0) {
      const check = validateBillId(inputBillId.value, meta.alphanumeric);
      if (!check.valid) {
        errorBillId.textContent = check.message;
        errorBillId.classList.remove('hidden');
        inputBillId.classList.add('input-error');
      } else {
        errorBillId.classList.add('hidden');
        inputBillId.classList.remove('input-error');
      }
    } else {
      errorBillId.classList.add('hidden');
      inputBillId.classList.remove('input-error');
    }
  });

  btnClearBillId.addEventListener('click', () => {
    inputBillId.value = '';
    btnClearBillId.classList.add('hidden');
    errorBillId.classList.add('hidden');
    inputBillId.classList.remove('input-error');
    inputBillId.focus();
  });

  document.getElementById('form-cek-tagihan').addEventListener('submit', (e) => {
    e.preventDefault();
    const meta = billCategoryMeta[currentBillCat];
    const rawVal = inputBillId.value.trim();
    const check = validateBillId(rawVal, meta.alphanumeric);

    if (!check.valid) {
      errorBillId.textContent = check.message;
      errorBillId.classList.remove('hidden');
      inputBillId.classList.add('input-error');
      showToast(check.message, 'error');
      return;
    }

    const btn = document.getElementById('btn-cek-tagihan');
    setButtonLoading(btn, true, 'Mengecek tagihan...');

    setTimeout(() => {
      setButtonLoading(btn, false);
      const lookupKey = meta.alphanumeric ? rawVal.toUpperCase() : rawVal;
      const record = billData[currentBillCat]?.[lookupKey];

      if (!record) {
        showToast('Nomor pelanggan tidak ditemukan. Gunakan salah satu nomor demo.', 'error');
        document.getElementById('bill-empty-state').classList.remove('hidden');
        document.getElementById('bill-result-container').classList.add('hidden');
        return;
      }

      const alreadyPaid = Storage.isBillPaid(currentBillCat, record.id);
      const total = record.amount + record.fine + record.adminFee;

      document.getElementById('bill-empty-state').classList.add('hidden');
      document.getElementById('bill-result-container').classList.remove('hidden');

      const detailCard = document.getElementById('bill-detail-card');
      detailCard.innerHTML = `
        <div class="flex items-start justify-between gap-3 pb-3 border-b border-slate-100 dark:border-slate-800">
          <div>
            <span class="text-[11px] font-bold uppercase tracking-wider text-brand-600 dark:text-brand-400">${meta.title}</span>
            <h2 class="text-base sm:text-lg font-extrabold text-slate-900 dark:text-white mt-0.5">${escapeHtml(record.name)}</h2>
            <p class="text-xs text-slate-500 dark:text-slate-400">${escapeHtml(record.address)}</p>
          </div>
          <span class="px-2.5 py-1 rounded-full text-xs font-bold ${alreadyPaid ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/50 dark:text-emerald-300' : 'bg-amber-100 text-amber-800 dark:bg-amber-900/50 dark:text-amber-300'}">
            ${alreadyPaid ? 'Sudah Lunas' : 'Belum Lunas'}
          </span>
        </div>

        <div class="grid grid-cols-2 gap-y-2.5 gap-x-4 py-3 text-xs sm:text-sm">
          <div>
            <p class="text-slate-500 dark:text-slate-400 text-[11px]">ID Pelanggan</p>
            <p class="font-mono font-bold text-slate-900 dark:text-white">${escapeHtml(record.id)}</p>
          </div>
          <div>
            <p class="text-slate-500 dark:text-slate-400 text-[11px]">Periode / Jadwal</p>
            <p class="font-semibold text-slate-900 dark:text-white">${escapeHtml(record.period)}</p>
          </div>
          <div>
            <p class="text-slate-500 dark:text-slate-400 text-[11px]">Pemakaian / Keterangan</p>
            <p class="font-semibold text-slate-900 dark:text-white">${escapeHtml(record.usage)}</p>
          </div>
          <div>
            <p class="text-slate-500 dark:text-slate-400 text-[11px]">Jatuh Tempo</p>
            <p class="font-semibold text-slate-900 dark:text-white">${escapeHtml(record.dueDate)}</p>
          </div>
        </div>

        <div class="pt-3 border-t border-dashed border-slate-200 dark:border-slate-700 space-y-1.5 text-xs sm:text-sm">
          <div class="flex justify-between">
            <span class="text-slate-500 dark:text-slate-400">Tagihan Pokok</span>
            <span class="font-mono font-semibold">${formatRupiah(record.amount)}</span>
          </div>
          <div class="flex justify-between">
            <span class="text-slate-500 dark:text-slate-400">Denda Keterlambatan</span>
            <span class="font-mono font-semibold ${record.fine > 0 ? 'text-rose-600 dark:text-rose-400' : ''}">${formatRupiah(record.fine)}</span>
          </div>
          <div class="flex justify-between">
            <span class="text-slate-500 dark:text-slate-400">Biaya Admin</span>
            <span class="font-mono font-semibold">${formatRupiah(record.adminFee)}</span>
          </div>
          <div class="flex justify-between pt-2 border-t border-slate-100 dark:border-slate-800 text-base font-extrabold">
            <span>Total Tagihan</span>
            <span class="font-mono text-brand-600 dark:text-brand-400">${formatRupiah(total)}</span>
          </div>
        </div>
      `;

      const payBox = document.getElementById('bill-payment-box');
      if (alreadyPaid) {
        payBox.classList.add('hidden');
        showToast('Tagihan ini sudah lunas dibayar.', 'info');
      } else {
        PaymentModule.renderPaymentBox(payBox, {
          category: currentBillCat,
          categoryLabel: meta.title,
          targetId: record.id,
          targetName: record.name,
          description: `${meta.title} (${record.period})`,
          amount: record.amount + record.fine,
          adminFee: record.adminFee,
          total,
          onSuccess: () => {
            Storage.markBillPaid(currentBillCat, record.id);
            document.getElementById('form-cek-tagihan').dispatchEvent(new Event('submit'));
          },
        });
      }
    }, 900);
  });

  // Init default category
  selectBillCategory('pln');

  // ==================== SECTION 3: BIAYA KULIAH / SPP ====================
  document.querySelectorAll('.spp-mode-tab').forEach((tab) => {
    tab.addEventListener('click', () => {
      const mode = tab.dataset.sppMode;
      document.querySelectorAll('.spp-mode-tab').forEach((t) => t.classList.toggle('active', t === tab));
      document.getElementById('spp-mode-nim').classList.toggle('hidden', mode !== 'nim');
      document.getElementById('spp-mode-kode').classList.toggle('hidden', mode !== 'kode');
      PaymentModule.clearQrisTimer();
    });
  });

  const inputNim = document.getElementById('input-nim');
  const errorNim = document.getElementById('error-nim');

  document.querySelectorAll('[data-fill-nim]').forEach((chip) => {
    chip.addEventListener('click', () => {
      inputNim.value = chip.dataset.fillNim;
      errorNim.classList.add('hidden');
      inputNim.classList.remove('input-error');
    });
  });

  function updateSppSelectionSummary() {
    if (!currentSppStudent) return;
    let total = 0;
    currentSppStudent.installments.forEach((item) => {
      if (selectedSppIds.has(item.id)) total += item.amount;
    });
    document.getElementById('spp-selected-count').textContent = selectedSppIds.size;
    document.getElementById('spp-selected-total').textContent = formatRupiah(total);
    document.getElementById('btn-proceed-spp').disabled = selectedSppIds.size === 0;
  }

  function renderSppInstallments(student) {
    currentSppStudent = student;
    selectedSppIds.clear();
    document.getElementById('spp-payment-box').classList.add('hidden');

    document.getElementById('spp-student-header').innerHTML = `
      <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
        <div>
          <p class="text-[11px] font-bold uppercase tracking-wider text-brand-600 dark:text-brand-400">Data Mahasiswa</p>
          <h2 class="text-base sm:text-lg font-extrabold text-slate-900 dark:text-white">${escapeHtml(student.name)}</h2>
          <p class="text-xs text-slate-500 dark:text-slate-400">${escapeHtml(student.prodi)} • Semester ${escapeHtml(student.semester)}</p>
        </div>
        <div class="px-3 py-1.5 rounded-xl bg-slate-100 dark:bg-slate-800 font-mono text-xs font-bold text-slate-700 dark:text-slate-200 self-start sm:self-auto">
          NIM: ${escapeHtml(student.nim)}
        </div>
      </div>
    `;

    const tbody = document.getElementById('spp-table-body');
    const mobileCards = document.getElementById('spp-mobile-cards');

    tbody.innerHTML = '';
    mobileCards.innerHTML = '';

    student.installments.forEach((item, idx) => {
      const isPaid = Storage.isSppItemPaid(item.id, item.status);
      const badge = isPaid
        ? `<span class="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-emerald-100 text-emerald-700 dark:bg-emerald-900/50 dark:text-emerald-300">Lunas</span>`
        : `<span class="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-rose-100 text-rose-700 dark:bg-rose-900/50 dark:text-rose-300">Belum Lunas</span>`;

      // Desktop Row
      const tr = document.createElement('tr');
      tr.className = isPaid ? 'bg-slate-50/50 dark:bg-slate-900/40 opacity-70' : 'hover:bg-slate-50 dark:hover:bg-slate-800/40';
      tr.innerHTML = `
        <td class="py-3 px-4 text-center">
          <input type="checkbox" class="spp-chk w-4 h-4 accent-brand-600 rounded cursor-pointer disabled:cursor-not-allowed" data-spp-id="${item.id}" ${isPaid ? 'disabled checked' : ''} aria-label="Pilih ${escapeHtml(item.desc)}" />
        </td>
        <td class="py-3 px-4 font-mono text-xs text-slate-500">${idx + 1}</td>
        <td class="py-3 px-4 font-semibold text-slate-800 dark:text-slate-200">${escapeHtml(item.desc)}</td>
        <td class="py-3 px-4 text-xs text-slate-500 dark:text-slate-400">${escapeHtml(item.dueDate)}</td>
        <td class="py-3 px-4 text-right font-mono font-bold text-slate-900 dark:text-white">${formatRupiah(item.amount)}</td>
        <td class="py-3 px-4 text-center">${badge}</td>
      `;
      tbody.appendChild(tr);

      // Mobile Card
      const card = document.createElement('label');
      card.className = `flex items-start gap-3 p-4 cursor-pointer ${isPaid ? 'opacity-65 bg-slate-50/60 dark:bg-slate-900/30' : 'active:bg-slate-50 dark:active:bg-slate-800/40'}`;
      card.innerHTML = `
        <input type="checkbox" class="spp-chk mt-1 w-5 h-5 accent-brand-600 rounded shrink-0" data-spp-id="${item.id}" ${isPaid ? 'disabled checked' : ''} />
        <div class="flex-1 min-w-0">
          <div class="flex items-start justify-between gap-2">
            <p class="text-xs font-bold text-slate-900 dark:text-white leading-snug">${idx + 1}. ${escapeHtml(item.desc)}</p>
            ${badge}
          </div>
          <div class="flex items-center justify-between mt-2">
            <span class="text-[11px] text-slate-500 dark:text-slate-400">Tempo: ${escapeHtml(item.dueDate)}</span>
            <span class="font-mono text-sm font-extrabold text-brand-600 dark:text-brand-400">${formatRupiah(item.amount)}</span>
          </div>
        </div>
      `;
      mobileCards.appendChild(card);
    });

    // Sinkronisasi checkbox desktop & mobile
    document.querySelectorAll('.spp-chk:not(:disabled)').forEach((chk) => {
      chk.addEventListener('change', (e) => {
        const id = e.target.dataset.sppId;
        const checked = e.target.checked;
        if (checked) selectedSppIds.add(id);
        else selectedSppIds.delete(id);

        document.querySelectorAll(`.spp-chk[data-spp-id="${id}"]`).forEach((el) => {
          el.checked = checked;
        });
        updateSppSelectionSummary();
      });
    });

    updateSppSelectionSummary();
    document.getElementById('spp-nim-result').classList.remove('hidden');
  }

  document.getElementById('form-cek-nim').addEventListener('submit', (e) => {
    e.preventDefault();
    const nimVal = inputNim.value.trim();
    const check = validateNim(nimVal);
    if (!check.valid) {
      errorNim.textContent = check.message;
      errorNim.classList.remove('hidden');
      inputNim.classList.add('input-error');
      showToast(check.message, 'error');
      return;
    }

    errorNim.classList.add('hidden');
    inputNim.classList.remove('input-error');

    const btn = document.getElementById('btn-cek-nim');
    setButtonLoading(btn, true, 'Memuat cicilan...');

    setTimeout(() => {
      setButtonLoading(btn, false);
      const student = sppStudents[nimVal];
      if (!student) {
        document.getElementById('spp-nim-result').classList.add('hidden');
        showToast('NIM tidak terdaftar di sistem demo. Gunakan NIM demo yang tersedia.', 'error');
        return;
      }
      renderSppInstallments(student);
    }, 900);
  });

  document.getElementById('btn-select-all-spp').addEventListener('click', () => {
    if (!currentSppStudent) return;
    currentSppStudent.installments.forEach((item) => {
      const isPaid = Storage.isSppItemPaid(item.id, item.status);
      if (!isPaid) {
        selectedSppIds.add(item.id);
        document.querySelectorAll(`.spp-chk[data-spp-id="${item.id}"]`).forEach((el) => {
          el.checked = true;
        });
      }
    });
    updateSppSelectionSummary();
  });

  document.getElementById('btn-proceed-spp').addEventListener('click', () => {
    if (!currentSppStudent || selectedSppIds.size === 0) return;
    const chosen = currentSppStudent.installments.filter((i) => selectedSppIds.has(i.id));
    const subtotal = chosen.reduce((s, i) => s + i.amount, 0);
    const adminFee = 0; // Promo bebas biaya admin SPP
    const payBox = document.getElementById('spp-payment-box');

    PaymentModule.renderPaymentBox(payBox, {
      category: 'spp',
      categoryLabel: 'Biaya Kuliah / SPP',
      targetId: currentSppStudent.nim,
      targetName: currentSppStudent.name,
      description: `${chosen.length} Item Cicilan (${chosen.map((c) => c.desc.split('-').pop().trim()).join(', ')})`,
      amount: subtotal,
      adminFee,
      total: subtotal + adminFee,
      onSuccess: () => {
        Storage.markSppItemsPaid(Array.from(selectedSppIds));
        renderSppInstallments(currentSppStudent);
      },
    });

    payBox.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  });

  // Mode B: Cek via Kode Tagihan (ex: 986248962486438)
  const inputKodeSpp = document.getElementById('input-kode-spp');
  const errorKodeSpp = document.getElementById('error-kode-spp');

  document.querySelectorAll('[data-fill-kode]').forEach((chip) => {
    chip.addEventListener('click', () => {
      inputKodeSpp.value = chip.dataset.fillKode;
      errorKodeSpp.classList.add('hidden');
      inputKodeSpp.classList.remove('input-error');
    });
  });

  document.getElementById('form-cek-kode-spp').addEventListener('submit', (e) => {
    e.preventDefault();
    const kode = inputKodeSpp.value.trim();
    if (!/^\d{10,18}$/.test(kode)) {
      errorKodeSpp.textContent = 'Kode tagihan harus berupa 10–18 digit angka.';
      errorKodeSpp.classList.remove('hidden');
      inputKodeSpp.classList.add('input-error');
      return;
    }

    errorKodeSpp.classList.add('hidden');
    inputKodeSpp.classList.remove('input-error');

    const btn = document.getElementById('btn-cek-kode-spp');
    setButtonLoading(btn, true, 'Mencari kode...');

    setTimeout(() => {
      setButtonLoading(btn, false);
      const item = sppInvoiceCodes[kode];
      const resultBox = document.getElementById('spp-kode-result');
      const card = document.getElementById('spp-kode-card');
      const payBox = document.getElementById('spp-kode-payment-box');

      if (!item) {
        resultBox.classList.add('hidden');
        showToast('Kode tagihan tidak ditemukan. Coba gunakan kode demo.', 'error');
        return;
      }

      const isPaid = Storage.isSppCodePaid(item.code, item.status);
      resultBox.classList.remove('hidden');

      card.innerHTML = `
        <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-slate-100 dark:border-slate-800">
          <div>
            <p class="font-mono text-xs font-bold text-brand-600 dark:text-brand-400">${escapeHtml(item.code)} | ${escapeHtml(item.desc)} | ${escapeHtml(item.semester)}</p>
            <h3 class="text-base sm:text-lg font-extrabold text-slate-900 dark:text-white mt-1">${escapeHtml(item.studentName)} (${escapeHtml(item.nim)})</h3>
          </div>
          <span class="px-3 py-1 rounded-full text-xs font-bold self-start sm:self-auto ${isPaid ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/50 dark:text-emerald-300' : 'bg-rose-100 text-rose-700 dark:bg-rose-900/50 dark:text-rose-300'}">
            ${isPaid ? 'Lunas' : 'Belum Lunas'}
          </span>
        </div>
        <div class="pt-3 flex items-center justify-between text-sm">
          <span class="text-slate-500 dark:text-slate-400">Jatuh Tempo: <strong class="text-slate-800 dark:text-slate-200">${escapeHtml(item.dueDate)}</strong></span>
          <span class="font-mono text-lg font-extrabold text-brand-600 dark:text-brand-400">${formatRupiah(item.amount)}</span>
        </div>
      `;

      if (isPaid) {
        payBox.classList.add('hidden');
        showToast('Tagihan dengan kode ini sudah Lunas.', 'info');
      } else {
        PaymentModule.renderPaymentBox(payBox, {
          category: 'spp',
          categoryLabel: 'Biaya Kuliah / SPP',
          targetId: item.code,
          targetName: item.studentName,
          description: `${item.desc} (${item.semester})`,
          amount: item.amount,
          adminFee: 0,
          total: item.amount,
          onSuccess: () => {
            Storage.markSppCodePaid(item.code);
            document.getElementById('form-cek-kode-spp').dispatchEvent(new Event('submit'));
          },
        });
      }
    }, 850);
  });

  // ==================== SECTION 4: PULSA & PAKET DATA ====================
  const inputPhone = document.getElementById('input-phone');
  const errorPhone = document.getElementById('error-phone');
  const detectedBadge = document.getElementById('detected-provider-badge');
  const inputCustomPulsa = document.getElementById('input-custom-pulsa');

  function renderProviderGrid() {
    const grid = document.getElementById('provider-grid');
    grid.innerHTML = telecomProviders
      .map((p) => {
        const active = p.id === selectedProviderId;
        return `
          <button type="button" data-provider="${p.id}" class="p-3 rounded-2xl border-2 text-center transition-all ${active ? 'border-brand-600 bg-brand-50/60 dark:bg-brand-950/30 shadow-sm' : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 hover:border-slate-300'}">
            <div class="w-9 h-9 mx-auto rounded-xl ${p.bg} ${p.color} font-extrabold text-xs flex items-center justify-center">
              ${p.short}
            </div>
            <p class="text-[11px] font-bold text-slate-800 dark:text-slate-200 mt-1.5 truncate">${p.name}</p>
          </button>
        `;
      })
      .join('');

    grid.querySelectorAll('[data-provider]').forEach((btn) => {
      btn.addEventListener('click', () => {
        selectedProviderId = btn.dataset.provider;
        renderProviderGrid();
        updatePulsaPreview();
      });
    });
  }

  function renderPulsaNominals() {
    const grid = document.getElementById('pulsa-nominal-grid');
    grid.innerHTML = pulsaNominals
      .map((n) => {
        const active = !inputCustomPulsa.value && selectedPulsaValue === n.value;
        return `
          <button type="button" data-pulsa-val="${n.value}" data-pulsa-price="${n.price}" class="p-3 rounded-xl border-2 text-left transition-all ${active ? 'border-brand-600 bg-brand-50/60 dark:bg-brand-950/30' : 'border-slate-200 dark:border-slate-700 hover:border-brand-300'}">
            <p class="text-sm font-extrabold text-slate-900 dark:text-white font-mono">${formatRupiah(n.value)}</p>
            <p class="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">Harga: ${formatRupiah(n.price)}</p>
          </button>
        `;
      })
      .join('');

    grid.querySelectorAll('[data-pulsa-val]').forEach((btn) => {
      btn.addEventListener('click', () => {
        inputCustomPulsa.value = '';
        selectedPulsaValue = Number(btn.dataset.pulsaVal);
        selectedPulsaPrice = Number(btn.dataset.pulsaPrice);
        renderPulsaNominals();
        updatePulsaPreview();
      });
    });
  }

  function renderDataPackages() {
    const grid = document.getElementById('paket-data-grid');
    grid.innerHTML = dataPackages
      .map((pkg) => {
        const active = selectedDataPkg.id === pkg.id;
        return `
          <button type="button" data-pkg-id="${pkg.id}" class="p-3.5 rounded-xl border-2 text-left transition-all ${active ? 'border-brand-600 bg-brand-50/60 dark:bg-brand-950/30' : 'border-slate-200 dark:border-slate-700 hover:border-brand-300'}">
            <p class="text-xs font-extrabold text-slate-900 dark:text-white">${escapeHtml(pkg.name)}</p>
            <p class="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">${escapeHtml(pkg.quota)}</p>
            <p class="text-sm font-extrabold text-brand-600 dark:text-brand-400 font-mono mt-2">${formatRupiah(pkg.price)}</p>
          </button>
        `;
      })
      .join('');

    grid.querySelectorAll('[data-pkg-id]').forEach((btn) => {
      btn.addEventListener('click', () => {
        selectedDataPkg = dataPackages.find((p) => p.id === btn.dataset.pkgId) || dataPackages[0];
        renderDataPackages();
        updatePulsaPreview();
      });
    });
  }

  function updatePulsaPreview() {
    const phone = inputPhone.value.trim() || '-';
    const prov = telecomProviders.find((p) => p.id === selectedProviderId) || telecomProviders[0];
    const adminFee = 1500;

    let productLabel = '';
    let basePrice = 0;

    if (currentPulsaType === 'pulsa') {
      const customVal = Number(inputCustomPulsa.value);
      if (customVal >= 5000) {
        productLabel = `Pulsa ${formatRupiah(customVal)}`;
        basePrice = customVal;
      } else {
        productLabel = `Pulsa ${formatRupiah(selectedPulsaValue)}`;
        basePrice = selectedPulsaPrice;
      }
    } else {
      productLabel = `${selectedDataPkg.name} (${selectedDataPkg.quota})`;
      basePrice = selectedDataPkg.price;
    }

    document.getElementById('prev-phone').textContent = phone;
    document.getElementById('prev-provider').textContent = prov.name;
    document.getElementById('prev-product').textContent = productLabel;
    document.getElementById('prev-admin').textContent = formatRupiah(adminFee);
    document.getElementById('prev-total').textContent = formatRupiah(basePrice + adminFee);
  }

  inputPhone.addEventListener('input', () => {
    const val = inputPhone.value.trim();
    const detected = detectProviderByPhone(val);
    if (detected) {
      selectedProviderId = detected.id;
      detectedBadge.textContent = `Terdeteksi: ${detected.name}`;
      detectedBadge.classList.remove('hidden');
      renderProviderGrid();
    } else {
      detectedBadge.classList.add('hidden');
    }

    if (val.length > 0) {
      const check = validatePhone(val);
      if (!check.valid) {
        errorPhone.textContent = check.message;
        errorPhone.classList.remove('hidden');
        inputPhone.classList.add('input-error');
      } else {
        errorPhone.classList.add('hidden');
        inputPhone.classList.remove('input-error');
      }
    } else {
      errorPhone.classList.add('hidden');
      inputPhone.classList.remove('input-error');
    }
    updatePulsaPreview();
  });

  document.querySelectorAll('[data-fill-phone]').forEach((chip) => {
    chip.addEventListener('click', () => {
      inputPhone.value = chip.dataset.fillPhone;
      inputPhone.dispatchEvent(new Event('input'));
    });
  });

  document.querySelectorAll('.pulsa-type-tab').forEach((tab) => {
    tab.addEventListener('click', () => {
      currentPulsaType = tab.dataset.pulsaType;
      document.querySelectorAll('.pulsa-type-tab').forEach((t) => t.classList.toggle('active', t === tab));
      document.getElementById('pulsa-nominal-panel').classList.toggle('hidden', currentPulsaType !== 'pulsa');
      document.getElementById('paket-data-panel').classList.toggle('hidden', currentPulsaType !== 'data');
      document.getElementById('pulsa-payment-box').classList.add('hidden');
      updatePulsaPreview();
    });
  });

  inputCustomPulsa.addEventListener('input', () => {
    renderPulsaNominals();
    updatePulsaPreview();
  });

  document.getElementById('btn-confirm-pulsa').addEventListener('click', () => {
    const phone = inputPhone.value.trim();
    const check = validatePhone(phone);
    if (!check.valid) {
      errorPhone.textContent = check.message;
      errorPhone.classList.remove('hidden');
      inputPhone.classList.add('input-error');
      showToast(check.message, 'error');
      inputPhone.focus();
      return;
    }

    const prov = telecomProviders.find((p) => p.id === selectedProviderId) || telecomProviders[0];
    const adminFee = 1500;
    let basePrice = 0;
    let productName = '';

    if (currentPulsaType === 'pulsa') {
      const customVal = Number(inputCustomPulsa.value);
      if (inputCustomPulsa.value && customVal < 5000) {
        showToast('Nominal pulsa custom minimal Rp 5.000.', 'error');
        return;
      }
      basePrice = customVal >= 5000 ? customVal : selectedPulsaPrice;
      productName = `Pulsa ${prov.name} ${formatRupiah(customVal >= 5000 ? customVal : selectedPulsaValue)}`;
    } else {
      basePrice = selectedDataPkg.price;
      productName = `${prov.name} — ${selectedDataPkg.name}`;
    }

    const payBox = document.getElementById('pulsa-payment-box');
    PaymentModule.renderPaymentBox(payBox, {
      category: 'pulsa',
      categoryLabel: currentPulsaType === 'pulsa' ? 'Isi Pulsa' : 'Paket Data',
      targetId: phone,
      targetName: prov.name,
      description: productName,
      amount: basePrice,
      adminFee,
      total: basePrice + adminFee,
      onSuccess: () => {
        payBox.classList.add('hidden');
      },
    });
    payBox.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  });

  renderProviderGrid();
  renderPulsaNominals();
  renderDataPackages();
  updatePulsaPreview();

  // ==================== SECTION 5: RIWAYAT TRANSAKSI ====================
  const filterSearch = document.getElementById('filter-search');
  const filterCategory = document.getElementById('filter-category');

  function renderSpendingChart() {
    const canvas = document.getElementById('spending-chart');
    const emptyMsg = document.getElementById('chart-empty-msg');
    const trxs = Storage.getTransactions();

    if (spendingChartInstance) {
      spendingChartInstance.destroy();
      spendingChartInstance = null;
    }

    if (trxs.length === 0 || typeof Chart === 'undefined') {
      canvas.classList.add('hidden');
      emptyMsg.classList.remove('hidden');
      return;
    }

    canvas.classList.remove('hidden');
    emptyMsg.classList.add('hidden');

    const totals = {};
    trxs.forEach((t) => {
      const label = t.categoryLabel || t.category;
      totals[label] = (totals[label] || 0) + (Number(t.total) || 0);
    });

    const isDark = document.documentElement.classList.contains('dark');
    spendingChartInstance = new Chart(canvas, {
      type: 'doughnut',
      data: {
        labels: Object.keys(totals),
        datasets: [
          {
            data: Object.values(totals),
            backgroundColor: ['#10b981', '#0ea5e9', '#f59e0b', '#6366f1', '#f43f5e', '#14b8a6'],
            borderWidth: 0,
          },
        ],
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: {
            position: 'right',
            labels: {
              color: isDark ? '#cbd5e1' : '#334155',
              boxWidth: 10,
              font: { size: 11, family: 'Plus Jakarta Sans' },
            },
          },
        },
      },
    });
  }

  function renderHistory() {
    const allTrxs = Storage.getTransactions();
    const q = filterSearch.value.trim().toLowerCase();
    const cat = filterCategory.value;

    const filtered = allTrxs.filter((t) => {
      const matchCat = cat === 'all' || t.category === cat;
      const matchQ =
        !q ||
        t.id.toLowerCase().includes(q) ||
        t.targetName.toLowerCase().includes(q) ||
        t.targetId.toLowerCase().includes(q) ||
        t.description.toLowerCase().includes(q);
      return matchCat && matchQ;
    });

    document.getElementById('history-count').textContent = filtered.length;
    const totalFiltered = filtered.reduce((s, t) => s + (Number(t.total) || 0), 0);
    document.getElementById('history-filtered-total').textContent = formatRupiah(totalFiltered);

    const tbody = document.getElementById('history-table-body');
    const mobileList = document.getElementById('history-mobile-list');
    const emptyState = document.getElementById('history-empty-state');

    tbody.innerHTML = '';
    mobileList.innerHTML = '';

    if (filtered.length === 0) {
      emptyState.classList.remove('hidden');
    } else {
      emptyState.classList.add('hidden');
      filtered.forEach((t) => {
        const tr = document.createElement('tr');
        tr.className = 'hover:bg-slate-50 dark:hover:bg-slate-800/40';
        tr.innerHTML = `
          <td class="py-3 px-4">
            <p class="font-mono text-xs font-bold text-slate-900 dark:text-white">${escapeHtml(t.id)}</p>
            <p class="text-[11px] text-slate-500">${formatDateTime(t.date)}</p>
          </td>
          <td class="py-3 px-4">
            <span class="px-2 py-0.5 rounded-md text-xs font-semibold bg-brand-50 text-brand-700 dark:bg-brand-900/40 dark:text-brand-300">${escapeHtml(t.categoryLabel)}</span>
          </td>
          <td class="py-3 px-4">
            <p class="font-semibold text-slate-900 dark:text-white text-xs sm:text-sm">${escapeHtml(t.targetName)}</p>
            <p class="text-[11px] text-slate-500 dark:text-slate-400 truncate max-w-[220px]">${escapeHtml(t.targetId)} • ${escapeHtml(t.description)}</p>
          </td>
          <td class="py-3 px-4 text-xs text-slate-600 dark:text-slate-300">${escapeHtml(t.methodLabel)}</td>
          <td class="py-3 px-4 text-right font-mono font-bold text-slate-900 dark:text-white">${formatRupiah(t.total)}</td>
          <td class="py-3 px-4 text-center">
            <button type="button" data-view-trx="${t.id}" class="px-2.5 py-1 rounded-lg bg-slate-100 dark:bg-slate-800 hover:bg-brand-100 text-xs font-bold text-slate-700 dark:text-slate-200">
              <i class="fa-solid fa-receipt mr-1"></i> Struk
            </button>
          </td>
        `;
        tbody.appendChild(tr);

        const card = document.createElement('div');
        card.className = 'p-4 space-y-2';
        card.innerHTML = `
          <div class="flex items-start justify-between gap-2">
            <div>
              <span class="text-[10px] font-bold uppercase tracking-wider text-brand-600 dark:text-brand-400">${escapeHtml(t.categoryLabel)}</span>
              <p class="text-sm font-bold text-slate-900 dark:text-white">${escapeHtml(t.targetName)}</p>
              <p class="text-[11px] font-mono text-slate-500">${escapeHtml(t.id)} • ${formatDateTime(t.date)}</p>
            </div>
            <span class="font-mono text-sm font-extrabold text-slate-900 dark:text-white">${formatRupiah(t.total)}</span>
          </div>
          <div class="flex items-center justify-between pt-1">
            <span class="text-[11px] text-slate-500 dark:text-slate-400">${escapeHtml(t.methodLabel)}</span>
            <button type="button" data-view-trx="${t.id}" class="px-3 py-1 rounded-lg bg-brand-50 dark:bg-brand-900/40 text-brand-700 dark:text-brand-300 text-xs font-bold">
              Lihat Struk
            </button>
          </div>
        `;
        mobileList.appendChild(card);
      });

      document.querySelectorAll('[data-view-trx]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const trx = allTrxs.find((item) => item.id === btn.dataset.viewTrx);
          if (trx) PaymentModule.openReceiptModal(trx);
        });
      });
    }

    renderSpendingChart();
  }

  filterSearch.addEventListener('input', renderHistory);
  filterCategory.addEventListener('change', renderHistory);

  document.getElementById('btn-clear-history').addEventListener('click', () => {
    const trxs = Storage.getTransactions();
    if (trxs.length === 0) {
      showToast('Riwayat transaksi sudah kosong.', 'info');
      return;
    }
    if (confirm('Yakin ingin menghapus seluruh riwayat transaksi di browser ini?')) {
      Storage.clearTransactions();
      renderHistory();
      renderDashboard();
      showToast('Seluruh riwayat transaksi berhasil dihapus.', 'success');
    }
  });

  // ==================== MODALS: STRUK, PROFIL, FAQ ====================
  document.querySelectorAll('[data-close-modal]').forEach((btn) => {
    btn.addEventListener('click', () => {
      document.getElementById(btn.dataset.closeModal).classList.add('hidden');
    });
  });

  document.querySelectorAll('.modal-backdrop').forEach((backdrop) => {
    backdrop.addEventListener('click', (e) => {
      if (e.target === backdrop) backdrop.classList.add('hidden');
    });
  });

  document.getElementById('btn-print-receipt').addEventListener('click', () => window.print());
  document.getElementById('btn-download-pdf').addEventListener('click', () => PaymentModule.downloadReceiptPDF());

  document.getElementById('btn-faq').addEventListener('click', () => {
    document.getElementById('modal-faq').classList.remove('hidden');
  });

  document.getElementById('btn-profile').addEventListener('click', () => {
    const user = Storage.getUser();
    document.getElementById('profile-name').value = user.name;
    document.getElementById('profile-email').value = user.email;
    document.getElementById('modal-profile').classList.remove('hidden');
  });

  document.getElementById('form-profile').addEventListener('submit', (e) => {
    e.preventDefault();
    const name = document.getElementById('profile-name').value.trim();
    const email = document.getElementById('profile-email').value.trim();
    if (!name || !email) return;
    Storage.setUser({ name, email });
    renderUserHeader();
    document.getElementById('modal-profile').classList.add('hidden');
    showToast('Profil berhasil diperbarui!', 'success');
  });

  document.getElementById('btn-reset-demo').addEventListener('click', () => {
    if (confirm('Reset seluruh saldo, riwayat transaksi, dan status tagihan ke kondisi awal?')) {
      Storage.resetAll();
      document.getElementById('modal-profile').classList.add('hidden');
      window.refreshGlobalUI();
      showToast('Data demo berhasil direset ke kondisi awal.', 'success');
      navigateTo('beranda');
    }
  });

  // Initial render
  renderUserHeader();
  renderDashboard();
});
