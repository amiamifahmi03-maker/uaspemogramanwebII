/**
 * storage.js — Manajemen State Client-Side menggunakan localStorage
 * Menyimpan saldo simulasi, riwayat transaksi, status lunas tagihan/SPP, profil, & tema.
 */

const STORAGE_KEYS = {
  BALANCE: 'bayarkita_balance',
  TRANSACTIONS: 'bayarkita_transactions',
  PAID_BILLS: 'bayarkita_paid_bills',
  PAID_SPP: 'bayarkita_paid_spp',
  PAID_SPP_CODES: 'bayarkita_paid_spp_codes',
  USER: 'bayarkita_user',
  THEME: 'bayarkita_theme',
};

const DEFAULT_BALANCE = 5000000;

const Storage = {
  getBalance() {
    const val = localStorage.getItem(STORAGE_KEYS.BALANCE);
    if (val === null) {
      localStorage.setItem(STORAGE_KEYS.BALANCE, String(DEFAULT_BALANCE));
      return DEFAULT_BALANCE;
    }
    return Number(val) || 0;
  },

  setBalance(amount) {
    localStorage.setItem(STORAGE_KEYS.BALANCE, String(Math.max(0, Number(amount) || 0)));
  },

  addBalance(amount) {
    const updated = this.getBalance() + Number(amount);
    this.setBalance(updated);
    return updated;
  },

  deductBalance(amount) {
    const current = this.getBalance();
    const updated = Math.max(0, current - Number(amount));
    this.setBalance(updated);
    return updated;
  },

  getTransactions() {
    try {
      const raw = localStorage.getItem(STORAGE_KEYS.TRANSACTIONS);
      return raw ? JSON.parse(raw) : [];
    } catch {
      return [];
    }
  },

  addTransaction(trx) {
    const list = this.getTransactions();
    list.unshift(trx);
    localStorage.setItem(STORAGE_KEYS.TRANSACTIONS, JSON.stringify(list));
    return list;
  },

  clearTransactions() {
    localStorage.setItem(STORAGE_KEYS.TRANSACTIONS, JSON.stringify([]));
  },

  // Tracking tagihan umum yang sudah dibayar (format key: `${category}:${id}`)
  getPaidBills() {
    try {
      const raw = localStorage.getItem(STORAGE_KEYS.PAID_BILLS);
      return raw ? JSON.parse(raw) : [];
    } catch {
      return [];
    }
  },

  isBillPaid(category, id) {
    return this.getPaidBills().includes(`${category}:${id}`);
  },

  markBillPaid(category, id) {
    const list = this.getPaidBills();
    const key = `${category}:${id}`;
    if (!list.includes(key)) {
      list.push(key);
      localStorage.setItem(STORAGE_KEYS.PAID_BILLS, JSON.stringify(list));
    }
  },

  // Tracking cicilan SPP yang sudah dibayar (berisi array ID cicilan)
  getPaidSppIds() {
    try {
      const raw = localStorage.getItem(STORAGE_KEYS.PAID_SPP);
      return raw ? JSON.parse(raw) : [];
    } catch {
      return [];
    }
  },

  isSppItemPaid(itemId, defaultStatus) {
    if (defaultStatus === 'paid') return true;
    return this.getPaidSppIds().includes(itemId);
  },

  markSppItemsPaid(itemIds) {
    const list = this.getPaidSppIds();
    itemIds.forEach((id) => {
      if (!list.includes(id)) list.push(id);
    });
    localStorage.setItem(STORAGE_KEYS.PAID_SPP, JSON.stringify(list));
  },

  // Tracking kode tagihan SPP yang sudah dibayar
  getPaidSppCodes() {
    try {
      const raw = localStorage.getItem(STORAGE_KEYS.PAID_SPP_CODES);
      return raw ? JSON.parse(raw) : [];
    } catch {
      return [];
    }
  },

  isSppCodePaid(code, defaultStatus) {
    if (defaultStatus === 'paid') return true;
    return this.getPaidSppCodes().includes(code);
  },

  markSppCodePaid(code) {
    const list = this.getPaidSppCodes();
    if (!list.includes(code)) {
      list.push(code);
      localStorage.setItem(STORAGE_KEYS.PAID_SPP_CODES, JSON.stringify(list));
    }
  },

  // Profil User Simulasi
  getUser() {
    try {
      const raw = localStorage.getItem(STORAGE_KEYS.USER);
      return raw
        ? JSON.parse(raw)
        : { name: 'Fahmi Fahrozi', email: 'fahmi.mahasiswa@kampus.ac.id' };
    } catch {
      return { name: 'Fahmi Fahrozi', email: 'fahmi.mahasiswa@kampus.ac.id' };
    }
  },

  setUser(user) {
    localStorage.setItem(STORAGE_KEYS.USER, JSON.stringify(user));
  },

  // Tema Dark / Light
  getTheme() {
    return localStorage.getItem(STORAGE_KEYS.THEME) || 'light';
  },

  setTheme(theme) {
    localStorage.setItem(STORAGE_KEYS.THEME, theme);
  },

  // Reset seluruh data demo ke awal
  resetAll() {
    Object.values(STORAGE_KEYS).forEach((k) => localStorage.removeItem(k));
    localStorage.setItem(STORAGE_KEYS.BALANCE, String(DEFAULT_BALANCE));
  },
};
