/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { Smartphone, History, PlusCircle, Wrench, Clock, MapPin, Sparkles } from 'lucide-react';
import { ServiceTransaction } from './types';
import { INITIAL_TRANSACTIONS } from './initialData';
import BillingForm from './components/BillingForm';
import TransactionList from './components/TransactionList';
import ReceiptModal from './components/ReceiptModal';

export default function App() {
  const [transactions, setTransactions] = useState<ServiceTransaction[]>([]);
  const [activeTab, setActiveTab] = useState<'form' | 'history'>('form');
  const [selectedTransaction, setSelectedTransaction] = useState<ServiceTransaction | null>(null);
  const [currentTime, setCurrentTime] = useState('');

  // 1. Initial Data Synchronization on mount
  useEffect(() => {
    const rawData = localStorage.getItem('berdikari_cell_transactions_v1');
    if (rawData) {
      try {
        setTransactions(JSON.parse(rawData));
      } catch (e) {
        console.error("Gagal parse data transaksi lokal, menggunakan data awal.", e);
        setTransactions(INITIAL_TRANSACTIONS);
        localStorage.setItem('berdikari_cell_transactions_v1', JSON.stringify(INITIAL_TRANSACTIONS));
      }
    } else {
      setTransactions(INITIAL_TRANSACTIONS);
      localStorage.setItem('berdikari_cell_transactions_v1', JSON.stringify(INITIAL_TRANSACTIONS));
    }
  }, []);

  // Update dynamic clock in banner
  useEffect(() => {
    const updateTime = () => {
      const now = new Date();
      setCurrentTime(now.toLocaleTimeString('id-ID', {
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
        timeZoneName: 'short'
      }));
    };
    updateTime();
    const timer = setInterval(updateTime, 1000);
    return () => clearInterval(timer);
  }, []);

  // 2. State Actions Modifiers
  const handleAddTransaction = (newTx: ServiceTransaction) => {
    const updated = [newTx, ...transactions];
    setTransactions(updated);
    localStorage.setItem('berdikari_cell_transactions_v1', JSON.stringify(updated));
    
    // Smooth user feedback: Show success, switch tab slightly, and immediately auto-launch the Receipt Modal helper!
    setSelectedTransaction(newTx);
  };

  const handleDeleteTransaction = (id: string) => {
    const filtered = transactions.filter(tx => tx.id !== id);
    setTransactions(filtered);
    localStorage.setItem('berdikari_cell_transactions_v1', JSON.stringify(filtered));
  };

  // Helper sequence count for unique invoice suggestion
  const lastInvoiceIndex = transactions.length;

  return (
    <div className="min-h-screen bg-[#0A1628] pb-16 flex flex-col font-sans select-none tracking-normal">
      
      {/* HEADER SECTION - PROFESSIONAL SHOP IDENTITY */}
      <header className="bg-gradient-to-r from-[#0F1D30] via-[#112239] to-[#0A1628] border-b border-slate-800 shadow-xl print:hidden">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-5 flex flex-col sm:flex-row items-center justify-between gap-4">
          
          {/* Logo & Branding Area */}
          <div className="flex items-center gap-4 text-center sm:text-left">
            <div className="p-3 bg-gradient-to-tr from-orange-500 to-[#FF6B00] rounded-2xl shadow-lg ring-4 ring-orange-500/10 flex items-center justify-center text-white scale-100 hover:scale-105 transition-transform duration-300">
              <Wrench className="w-6 h-6 animate-pulse" />
            </div>
            <div>
              <div className="flex items-center justify-center sm:justify-start gap-2">
                <h1 className="text-2xl font-black tracking-tight text-white uppercase flex items-center gap-1.5">
                  <span className="text-[#FF6B00]">Berdikari</span>
                  <span className="text-white font-extrabold border-l border-slate-700 pl-2">Cell</span>
                </h1>
                <span className="hidden sm:inline-block px-2 py-0.5 bg-orange-500/10 text-orange-400 text-[10px] font-bold rounded-md animate-bounce">
                  PRO POS
                </span>
              </div>
              <div className="flex items-center justify-center sm:justify-start gap-1.5 text-xs text-slate-400 mt-1 font-medium">
                <MapPin className="w-3.5 h-3.5 text-[#FF6B00]" />
                <span>Kalibata, Jakarta Selatan</span>
                <span className="text-slate-600">•</span>
                <span className="italic">"Solusi Handphone Anda, Cepat & Terpercaya"</span>
              </div>
            </div>
          </div>

          {/* Clock & Metadata Area */}
          <div className="flex items-center gap-4 bg-[#0A1628]/80 p-3 px-5 rounded-2xl border border-slate-800 shadow-inner">
            <div className="text-right">
              <div className="text-[10px] text-slate-500 uppercase tracking-widest font-black flex items-center justify-end gap-1">
                <Clock className="w-3 h-3 text-orange-400" /> Waktu Kasir
              </div>
              <div className="text-sm font-bold text-slate-200 mt-0.5 font-mono">{currentTime || '15:31:40 WIB'}</div>
            </div>
            <div className="h-8 w-[1px] bg-slate-800"></div>
            <div>
              <div className="text-[10px] text-slate-500 uppercase tracking-widest font-black">Operator</div>
              <div className="text-xs font-semibold text-orange-400 mt-0.5 font-mono">Walk-In Admin</div>
            </div>
          </div>

        </div>
      </header>

      {/* CORE WORKSPACE ENVIRONMENT */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-8 flex-1 w-full space-y-6">
        
        {/* TAB DRAWER - SWITCH BETWEEN VIEWING SCHEMAS */}
        <div className="flex border-b border-slate-800/80 pb-0.5 print:hidden">
          <button
            id="tab-kasir-btn"
            onClick={() => setActiveTab('form')}
            className={`flex items-center gap-2.5 px-6 py-3.5 text-sm font-bold tracking-wider uppercase border-b-2 transition-all cursor-pointer ${
              activeTab === 'form'
                ? 'border-[#FF6B00] text-white bg-[#112239]/40 rounded-t-xl font-black'
                : 'border-transparent text-slate-400 hover:text-white hover:bg-[#112239]/10 rounded-t-xl'
            }`}
          >
            <PlusCircle className="w-4.5 h-4.5 text-[#FF6B00]" />
            Kasir / Pembayaran Baru
          </button>
          
          <button
            id="tab-history-btn"
            onClick={() => setActiveTab('history')}
            className={`flex items-center gap-2.5 px-6 py-3.5 text-sm font-bold tracking-wider uppercase border-b-2 transition-all cursor-pointer ${
              activeTab === 'history'
                ? 'border-[#FF6B00] text-white bg-[#112239]/40 rounded-t-xl font-black'
                : 'border-transparent text-slate-400 hover:text-white hover:bg-[#112239]/10 rounded-t-xl'
            }`}
          >
            <History className="w-4.5 h-4.5 text-blue-400" />
            Riwayat Transaksi & Laporan
          </button>
        </div>

        {/* ACTIVE MODULE CONTAINER VIEWPORTS */}
        <div className="print:block">
          
          {activeTab === 'form' ? (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
              
              {/* Creator Form - Main Left column */}
              <div className="lg:col-span-8 animate-in fade-in-50 duration-200">
                <BillingForm 
                  onAddTransaction={handleAddTransaction} 
                  lastInvoiceIndex={lastInvoiceIndex}
                />
              </div>

              {/* Side Info & Warranty Rules Widget */}
              <div className="lg:col-span-4 space-y-5 print:hidden">
                
                {/* Visual Accent Promo */}
                <div className="bg-gradient-to-br from-[#1E3A8A]/50 to-[#0F1D30] border border-blue-900/40 p-5 rounded-2xl shadow-md">
                  <h3 className="text-sm font-bold text-white flex items-center gap-1.5 uppercase">
                    <Sparkles className="w-4 h-4 text-[#FF6B00]" /> POS Mandiri Aktif
                  </h3>
                  <p className="text-xs text-indigo-200 mt-2 leading-relaxed">
                    Setiap pembayaran lunas otomatis masuk ke penyimpanan lokal POS kasir untuk laporan harian laba kotor & omset harian.
                  </p>
                  <div className="mt-4 p-2.5 bg-blue-950/80 rounded-lg border border-blue-900/60 text-[10px] text-slate-300 space-y-1">
                    <div className="flex justify-between font-bold">
                      <span>Metode Transfer BCA</span>
                      <span className="text-[#FF6B00]">732-0988-121</span>
                    </div>
                    <div className="font-mono text-slate-500">Atas Nama: BERDIKARI CELL - WALUYO</div>
                  </div>
                </div>

                {/* Quick Store Info */}
                <div className="bg-[#112239] border border-slate-800 p-5 rounded-2xl text-xs space-y-3 shadow-md">
                  <h4 className="font-bold text-slate-200 uppercase tracking-widest text-[10px]">Panduan Garansi Pelanggan</h4>
                  <ul className="space-y-2 text-slate-400 leading-normal font-sans">
                    <li className="flex items-start gap-2">
                      <span className="text-orange-500 mt-1 font-bold">•</span>
                      <span><b>LCD Baru:</b> Garansi layar sentuh 30 hari selama segel utuh & kaca tidak retak pecah dalam.</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <span className="text-orange-500 mt-1 font-bold">•</span>
                      <span><b>Baterai Kembung / Drop:</b> Garansi 30 hari ganti unit baru.</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <span className="text-[#FF6B00] mt-1 font-bold">•</span>
                      <span><b>Suku Cadang Lain:</b> Servis minor bergaransi 7 hari terhitung dari tanggal klaim nota.</span>
                    </li>
                  </ul>
                  <div className="border-t border-slate-800 pt-3">
                    <span className="text-[10px] text-slate-500 block">Butuh bantuan teknis / update data preset? Hubungi pimpinan BERDIKARI CELL.</span>
                  </div>
                </div>

              </div>

            </div>
          ) : (
            <div className="animate-in fade-in-50 duration-200">
              <TransactionList 
                transactions={transactions} 
                onSelectTransaction={(tx) => setSelectedTransaction(tx)}
                onDeleteTransaction={handleDeleteTransaction}
              />
            </div>
          )}

        </div>

      </main>

      {/* FOOTER - METADATA / SIGN OFF */}
      <footer className="mt-16 border-t border-slate-900 pt-6 text-center text-xs text-slate-600 print:hidden select-none">
        <p>© 2026 BERDIKARI CELL Kalibata. All Rights Reserved. Powered by Google AI Studio.</p>
        <p className="text-[10px] text-slate-700 mt-1">Aplikasi Kasir Terminal v1.1.2 - Keamanan Enkripsi Sandbox Aktif</p>
      </footer>

      {/* DETAILED RECEIPT PREVIEW MODAL LIGHTBOX */}
      {selectedTransaction && (
        <ReceiptModal 
          transaction={selectedTransaction} 
          onClose={() => setSelectedTransaction(null)}
        />
      )}

    </div>
  );
}
