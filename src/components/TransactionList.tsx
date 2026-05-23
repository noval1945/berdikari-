/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { Search, Calendar, DollarSign, Tag, CheckCircle2, AlertTriangle, ArrowUpDown, RefreshCw, Trash2, Eye } from 'lucide-react';
import { ServiceTransaction } from '../types';

interface TransactionListProps {
  transactions: ServiceTransaction[];
  onSelectTransaction: (tx: ServiceTransaction) => void;
  onDeleteTransaction: (id: string) => void;
}

export default function TransactionList({ transactions, onSelectTransaction, onDeleteTransaction }: TransactionListProps) {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedDate, setSelectedDate] = useState('2026-05-23'); // Default to current mock date
  const [useDateFilter, setUseDateFilter] = useState(true);

  // Formatting helper
  const formatRp = (num: number) => {
    return new Intl.NumberFormat('id-ID', {
      style: 'currency',
      currency: 'IDR',
      minimumFractionDigits: 0
    }).format(num);
  };

  const formatDate = (dateStr: string) => {
    const d = new Date(dateStr);
    return d.toLocaleDateString('id-ID', {
      day: 'numeric',
      month: 'short',
      year: 'numeric'
    });
  };

  // Filter transactions based on date matching & search term (name, phone, memo, invoice, device model)
  const filteredTransactions = transactions.filter(tx => {
    // Search matching
    const searchMatch = 
      tx.customerName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      tx.customerPhone.includes(searchTerm) ||
      tx.deviceModel.toLowerCase().includes(searchTerm.toLowerCase()) ||
      tx.invoiceNumber.toLowerCase().includes(searchTerm.toLowerCase()) ||
      tx.damageType.toLowerCase().includes(searchTerm.toLowerCase());

    if (!searchMatch) return false;

    // Date matching
    if (useDateFilter) {
      const txDate = new Date(tx.createdAt).toISOString().split('T')[0];
      return txDate === selectedDate;
    }

    return true;
  });

  // Calculate high level dashboard metrics for the *current list representation (or all, let's base it on matching lists!)*
  // Total income from "Lunas" or "Selesai" transactions
  const totalIncomeAll = transactions
    .filter(tx => tx.paymentStatus === 'Lunas')
    .reduce((sum, tx) => {
      const partsSum = tx.spareparts.reduce((s, p) => s + p.price, 0);
      const subtotal = partsSum + tx.technicianFee - tx.discount;
      const ppn = tx.usePpn ? Math.round(subtotal * 0.11) : 0;
      return sum + (subtotal + ppn);
    }, 0);

  const totalIncomeSelectedDay = transactions
    .filter(tx => {
      const txDate = new Date(tx.createdAt).toISOString().split('T')[0];
      return tx.paymentStatus === 'Lunas' && txDate === selectedDate;
    })
    .reduce((sum, tx) => {
      const partsSum = tx.spareparts.reduce((s, p) => s + p.price, 0);
      const subtotal = partsSum + tx.technicianFee - tx.discount;
      const ppn = tx.usePpn ? Math.round(subtotal * 0.11) : 0;
      return sum + (subtotal + ppn);
    }, 0);

  // Method stats
  const cashSum = filteredTransactions
    .filter(tx => tx.paymentMethod === 'CASH' && tx.paymentStatus === 'Lunas')
    .reduce((sum, tx) => {
      const partsSum = tx.spareparts.reduce((s, p) => s + p.price, 0);
      const subtotal = partsSum + tx.technicianFee - tx.discount;
      const ppn = tx.usePpn ? Math.round(subtotal * 0.11) : 0;
      return sum + (subtotal + ppn);
    }, 0);

  const transferSum = filteredTransactions
    .filter(tx => tx.paymentMethod === 'TRANSFER' && tx.paymentStatus === 'Lunas')
    .reduce((sum, tx) => {
      const partsSum = tx.spareparts.reduce((s, p) => s + p.price, 0);
      const subtotal = partsSum + tx.technicianFee - tx.discount;
      const ppn = tx.usePpn ? Math.round(subtotal * 0.11) : 0;
      return sum + (subtotal + ppn);
    }, 0);

  const qrisSum = filteredTransactions
    .filter(tx => tx.paymentMethod === 'QRIS' && tx.paymentStatus === 'Lunas')
    .reduce((sum, tx) => {
      const partsSum = tx.spareparts.reduce((s, p) => s + p.price, 0);
      const subtotal = partsSum + tx.technicianFee - tx.discount;
      const ppn = tx.usePpn ? Math.round(subtotal * 0.11) : 0;
      return sum + (subtotal + ppn);
    }, 0);

  const pendingCount = filteredTransactions.filter(tx => tx.paymentStatus === 'Belum Lunas').length;

  return (
    <div className="space-y-6 text-slate-200">
      
      {/* 1. BENTO FINANCIAL METRIC TILES */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        
        {/* Metric 1 - Total Revenue Selected Day */}
        <div className="bg-gradient-to-br from-[#112239] to-slate-900 border border-slate-800 p-5 rounded-2xl shadow flex flex-col justify-between">
          <div className="flex items-center justify-between text-slate-400">
            <span className="text-xs font-semibold uppercase tracking-wider">Pendapatan Hari Ini</span>
            <div className="p-1 px-2 rounded-full bg-orange-500/10 text-[#FF6B00] text-[9px] font-bold">Lunas</div>
          </div>
          <div className="mt-4">
            <h3 className="text-2xl font-black font-mono text-emerald-400 tracking-tight">
              {formatRp(totalIncomeSelectedDay)}
            </h3>
            <p className="text-[10px] text-slate-500 mt-1 font-sans">Untuk tanggal: {useDateFilter ? formatDate(selectedDate) : 'Sesuai Filter'}</p>
          </div>
        </div>

        {/* Metric 2 - Total Cumulative Revenue */}
        <div className="bg-gradient-to-br from-[#112239] to-slate-900 border border-slate-800 p-5 rounded-2xl shadow flex flex-col justify-between">
          <div className="flex items-center justify-between text-slate-400">
            <span className="text-xs font-semibold uppercase tracking-wider font-semibold">Total Omset Kasir</span>
            <div className="p-1 px-2 rounded-full bg-emerald-500/10 text-emerald-400 text-[9px] font-bold">Semua</div>
          </div>
          <div className="mt-4">
            <h3 className="text-2xl font-black font-mono text-white tracking-tight">
              {formatRp(totalIncomeAll)}
            </h3>
            <p className="text-[10px] text-slate-500 mt-1 font-sans">Kumulatif seluruh riwayat toko</p>
          </div>
        </div>

        {/* Metric 3 - Payment Method breakdown */}
        <div className="bg-gradient-to-br from-[#112239] to-slate-900 border border-slate-800 p-5 rounded-2xl shadow flex flex-col justify-between">
          <div className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">Metode Setoran Akun</div>
          <div className="space-y-1 pt-1 text-[11px] font-mono">
            <div className="flex justify-between">
              <span className="text-slate-400">Cash / Tunai:</span>
              <span className="text-[#FF6B00] font-black">{formatRp(cashSum)}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-400">Transfer Bank:</span>
              <span className="text-indigo-400 font-bold">{formatRp(transferSum)}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-400">QRIS Kasir:</span>
              <span className="text-emerald-400 font-bold">{formatRp(qrisSum)}</span>
            </div>
          </div>
        </div>

        {/* Metric 4 - Volume service & pending counts */}
        <div className="bg-gradient-to-br from-[#112239] to-slate-900 border border-slate-800 p-5 rounded-2xl shadow flex flex-col justify-between">
          <div className="flex items-center justify-between text-slate-400">
            <span className="text-xs font-semibold uppercase tracking-wider">Volume Service</span>
            <div className="p-1 px-2 rounded-full bg-rose-500/10 text-rose-400 text-[9px] font-bold">Status</div>
          </div>
          <div className="mt-4 grid grid-cols-2 gap-2 text-center text-xs">
            <div className="p-1.5 bg-[#0A1628] rounded-lg border border-slate-800">
              <div className="text-slate-500 text-[9px] uppercase font-bold text-center">Filter Cocok</div>
              <div className="text-lg font-bold text-white font-mono mt-0.5">{filteredTransactions.length}</div>
            </div>
            <div className="p-1.5 bg-[#0A1628] rounded-lg border border-slate-800">
              <div className="text-rose-400 text-[9px] uppercase font-bold text-center">Menunggu</div>
              <div className="text-lg font-bold text-rose-400 font-mono mt-0.5">{pendingCount}</div>
            </div>
          </div>
        </div>
      </div>

      {/* 2. LEDGER LIGHT CONTROLS: SEARCH & DATE PICKER */}
      <div className="bg-[#112239] border border-slate-800 rounded-2xl p-4 md:p-6 shadow-lg flex flex-col lg:flex-row gap-4 items-center justify-between">
        
        {/* Search input to the left */}
        <div className="relative w-full lg:max-w-md">
          <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-500">
            <Search className="w-4 h-4" />
          </div>
          <input
            type="text"
            id="ledger-search-input"
            className="w-full pl-10 pr-4 py-2.5 bg-[#0A1628] border border-slate-800 rounded-xl text-white text-sm focus:border-orange-500 focus:ring-1 focus:ring-orange-500 transition-all outline-none"
            placeholder="Cari nota, nama pelanggan, tipe HP, jenis kerusakan..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>

        {/* Date Filter & Options to the right */}
        <div className="flex flex-wrap items-center gap-3 w-full lg:w-auto justify-end">
          <div className="flex items-center gap-2 bg-[#0A1628] border border-slate-800 rounded-xl p-1 px-3">
            <button
              type="button"
              id="date-filter-toggle"
              onClick={() => setUseDateFilter(!useDateFilter)}
              className={`px-2.5 py-1 text-xs font-semibold rounded-lg transition-all cursor-pointer ${
                useDateFilter 
                  ? 'bg-[#1E3A8A] text-white' 
                  : 'bg-slate-800 text-slate-400 hover:text-white'
              }`}
            >
              {useDateFilter ? 'Filter Tanggal Aktif' : 'Semua Tanggal'}
            </button>
            
            {useDateFilter && (
              <input
                type="date"
                id="ledger-date-picker"
                className="bg-transparent text-slate-200 text-xs font-semibold border-none font-mono outline-none px-1 py-1 cursor-pointer"
                value={selectedDate}
                onChange={(e) => setSelectedDate(e.target.value)}
              />
            )}
          </div>

          {/* Quick preset to Reset date to Today */}
          <button
            type="button"
            id="reset-date-today-btn"
            onClick={() => {
              setSelectedDate('2026-05-23');
              setUseDateFilter(true);
            }}
            className="p-2 py-1.5 rounded-xl border border-slate-800 bg-[#0A1628] text-slate-400 hover:bg-slate-800 text-xs hover:text-white transition-all cursor-pointer flex items-center gap-1.5"
            title="Reset ke May 23, 2026"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            Hari Ini
          </button>
        </div>
      </div>

      {/* 3. CORE LEDGER TABLE */}
      <div className="bg-[#112239] border border-slate-800 rounded-2xl shadow-lg overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-800 flex items-center justify-between bg-slate-900/30">
          <h2 className="text-sm font-bold uppercase tracking-wider text-white">Daftar Transaksi Toko</h2>
          <span className="text-xs text-slate-400 font-mono">Tampil: <b>{filteredTransactions.length}</b> dari <b>{transactions.length}</b> total</span>
        </div>

        {filteredTransactions.length === 0 ? (
          <div className="p-8 text-center text-slate-500 italic text-sm">
            Tidak ada transaksi ditemukan yang cocok dengan kriteria pencarian Anda.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="bg-[#0A1628] text-xs text-slate-400 uppercase tracking-tight">
                <tr>
                  <th className="px-5 py-3 font-semibold">Nota & Tanggal</th>
                  <th className="px-5 py-3 font-semibold">Pelanggan</th>
                  <th className="px-5 py-3 font-semibold">Perangkat (HP)</th>
                  <th className="px-5 py-3 font-semibold text-center">Model / Kerusakan</th>
                  <th className="px-5 py-3 font-semibold text-right">Total Biaya</th>
                  <th className="px-5 py-3 font-semibold text-center">Cara Bayar & Status</th>
                  <th className="px-5 py-3 font-semibold text-center w-24">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/80">
                {filteredTransactions.map((tx, index) => {
                  const partsCost = tx.spareparts.reduce((sum, p) => sum + p.price, 0);
                  const subTotal = partsCost + tx.technicianFee - tx.discount;
                  const ppn = tx.usePpn ? Math.round(subTotal * 0.11) : 0;
                  const grandTotal = subTotal + ppn;

                  return (
                    <tr key={tx.id || index} className="hover:bg-slate-900/40 transition-colors">
                      {/* Column 1: Invoice metadata */}
                      <td className="px-5 py-3.5">
                        <div className="font-bold text-white font-mono text-xs">{tx.invoiceNumber}</div>
                        <div className="text-[10px] text-slate-400 mt-0.5">{formatDate(tx.createdAt)}</div>
                      </td>

                      {/* Column 2: Customer */}
                      <td className="px-5 py-3.5">
                        <div className="font-semibold text-slate-100 text-xs">{tx.customerName}</div>
                        <div className="text-[10px] text-slate-400 font-mono mt-0.5">{tx.customerPhone}</div>
                      </td>

                      {/* Column 3: Device name */}
                      <td className="px-5 py-3.5 text-xs text-slate-200">
                        <div className="font-bold">{tx.deviceModel}</div>
                        <div className="text-[10px] text-slate-400">Teknisi: {tx.technicianName || 'Alex'}</div>
                      </td>

                      {/* Column 4: Damage bubble block */}
                      <td className="px-5 py-3.5 text-center text-xs">
                        <span className="inline-block px-2 py-0.5 rounded-full text-[10px] font-semibold bg-blue-500/10 text-indigo-300 border border-indigo-500/25">
                          {tx.damageType}
                        </span>
                      </td>

                      {/* Column 5: Grand total block */}
                      <td className="px-5 py-3.5 text-right font-bold text-emerald-400 font-mono text-xs">
                        {formatRp(grandTotal)}
                      </td>

                      {/* Column 6: Payment method + current mutasi */}
                      <td className="px-5 py-3.5 text-center space-y-1">
                        <div>
                          <span className="inline-block px-1.5 py-0.5 rounded bg-slate-800 text-[9px] font-bold text-slate-200">
                            {tx.paymentMethod} {tx.bankName ? `(${tx.bankName})` : ''}
                          </span>
                        </div>
                        <div>
                          <span className={`inline-block px-2 py-0.5 rounded-full text-[9px] font-black tracking-wider ${
                            tx.paymentStatus === 'Lunas' || tx.paymentStatus === 'Selesai'
                              ? 'bg-emerald-500/15 text-emerald-400 border border-emerald-500/20'
                              : 'bg-rose-500/10 text-rose-400 border border-rose-500/35'
                          }`}>
                            {tx.paymentStatus.toUpperCase()}
                          </span>
                        </div>
                      </td>

                      {/* Column 7: Multi-action elements */}
                      <td className="px-5 py-3.5 text-center">
                        <div className="flex items-center justify-center gap-1.5">
                          <button
                            type="button"
                            id={`view-receipt-row-${index}`}
                            onClick={() => onSelectTransaction(tx)}
                            className="p-1.5 rounded-lg bg-[#1E3A8A] hover:bg-blue-800 text-white transition-colors cursor-pointer"
                            title="Buka Struk Pembayaran"
                          >
                            <Eye className="w-3.5 h-3.5" />
                          </button>
                          
                          <button
                            type="button"
                            id={`delete-row-${index}`}
                            onClick={() => {
                              if (confirm(`Apakah Anda yakin ingin menghapus transaksi nota ${tx.invoiceNumber} (Pelanggan: ${tx.customerName})? Tindakan ini tidak bisa dibatalkan.`)) {
                                onDeleteTransaction(tx.id);
                              }
                            }}
                            className="p-1.5 rounded-lg bg-rose-500/10 hover:bg-rose-500 text-rose-400 hover:text-white transition-all cursor-pointer"
                            title="Hapus Transaksi"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
