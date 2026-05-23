/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { X, Printer, Download, Send, CheckCircle2, AlertTriangle, MessageSquare, Copy, Check } from 'lucide-react';
import { ServiceTransaction, REKENING_TOKO } from '../types';

interface ReceiptModalProps {
  transaction: ServiceTransaction | null;
  onClose: () => void;
}

export default function ReceiptModal({ transaction, onClose }: ReceiptModalProps) {
  const [isDownloading, setIsDownloading] = useState(false);
  const [downloadSuccess, setDownloadSuccess] = useState(false);
  const [copiedLink, setCopiedLink] = useState(false);

  if (!transaction) return null;

  // Formatting helpers
  const formatRp = (num: number) => {
    return new Intl.NumberFormat('id-ID', {
      style: 'currency',
      currency: 'IDR',
      minimumFractionDigits: 0
    }).format(num);
  };

  const formatDate = (dateStr: string) => {
    const d = new Date(dateStr);
    return d.toLocaleString('id-ID', {
      day: 'numeric',
      month: 'long',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  // Calculate bill mechanics
  const partsSum = transaction.spareparts.reduce((sum, item) => sum + item.price, 0);
  const subtotalBeforeDiscount = partsSum + transaction.technicianFee;
  const subtotalAfterDiscount = subtotalBeforeDiscount - transaction.discount;
  const ppnAmount = transaction.usePpn ? Math.round(subtotalAfterDiscount * 0.11) : 0;
  const grandTotal = subtotalAfterDiscount + ppnAmount;
  const changeAmount = transaction.paymentMethod === 'CASH' && transaction.receivedAmount > grandTotal
    ? transaction.receivedAmount - grandTotal
    : 0;

  // Generate WA share link with clean text formatting
  const generateWaMessage = () => {
    const WA_NUMBER = transaction.customerPhone.startsWith('0') 
      ? '62' + transaction.customerPhone.substring(1) 
      : transaction.customerPhone;

    const partsText = transaction.spareparts.length > 0 
      ? transaction.spareparts.map(p => `  • ${p.name}: ${formatRp(p.price)}`).join('\n')
      : '  • Tidak ada sparepart tambahan';

    const rawMsg = `*BERDIKARI CELL • NOTA SERVICE*
━━━━━━━━━━━━━━━━━━━━━━
📍 Kalibata, Jakarta Selatan
📱 Solusi Handphone Anda, Cepat & Terpercaya
━━━━━━━━━━━━━━━━━━━━━━

*DETAIL TRANSAKSI:*
• No Nota: ${transaction.invoiceNumber}
• Tanggal: ${formatDate(transaction.createdAt)}
• Pelanggan: ${transaction.customerName}
• HP: ${transaction.deviceModel}
• Kerusakan: ${transaction.damageType}
${transaction.description ? `• Catatan: "${transaction.description}"` : ''}

*RINCIAN BIAYA:*
${partsText}
  • Jasa Teknisi: ${formatRp(transaction.technicianFee)}
  • Diskon: -${formatRp(transaction.discount)}
  ${transaction.usePpn ? `• PPN (11%): ${formatRp(ppnAmount)}` : ''}
━━━━━━━━━━━━━━━━━━━━━━
*TOTAL TOTAL: ${formatRp(grandTotal)}*
*Metode Bayar: ${transaction.paymentMethod}*
*Status: ${transaction.paymentStatus.toUpperCase()}*

Terima kasih telah mempercayakan perbaikan handphone Anda kepada BERDIKARI CELL Kalibata! 🙏`;

    return `https://wa.me/${WA_NUMBER}?text=${encodeURIComponent(rawMsg)}`;
  };

  // Simulated PDF downloads
  const handleDownloadPdf = () => {
    setIsDownloading(true);
    setTimeout(() => {
      setIsDownloading(false);
      setDownloadSuccess(true);
      
      // Actually download a clean text/markdown representation of receipt as proof of work
      const docContent = `
========================================
             BERDIKARI CELL              
   Kalibata, Jakarta Selatan - INDONESIA 
  "Solusi Handphone Anda, Cepat & Terpercaya"
========================================
No Nota   : ${transaction.invoiceNumber}
Tanggal   : ${formatDate(transaction.createdAt)}
Kasir/Tek : ${transaction.technicianName || 'Alex'}
Pelanggan : ${transaction.customerName} (${transaction.customerPhone})
Perangkat : ${transaction.deviceModel}
Kerusakan : ${transaction.damageType}
----------------------------------------
RINCIAN BIAYA:
${transaction.spareparts.map(p => `${p.name.padEnd(25)} : ${formatRp(p.price).padStart(12)}`).join('\n')}
----------------------------------------
Jasa Servis               : ${formatRp(transaction.technicianFee).padStart(12)}
Diskon                    : -${formatRp(transaction.discount).padStart(11)}
PPN (11%)                 : ${formatRp(ppnAmount).padStart(12)}
========================================
TOTAL TAGIHAN             : ${formatRp(grandTotal).padStart(12)}
Metode Pembayaran         : ${transaction.paymentMethod}
Status Keuangan           : ${transaction.paymentStatus.toUpperCase()}
Bayar Tunai               : ${formatRp(transaction.paymentMethod === 'CASH' ? transaction.receivedAmount : grandTotal).padStart(12)}
Kembalian                 : ${formatRp(changeAmount).padStart(12)}

========================================
Terima kasih atas kunjungan Anda.
Garansi servis berlaku selama 30 Hari
untuk komponen yang diganti.
HP yang rusak karena air/jatuh ulang
tidak dicover garansi.
========================================
`;
      const blob = new Blob([docContent], { type: 'text/plain' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `Invoice_${transaction.invoiceNumber}.txt`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);

      setTimeout(() => setDownloadSuccess(false), 3000);
    }, 1200);
  };

  const handlePrint = () => {
    window.print();
  };

  const handleCopyText = () => {
    const partsText = transaction.spareparts.length > 0 
      ? transaction.spareparts.map(p => `• ${p.name}: ${formatRp(p.price)}`).join('\n')
      : '• Tidak ada sparepart';

    const textToCopy = `BERDIKARI CELL - NOTA SERVICE
No Nota: ${transaction.invoiceNumber}
Pelanggan: ${transaction.customerName}
HP: ${transaction.deviceModel}
Kerusakan: ${transaction.damageType}
Rincian:
${partsText}
• Jasa: ${formatRp(transaction.technicianFee)}
• Diskon: -${formatRp(transaction.discount)}
• PPN: ${formatRp(ppnAmount)}
Total: ${formatRp(grandTotal)} [${transaction.paymentStatus}]`;

    navigator.clipboard.writeText(textToCopy);
    setCopiedLink(true);
    setTimeout(() => setCopiedLink(false), 2000);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-xs overflow-y-auto">
      <div 
        id="receipt-modal-container"
        className="relative w-full max-w-2xl bg-[#0F1D30] rounded-2xl border border-slate-800 shadow-2xl overflow-hidden my-8 animate-in fade-in zoom-in-95 duration-200"
      >
        {/* Header - Screen ONLY */}
        <div className="flex items-center justify-between p-4 bg-slate-900 border-b border-slate-800 print:hidden">
          <div className="flex items-center gap-2">
            <span className="flex h-2 w-2 rounded-full bg-emerald-500 animate-pulse"></span>
            <h2 className="text-sm font-semibold text-slate-200 uppercase tracking-wider">Preview Struk Digital</h2>
          </div>
          <button 
            id="close-receipt-btn"
            onClick={onClose} 
            className="p-1 rounded-lg text-slate-400 hover:bg-slate-800 hover:text-white transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Action Buttons - Screen ONLY */}
        <div className="flex flex-wrap gap-2 p-4 bg-slate-900/50 border-b border-slate-800 print:hidden items-center justify-between">
          <div className="flex flex-wrap gap-2">
            <button
              id="print-receipt-btn"
              onClick={handlePrint}
              className="flex items-center gap-2 px-4 py-2 bg-[#1E3A8A] text-white rounded-lg text-sm font-medium hover:bg-blue-800 transition-all cursor-pointer shadow-sm hover:shadow"
            >
              <Printer className="w-4 h-4 text-[#FF6B00]" />
              Cetak Struk (Print)
            </button>
            
            <button
              id="download-pdf-btn"
              onClick={handleDownloadPdf}
              disabled={isDownloading}
              className="flex items-center gap-2 px-4 py-2 bg-[#2D3F58] text-slate-100 rounded-lg text-sm font-medium hover:bg-slate-700 transition-all cursor-pointer disabled:opacity-50"
            >
              {isDownloading ? (
                <span className="w-4 h-4 border-2 border-t-transparent border-white rounded-full animate-spin"></span>
              ) : downloadSuccess ? (
                <Check className="w-4 h-4 text-emerald-500" />
              ) : (
                <Download className="w-4 h-4 text-orange-400" />
              )}
              {isDownloading ? 'Menyimpan...' : downloadSuccess ? 'Tersimpan!' : 'Simpan PDF/TXT'}
            </button>

            <a
              id="send-wa-btn"
              href={generateWaMessage()}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-2 px-4 py-2 bg-emerald-600 text-white rounded-lg text-sm font-medium hover:bg-emerald-500 transition-all shadow-sm cursor-pointer"
            >
              <Send className="w-4 h-4" />
              Kirim WhatsApp
            </a>

            <button
              id="copy-text-btn"
              onClick={handleCopyText}
              className="flex items-center gap-2 px-4 py-2 bg-[#1B293C] text-slate-300 border border-slate-800 rounded-lg text-sm font-medium hover:bg-slate-800 transition-all hover:text-white"
            >
              {copiedLink ? <Check className="w-4 h-4 text-emerald-400" /> : <Copy className="w-4 h-4" />}
              {copiedLink ? 'Tersalin' : 'Salin Teks Nota'}
            </button>
          </div>

          <button
            id="back-to-cashier-btn"
            onClick={onClose}
            className="flex items-center gap-2 px-4 py-2 bg-[#FF6B00] text-white rounded-lg text-sm font-bold hover:bg-orange-600 transition-all cursor-pointer shadow-md"
          >
            ← Kembali ke Kasir
          </button>
        </div>

        {/* Receipt Scrollable Body */}
        <div className="p-6 md:p-8 max-h-[70vh] overflow-y-auto bg-slate-900/10">
          
          {/* Receipt Print Area */}
          <div 
            id="print-receipt-area"
            className="w-full max-w-md mx-auto bg-white text-slate-900 p-6 rounded-xl shadow-md border border-slate-200 font-mono text-sm print:shadow-none print:border-none print:my-0 print:p-0 select-text"
          >
            {/* Logo and Shop Header */}
            <div className="text-center mb-6">
              <div className="flex justify-center items-center gap-1 font-bold text-lg text-slate-900 uppercase">
                <span className="text-[#FF6B00]">Berdikari</span>
                <span className="text-[#1E3A8A] font-extrabold">Cell</span>
              </div>
              <p className="text-xs text-slate-600 mt-1">Kalibata, Jakarta Selatan</p>
              <p className="text-xs text-slate-500 font-sans italic mt-0.5">"Solusi Handphone Anda, Cepat & Terpercaya"</p>
              <p className="text-xs text-slate-400 mt-1">Telp/WA: 0812-9844-0120</p>
              <div className="border-b border-dashed border-slate-300 my-3"></div>
            </div>

            {/* Metadata Rows */}
            <div className="space-y-1 text-xs mb-4">
              <div className="flex justify-between">
                <span>No. Nota:</span>
                <span className="font-bold">{transaction.invoiceNumber}</span>
              </div>
              <div className="flex justify-between">
                <span>Tanggal:</span>
                <span>{formatDate(transaction.createdAt)}</span>
              </div>
              <div className="flex justify-between">
                <span>Kasir/Tek:</span>
                <span>{transaction.technicianName || 'Alex'}</span>
              </div>
              <div className="flex justify-between">
                <span>Pelanggan:</span>
                <span className="font-semibold">{transaction.customerName}</span>
              </div>
              <div className="flex justify-between">
                <span>No. HP:</span>
                <span>{transaction.customerPhone}</span>
              </div>
              <div className="flex justify-between">
                <span>Device/HP:</span>
                <span className="font-bold">{transaction.deviceModel}</span>
              </div>
              <div className="flex justify-between">
                <span>Kerusakan:</span>
                <span className="bg-amber-100 text-amber-900 px-1 py-0.5 rounded font-sans scale-95 origin-right">{transaction.damageType}</span>
              </div>
              {transaction.description && (
                <div className="mt-1 text-slate-500 italic leading-relaxed">
                  Ket: {transaction.description}
                </div>
              )}
            </div>

            <div className="border-b border-dashed border-slate-300 my-3"></div>

            {/* Rincian item */}
            <div className="space-y-2 text-xs mb-4">
              <div className="font-bold text-slate-700 tracking-wider">RINCIAN KERJA & SPAREPARTS:</div>
              
              {/* Spareparts List */}
              {transaction.spareparts.length > 0 ? (
                transaction.spareparts.map((p, index) => (
                  <div key={p.id || index} className="flex justify-between items-start">
                    <span className="max-w-[70%] text-slate-700">{p.name}</span>
                    <span className="text-slate-900">{formatRp(p.price)}</span>
                  </div>
                ))
              ) : (
                <div className="text-slate-400 italic">Tidak ada sparepart tambahan</div>
              )}

              {/* Jasa service */}
              <div className="flex justify-between pt-1 border-t border-slate-100">
                <span className="text-slate-700">Jasa Teknisi ({transaction.damageType})</span>
                <span className="text-slate-900">{formatRp(transaction.technicianFee)}</span>
              </div>
            </div>

            <div className="border-b border-dashed border-slate-300 my-3"></div>

            {/* Calculation Blocks */}
            <div className="space-y-1.5 text-xs text-right select-none">
              <div className="flex justify-between">
                <span className="text-slate-500">Subtotal:</span>
                <span>{formatRp(subtotalBeforeDiscount)}</span>
              </div>
              {transaction.discount > 0 && (
                <div className="flex justify-between text-rose-600">
                  <span>Diskon:</span>
                  <span>-{formatRp(transaction.discount)}</span>
                </div>
              )}
              {transaction.usePpn && (
                <div className="flex justify-between text-slate-500">
                  <span>PPN (11%):</span>
                  <span>{formatRp(ppnAmount)}</span>
                </div>
              )}
              
              <div className="flex justify-between text-sm font-bold pt-1.5 border-t border-slate-200 text-slate-900">
                <span>TOTAL AKHIR:</span>
                <span className="text-[#FF6B00]">{formatRp(grandTotal)}</span>
              </div>
            </div>

            {/* Payment Info */}
            <div className="mt-5 p-2 bg-slate-50 rounded border border-slate-200 text-xs">
              <div className="flex justify-between">
                <span>Metode Bayar:</span>
                <span className="font-bold">{transaction.paymentMethod} {transaction.bankName ? `(${transaction.bankName})` : ''}</span>
              </div>
              <div className="flex justify-between items-center mt-1">
                <span>Status:</span>
                <span className={`px-1.5 py-0.5 rounded font-bold text-[10px] ${
                  transaction.paymentStatus === 'Lunas' || transaction.paymentStatus === 'Selesai'
                    ? 'bg-emerald-100 text-emerald-800' 
                    : 'bg-rose-100 text-rose-800'
                }`}>
                  {transaction.paymentStatus.toUpperCase()}
                </span>
              </div>
              
              {transaction.paymentMethod === 'CASH' && (
                <>
                  <div className="flex justify-between mt-1 pt-1 border-t border-dashed border-slate-200">
                    <span>Tunai Diterima:</span>
                    <span>{formatRp(transaction.receivedAmount)}</span>
                  </div>
                  <div className="flex justify-between font-bold text-slate-800">
                    <span>Kembalian:</span>
                    <span>{formatRp(changeAmount)}</span>
                  </div>
                </>
              )}
            </div>

            {/* Footer TnC */}
            <div className="text-center mt-6 text-[10px] text-slate-500 space-y-1 leading-normal">
              <div className="border-b border-dashed border-slate-300 my-3"></div>
              <p className="font-bold text-slate-800">PERHATIAN / SYARAT GARANSI:</p>
              <p>1. Garansi servis berlaku selama 30 Hari sejak tgl pengambilan.</p>
              <p>2. Garansi hanya mencakup part yang diganti.</p>
              <p>3. Hilang/jatuh, masuk air, atau segel rusak membatalkan garansi.</p>
              <p className="text-slate-700 italic font-medium mt-2">"Senang Melayani Anda di Kalibata"</p>
            </div>
          </div>

          <div className="mt-4 text-center print:hidden">
            <p className="text-xs text-slate-400">
              *Printer Thermal disarankan disetel ke kertas lebar 58mm atau 80mm.
            </p>
          </div>
        </div>

        {/* Bank accounts references - Screen ONLY */}
        <div className="p-4 bg-slate-950 border-t border-slate-800 print:hidden">
          <h3 className="text-xs font-semibold text-slate-400 mb-2 uppercase tracking-tight">Akun Bank Berdikari Cell untuk Transfer</h3>
          <div className="grid grid-cols-2 gap-2">
            {REKENING_TOKO.map(rek => (
              <div key={rek.bank} className="p-2 bg-slate-900 border border-slate-800 rounded-lg text-xs">
                <div className="flex justify-between font-bold">
                  <span className="text-[#FF6B00]">{rek.bank}</span>
                  <span className="text-slate-300 select-all">{rek.nomor}</span>
                </div>
                <div className="text-[10px] text-slate-500 mt-0.5">{rek.atasNama}</div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
