/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { Plus, Trash2, Sparkles, AlertCircle, ShoppingBag, CreditCard, DollarSign, QrCode } from 'lucide-react';
import { DAMAGE_PRESETS, ServiceTransaction, SparepartItem, REKENING_TOKO } from '../types';

interface BillingFormProps {
  onAddTransaction: (tx: ServiceTransaction) => void;
  lastInvoiceIndex: number; // For autosuggesting incrementing invoice/nota numbers
}

export default function BillingForm({ onAddTransaction, lastInvoiceIndex }: BillingFormProps) {
  // 1. Customer Details Group
  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [invoiceNumber, setInvoiceNumber] = useState('');
  const [deviceModel, setDeviceModel] = useState('');
  const [damageType, setDamageType] = useState('LCD / Layar');
  const [description, setDescription] = useState('');
  const [technicianName, setTechnicianName] = useState('Alex');

  // 2. Fees & Spareparts Group
  const [spareparts, setSpareparts] = useState<SparepartItem[]>([
    { id: 'sp-init', name: 'LCD Assembly Original', price: 450000 }
  ]);
  const [technicianFee, setTechnicianFee] = useState<number>(150000);
  const [discount, setDiscount] = useState<number>(0);
  const [usePpn, setUsePpn] = useState(false);

  // Custom tool inputs for adding a single sparepart
  const [newPartName, setNewPartName] = useState('');
  const [newPartPrice, setNewPartPrice] = useState<number>(0);

  // 3. Payment Method Group
  const [paymentMethod, setPaymentMethod] = useState<'CASH' | 'TRANSFER' | 'QRIS'>('CASH');
  const [bankName, setBankName] = useState('BCA');
  const [receivedAmount, setReceivedAmount] = useState<number>(0);
  const [paymentStatus, setPaymentStatus] = useState<'Lunas' | 'Belum Lunas'>('Lunas');

  // Form error UI
  const [errors, setErrors] = useState<{ [key: string]: string }>({});

  // Triggering automatic invoice sequence number
  useEffect(() => {
    const today = new Date();
    const yy = today.getFullYear().toString().substring(2);
    const mm = String(today.getMonth() + 1).padStart(2, '0');
    const dd = String(today.getDate()).padStart(2, '0');
    const seq = String(lastInvoiceIndex + 1).padStart(2, '0');
    setInvoiceNumber(`BDK-${yy}${mm}${dd}-${seq}`);
  }, [lastInvoiceIndex]);

  // Handle damage dropdown changes - adjust presets automatically to help speed up operator workflow
  const handleDamageChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const targetType = e.target.value;
    setDamageType(targetType);

    const preset = DAMAGE_PRESETS.find(p => p.type === targetType);
    if (preset) {
      setTechnicianFee(preset.suggestedTechnicianFee);
      if (preset.suggestedPartsPrice > 0) {
        setSpareparts([
          {
            id: 'sp-' + Date.now(),
            name: preset.suggestedPartsName,
            price: preset.suggestedPartsPrice
          }
        ]);
      } else {
        setSpareparts([]);
      }
    }
  };

  // Add customized spare part
  const handleAddSparepart = () => {
    if (!newPartName.trim()) {
      setErrors(prev => ({ ...prev, sparepart: 'Nama sparepart tidak boleh kosong' }));
      return;
    }
    const newPart: SparepartItem = {
      id: 'sp-' + Date.now(),
      name: newPartName.trim(),
      price: newPartPrice
    };
    setSpareparts(prev => [...prev, newPart]);
    setNewPartName('');
    setNewPartPrice(0);
    // clear error
    setErrors(prev => {
      const copy = { ...prev };
      delete copy.sparepart;
      return copy;
    });
  };

  // Remove spare part
  const handleRemoveSparepart = (id: string) => {
    setSpareparts(prev => prev.filter(p => p.id !== id));
  };

  // Calculate costs real-time
  const partsSum = spareparts.reduce((sum, item) => sum + item.price, 0);
  const totalBeforeDiscount = partsSum + Number(technicianFee);
  const subtotal = totalBeforeDiscount - Number(discount);
  const ppnAmount = usePpn ? Math.round(subtotal * 0.11) : 0;
  const grandTotal = Math.max(0, subtotal + ppnAmount);
  const changeAmount = grandTotal > 0 && receivedAmount >= grandTotal ? receivedAmount - grandTotal : 0;

  // Auto-fill cash payment amount to total on change for quick click
  const fillExactAmount = () => {
    setReceivedAmount(grandTotal);
  };
  const fillRoundAmount = (multiplier = 50000) => {
    const rounded = Math.ceil(grandTotal / multiplier) * multiplier;
    setReceivedAmount(rounded);
  };

  // Validate and submit invoice
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const newErrors: { [key: string]: string } = {};

    if (!customerName.trim()) newErrors.customerName = 'Nama pelanggan wajib diisi';
    if (!customerPhone.trim()) newErrors.customerPhone = 'Nomor HP pelanggan wajib diisi';
    if (!deviceModel.trim()) newErrors.deviceModel = 'Merek & tipe handphone wajib diisi';
    if (!invoiceNumber.trim()) newErrors.invoiceNumber = 'Nomor nota/antrian wajib diisi';

    if (paymentMethod === 'CASH' && paymentStatus === 'Lunas' && receivedAmount < grandTotal) {
      newErrors.receivedAmount = 'Jumlah bayar kurang dari total transaksi';
    }

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      // Scroll to error view
      const firstError = document.getElementById('billing-form-container');
      if (firstError) firstError.scrollIntoView({ behavior: 'smooth' });
      return;
    }

    // Success! Prepare entity.
    const transaction: ServiceTransaction = {
      id: 'tx-' + Date.now(),
      invoiceNumber: invoiceNumber.trim(),
      customerName: customerName.trim(),
      customerPhone: customerPhone.trim(),
      deviceModel: deviceModel.trim(),
      damageType,
      description: description.trim(),
      spareparts,
      technicianFee: Number(technicianFee),
      discount: Number(discount),
      usePpn,
      paymentMethod,
      paymentStatus,
      bankName: paymentMethod === 'TRANSFER' ? bankName : undefined,
      receivedAmount: paymentMethod === 'CASH' ? Number(receivedAmount) : grandTotal,
      createdAt: new Date().toISOString(),
      technicianName
    };

    onAddTransaction(transaction);

    // Reset customer-related fields for subsequent transactions, increments sequence automatically
    setCustomerName('');
    setCustomerPhone('');
    setDeviceModel('');
    setDescription('');
    setSpareparts([{ id: 'sp-init-' + Date.now(), name: 'LCD Assembly Original', price: 450000 }]);
    setTechnicianFee(150000);
    setDiscount(0);
    setUsePpn(false);
    setReceivedAmount(0);
    setPaymentStatus('Lunas');
    setErrors({});
  };

  return (
    <form 
      id="billing-form-container"
      onSubmit={handleSubmit} 
      className="space-y-6 text-slate-200"
    >
      {/* 1. SEKTOR INFORMASI PELANGGAN & DEVICE */}
      <div className="bg-[#112239] border border-slate-800 rounded-2xl p-6 shadow-lg">
        <div className="flex items-center gap-3 border-b border-slate-800 pb-4 mb-5">
          <div className="p-2 rounded-lg bg-orange-500/10 text-[#FF6B00]">
            <Sparkles className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-lg font-bold text-white tracking-tight">Formulir Service & Pelanggan</h2>
            <p className="text-xs text-slate-400">Isi data pelanggan, perangkat, dan keluhan HP.</p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          
          {/* Kelompok Input Kiri */}
          <div className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1.5">No. Nota / Antrian</label>
              <input
                type="text"
                id="invoice-input"
                className="w-full px-4 py-2.5 bg-[#0A1628] border border-slate-800 rounded-xl text-white font-mono focus:border-orange-500 focus:ring-1 focus:ring-orange-500 transition-all outline-none"
                placeholder="Contoh: BDK-230526-01"
                value={invoiceNumber}
                onChange={(e) => setInvoiceNumber(e.target.value)}
              />
              {errors.invoiceNumber && <p className="text-rose-500 text-xs mt-1 flex items-center gap-1"><AlertCircle className="w-3 h-3" /> {errors.invoiceNumber}</p>}
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1.5">Nama Pelanggan <span className="text-orange-500">*</span></label>
              <input
                type="text"
                id="customer-name-input"
                className="w-full px-4 py-2.5 bg-[#0A1628] border border-slate-800 rounded-xl text-white focus:border-orange-500 focus:ring-1 focus:ring-orange-500 transition-all outline-none"
                placeholder="Nama lengkap pelanggan"
                value={customerName}
                onChange={(e) => {
                  setCustomerName(e.target.value);
                  if (errors.customerName) setErrors(prev => ({ ...prev, customerName: '' }));
                }}
              />
              {errors.customerName && <p className="text-rose-500 text-xs mt-1 flex items-center gap-1"><AlertCircle className="w-3 h-3" /> {errors.customerName}</p>}
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1.5">No. HP / WhatsApp <span className="text-orange-500">*</span></label>
              <input
                type="text"
                id="customer-phone-input"
                className="w-full px-4 py-2.5 bg-[#0A1628] border border-slate-800 rounded-xl text-white focus:border-orange-500 focus:ring-1 focus:ring-orange-500 transition-all outline-none font-mono"
                placeholder="Contoh: 081234567890"
                value={customerPhone}
                onChange={(e) => {
                  setCustomerPhone(e.target.value);
                  if (errors.customerPhone) setErrors(prev => ({ ...prev, customerPhone: '' }));
                }}
              />
              {errors.customerPhone && <p className="text-rose-500 text-xs mt-1 flex items-center gap-1"><AlertCircle className="w-3 h-3" /> {errors.customerPhone}</p>}
            </div>
          </div>

          {/* Kelompok Input Kanan */}
          <div className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1.5">Tipe HP / Perangkat <span className="text-orange-500">*</span></label>
              <input
                type="text"
                id="device-model-input"
                className="w-full px-4 py-2.5 bg-[#0A1628] border border-slate-800 rounded-xl text-white focus:border-orange-500 focus:ring-1 focus:ring-orange-500 transition-all outline-none"
                placeholder="Contoh: Samsung Galaxy A54 5G"
                value={deviceModel}
                onChange={(e) => {
                  setDeviceModel(e.target.value);
                  if (errors.deviceModel) setErrors(prev => ({ ...prev, deviceModel: '' }));
                }}
              />
              {errors.deviceModel && <p className="text-rose-500 text-xs mt-1 flex items-center gap-1"><AlertCircle className="w-3 h-3" /> {errors.deviceModel}</p>}
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1.5">Jenis Kerusakan</label>
              <select
                id="damage-type-select"
                className="w-full px-4 py-2.5 bg-[#0A1628] border border-slate-800 rounded-xl text-white focus:border-orange-500 focus:ring-1 focus:ring-orange-500 transition-all outline-none cursor-pointer"
                value={damageType}
                onChange={handleDamageChange}
              >
                {DAMAGE_PRESETS.map((preset) => (
                  <option key={preset.type} value={preset.type} className="bg-[#0A1628] text-white">
                    {preset.type} ({preset.label})
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1.5">Nama Teknisi</label>
              <select
                id="technician-name-select"
                className="w-full px-4 py-2.5 bg-[#0A1628] border border-slate-800 rounded-xl text-white focus:border-orange-500 focus:ring-1 focus:ring-orange-500 transition-all outline-none"
                value={technicianName}
                onChange={(e) => setTechnicianName(e.target.value)}
              >
                <option value="Alex">Alex (Hardware Expert)</option>
                <option value="Rian">Rian (Software & Apple Specialist)</option>
                <option value="Rudi">Rudi (Senior Hardware Tech)</option>
              </select>
            </div>
          </div>
        </div>

        {/* Textarea Detail / Deskripsi */}
        <div className="mt-4">
          <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1.5">Detail Kerusakan / Catatan Tambahan (Opsional)</label>
          <textarea
            id="damage-description-input"
            rows={2}
            className="w-full px-4 py-3 bg-[#0A1628] border border-slate-800 rounded-xl text-white focus:border-orange-500 focus:ring-1 focus:ring-orange-500 transition-all outline-none text-sm placeholder:text-slate-500"
            placeholder="Contoh: Jatuh ke air, indikator charger kedip, layar pecah bagian atas..."
            value={description}
            onChange={(e) => setDescription(e.target.value)}
          ></textarea>
        </div>
      </div>

      {/* 2. RINCIAN BIAYA & KOMPONEN SPAREPARTS */}
      <div className="bg-[#112239] border border-slate-800 rounded-2xl p-6 shadow-lg">
        <div className="flex items-center justify-between border-b border-slate-800 pb-4 mb-5">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-lg bg-emerald-500/10 text-emerald-400">
              <ShoppingBag className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-white tracking-tight">Rincian Komponen & Jasa</h2>
              <p className="text-xs text-slate-400">Pasang sparepart tambahan dan biaya tukang service.</p>
            </div>
          </div>
        </div>

        {/* List of Spareparts */}
        <div className="space-y-3 mb-5">
          <label className="block text-xs font-bold text-slate-300 uppercase tracking-wider">Tabel Spareparts Terpasang</label>
          {spareparts.length === 0 ? (
            <div className="text-center p-4 bg-[#0A1628] border border-dashed border-slate-800 rounded-xl text-slate-500 italic text-sm">
              Tidak ada sparepart terdaftar. Tambahkan item di bawah jika diperlukan.
            </div>
          ) : (
            <div className="overflow-x-auto rounded-xl border border-slate-800">
              <table className="w-full text-sm text-left font-mono">
                <thead className="bg-[#0A1628] text-xs text-slate-400 uppercase">
                  <tr>
                    <th className="px-4 py-2 font-semibold">Nama Suku Cadang</th>
                    <th className="px-4 py-2 font-semibold text-right">Harga Satuan</th>
                    <th className="px-4 py-2 font-semibold text-center w-16">Aksi</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800">
                  {spareparts.map((item, index) => (
                    <tr key={item.id || index} className="hover:bg-slate-900/40">
                      <td className="px-4 py-3 text-slate-200">{item.name}</td>
                      <td className="px-4 py-3 text-right font-medium text-[#FF6B00]">
                        {new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', minimumFractionDigits: 0 }).format(item.price)}
                      </td>
                      <td className="px-4 py-3 text-center">
                        <button
                          type="button"
                          id={`remove-part-${index}`}
                          onClick={() => handleRemoveSparepart(item.id)}
                          className="p-1 rounded text-rose-400 hover:bg-rose-500/10 transition-colors"
                          title="Hapus Suku Cadang"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* Add Sparepart Mini Box */}
        <div className="bg-[#0A1628]/80 p-4 rounded-xl border border-slate-800 grid grid-cols-1 sm:grid-cols-12 gap-3 items-end">
          <div className="sm:col-span-7">
            <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">Nama Suku Cadang / Tambahan</label>
            <input
              type="text"
              id="new-part-name-input"
              className="w-full px-3 py-1.5 bg-[#112239] border border-slate-800 rounded-lg text-white text-xs outline-none focus:border-orange-500"
              placeholder="Contoh: Backdoor Casing Realme"
              value={newPartName}
              onChange={(e) => setNewPartName(e.target.value)}
            />
          </div>
          <div className="sm:col-span-3">
            <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">Harga (Rp)</label>
            <input
              type="number"
              id="new-part-price-input"
              className="w-full px-3 py-1.5 bg-[#112239] border border-slate-800 rounded-lg text-white font-mono text-xs outline-none focus:border-orange-500"
              placeholder="0"
              value={newPartPrice || ''}
              onChange={(e) => setNewPartPrice(Number(e.target.value))}
            />
          </div>
          <div className="sm:col-span-2">
            <button
              type="button"
              id="add-part-btn"
              onClick={handleAddSparepart}
              className="w-full flex items-center justify-center gap-1.5 py-1.5 bg-[#1E3A8A] text-white text-xs font-semibold rounded-lg hover:bg-blue-800 transition-colors cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              Tambah
            </button>
          </div>
          {errors.sparepart && <p className="text-rose-500 text-xs sm:col-span-12 mt-1 flex items-center gap-1"><AlertCircle className="w-3" /> {errors.sparepart}</p>}
        </div>

        {/* Technical Fees & Direct Discount Controls */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mt-5 pt-4 border-t border-slate-800">
          <div>
            <label className="block text-xs font-semibold text-slate-300 uppercase tracking-widest mb-1">Biaya Jasa Teknisi (Rp)</label>
            <input
              type="number"
              id="technician-fee-input"
              className="w-full px-4 py-2 bg-[#0A1628] border border-slate-800 rounded-xl text-white font-semibold font-mono focus:border-orange-500 transition-all outline-none text-sm"
              placeholder="0"
              value={technicianFee || ''}
              onChange={(e) => setTechnicianFee(Number(e.target.value))}
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-300 uppercase tracking-widest mb-1">Potongan Diskon (Rp)</label>
            <input
              type="number"
              id="discount-input"
              className="w-full px-4 py-2 bg-[#0A1628] border border-slate-800 rounded-xl text-rose-400 font-semibold font-mono focus:border-orange-500 transition-all outline-none text-sm"
              placeholder="0"
              value={discount || ''}
              onChange={(e) => setDiscount(Number(e.target.value))}
            />
          </div>
        </div>

        {/* VAT Tax Configurator & Total Calculator Panel */}
        <div className="bg-[#0A1628] p-5 rounded-2xl border border-slate-800 mt-6 space-y-3.5 select-none">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <label htmlFor="vat-toggle" className="text-xs font-semibold text-slate-300 uppercase tracking-wider cursor-pointer">
                Kenakan Transaksi PPN (11%)
              </label>
            </div>
            <button
              type="button"
              id="vat-toggle-btn"
              onClick={() => setUsePpn(!usePpn)}
              className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none ${
                usePpn ? 'bg-[#FF6B00]' : 'bg-slate-700'
              }`}
            >
              <span className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow-lg ring-0 transition duration-200 ease-in-out ${
                usePpn ? 'translate-x-5' : 'translate-x-0'
              }`} />
            </button>
          </div>

          <div className="space-y-1 text-xs border-t border-slate-800 pt-3 text-slate-400 font-mono">
            <div className="flex justify-between">
              <span>Subtotal Suku Cadang:</span>
              <span className="text-slate-200">{new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', minimumFractionDigits: 0 }).format(partsSum)}</span>
            </div>
            <div className="flex justify-between">
              <span>Jasa Service Teknisi:</span>
              <span className="text-slate-200">{new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', minimumFractionDigits: 0 }).format(technicianFee)}</span>
            </div>
            {discount > 0 && (
              <div className="flex justify-between text-rose-400">
                <span>Diskon Langsung:</span>
                <span>-{new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', minimumFractionDigits: 0 }).format(discount)}</span>
              </div>
            )}
            {usePpn && (
              <div className="flex justify-between">
                <span>Pajak Hasil PPN (11%):</span>
                <span className="text-slate-200">{new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', minimumFractionDigits: 0 }).format(ppnAmount)}</span>
              </div>
            )}
          </div>

          {/* Real-time Grand Total */}
          <div className="flex items-center justify-between border-t border-slate-800/80 pt-3">
            <div className="text-xs font-bold text-slate-300">ESTIMASI TOTAL TAGIHAN:</div>
            <div className="text-2xl font-black text-[#FF6B00] font-mono">
              {new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', minimumFractionDigits: 0 }).format(grandTotal)}
            </div>
          </div>
        </div>
      </div>

      {/* 3. METODE PEMBAYARAN SELECTION */}
      <div className="bg-[#112239] border border-slate-800 rounded-2xl p-6 shadow-lg">
        <div className="flex items-center gap-3 border-b border-slate-800 pb-4 mb-5">
          <div className="p-2 rounded-lg bg-orange-500/10 text-[#FF6B00]">
            <CreditCard className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-lg font-bold text-white tracking-tight">Metode & Kelebihan Pembayaran</h2>
            <p className="text-xs text-slate-400">Pilih skema bayar, masukan nominal, dan verifikasi lunas.</p>
          </div>
        </div>

        {/* Horizontal tabs */}
        <div className="grid grid-cols-3 gap-2.5 mb-5">
          <button
            type="button"
            id="pay-cash-tab"
            onClick={() => {
              setPaymentMethod('CASH');
              setPaymentStatus('Lunas');
            }}
            className={`flex flex-col items-center justify-center p-3 rounded-xl border transition-all text-xs font-semibold gap-1.5 cursor-pointer ${
              paymentMethod === 'CASH'
                ? 'bg-[#1E3A8A] border-[#FF6B00] text-white shadow'
                : 'bg-[#0A1628] border-slate-800 text-slate-400 hover:text-white hover:border-slate-700'
            }`}
          >
            <DollarSign className="w-4.5 h-4.5" />
            <span>Tunai (Cash)</span>
          </button>

          <button
            type="button"
            id="pay-transfer-tab"
            onClick={() => {
              setPaymentMethod('TRANSFER');
              setPaymentStatus('Lunas');
            }}
            className={`flex flex-col items-center justify-center p-3 rounded-xl border transition-all text-xs font-semibold gap-1.5 cursor-pointer ${
              paymentMethod === 'TRANSFER'
                ? 'bg-[#1E3A8A] border-[#FF6B00] text-white shadow'
                : 'bg-[#0A1628] border-slate-800 text-slate-400 hover:text-white hover:border-slate-700'
            }`}
          >
            <CreditCard className="w-4.5 h-4.5" />
            <span>Transfer Bank</span>
          </button>

          <button
            type="button"
            id="pay-qris-tab"
            onClick={() => {
              setPaymentMethod('QRIS');
              setPaymentStatus('Lunas');
            }}
            className={`flex flex-col items-center justify-center p-3 rounded-xl border transition-all text-xs font-semibold gap-1.5 cursor-pointer ${
              paymentMethod === 'QRIS'
                ? 'bg-[#1E3A8A] border-[#FF6B00] text-white shadow font-bold'
                : 'bg-[#0A1628] border-slate-800 text-slate-400 hover:text-white hover:border-slate-700'
            }`}
          >
            <QrCode className="w-4.5 h-4.5" />
            <span>QRIS Digital</span>
          </button>
        </div>

        {/* Dynamic Payment Panel Body */}
        <div className="p-4 bg-[#0A1628]/90 border border-slate-800 rounded-xl space-y-4">
          
          {/* Method: CASH */}
          {paymentMethod === 'CASH' && (
            <div className="space-y-3.5">
              <div className="flex items-center justify-between">
                <span className="text-xs text-slate-400">Metode Bayar aktif: <b className="text-white">TUNAI / CASH</b></span>
                <span className="text-[10px] bg-emerald-500/10 text-emerald-400 px-2 py-0.5 rounded-full font-bold">Proses Instan</span>
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wide mb-1.5">Jumlah Uang Diterima (Rp)</label>
                  <input
                    type="number"
                    id="received-amount-input"
                    className="w-full px-4 py-2.5 bg-[#112239] border border-slate-800 rounded-xl text-emerald-400 font-bold font-mono focus:border-emerald-500 outline-none text-base"
                    placeholder="0"
                    value={receivedAmount || ''}
                    onChange={(e) => setReceivedAmount(Number(e.target.value))}
                  />
                  {errors.receivedAmount && <p className="text-rose-500 text-xs mt-1 flex items-center gap-1"><AlertCircle className="w-3 h-3" /> {errors.receivedAmount}</p>}
                </div>

                {/* Return amount box */}
                <div className="p-3 bg-[#112239]/80 border border-slate-800 rounded-xl flex flex-col justify-center">
                  <span className="text-[10px] font-bold text-slate-400 uppercase">Kembalian Kasir (Sisa)</span>
                  <span className={`text-xl font-bold font-mono ${changeAmount > 0 ? 'text-emerald-400' : 'text-slate-500'}`}>
                    {new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', minimumFractionDigits: 0 }).format(changeAmount)}
                  </span>
                </div>
              </div>

              {/* Quick cash denomination buttons */}
              <div className="flex flex-wrap gap-1.5 pt-1.5">
                <button
                  type="button"
                  id="cash-exact-btn"
                  onClick={fillExactAmount}
                  className="px-2.5 py-1 text-[11px] bg-slate-800 hover:bg-slate-700 text-slate-200 rounded font-semibold cursor-pointer"
                >
                  Uang Pas
                </button>
                <button
                  type="button"
                  id="cash-round-50-btn"
                  onClick={() => fillRoundAmount(50000)}
                  className="px-2.5 py-1 text-[11px] bg-slate-800 hover:bg-slate-700 text-slate-200 rounded font-semibold cursor-pointer"
                >
                  Bulatkan Kelipatan 50k
                </button>
                <button
                  type="button"
                  id="cash-round-100-btn"
                  onClick={() => fillRoundAmount(100000)}
                  className="px-2.5 py-1 text-[11px] bg-slate-800 hover:bg-slate-700 text-slate-200 rounded font-semibold cursor-pointer"
                >
                  Kelipatan 100k
                </button>
              </div>
            </div>
          )}

          {/* Method: TRANSFER */}
          {paymentMethod === 'TRANSFER' && (
            <div className="space-y-4">
              <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-1.5">
                <span className="text-xs text-slate-400">Metode Bayar aktif: <b className="text-white">TRANSFER BANK</b></span>
                <div>
                  <label className="text-xs text-slate-400 mr-2">Pilih Bank Tujuan:</label>
                  <select
                    id="bank-name-select"
                    className="bg-[#112239] border border-slate-800 text-slate-200 text-xs rounded px-2 py-1 outline-none font-bold"
                    value={bankName}
                    onChange={(e) => setBankName(e.target.value)}
                  >
                    <option value="BCA">BCA - Mandiri</option>
                    <option value="Mandiri">Mandiri</option>
                    <option value="BRI">BRI</option>
                    <option value="BNI">BNI</option>
                  </select>
                </div>
              </div>

              {/* Bank Account Info Box */}
              {(() => {
                const activeRek = REKENING_TOKO.find(r => r.bank.toLowerCase() === bankName.toLowerCase()) || REKENING_TOKO[0];
                return (
                  <div className="p-3 bg-[#112239] rounded-xl border border-slate-800 flex items-center justify-between text-xs">
                    <div>
                      <div className="font-bold text-orange-400 uppercase text-[10px] tracking-wide mb-1">REKENING BERDIKARI CELL:</div>
                      <div className="text-sm font-bold text-white tracking-widest font-mono select-all select-text">{activeRek.nomor}</div>
                      <div className="text-slate-400 text-[10px] mt-0.5">Atas Nama: <b className="text-slate-200">{activeRek.atasNama}</b></div>
                    </div>
                    <button
                      type="button"
                      id="copy-rek-btn"
                      onClick={() => {
                        navigator.clipboard.writeText(activeRek.nomor);
                        alert(`Nomor rekening ${activeRek.bank} (${activeRek.nomor}) berhasil disalin!`);
                      }}
                      className="px-2.5 py-1 text-[10px] bg-slate-800 hover:bg-slate-700 text-[#FF6B00] rounded-lg font-bold border border-slate-700 cursor-pointer"
                    >
                      Salin No Rek
                    </button>
                  </div>
                );
              })()}
            </div>
          )}

          {/* Method: QRIS */}
          {paymentMethod === 'QRIS' && (
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs text-slate-400">Metode Bayar aktif: <b className="text-white font-extrabold">QRIS DIGITAL</b></span>
                <span className="text-[10px] bg-orange-500/10 text-[#FF6B00] px-2 py-0.5 rounded-full font-sans font-bold">Layanan Instan QR</span>
              </div>

              {/* Gorgeous QRIS Graphic */}
              <div className="flex flex-col items-center justify-center p-4 bg-white rounded-xl text-slate-900 border border-slate-200 max-w-xs mx-auto shadow-sm">
                {/* QRIS BRAND HEADER */}
                <div className="flex justify-between items-center w-full max-w-[150px] mb-2">
                  <span className="text-[8px] font-black tracking-widest text-[#013580] uppercase">QRIS</span>
                  <span className="text-[6px] tracking-tighter text-slate-500 font-sans uppercase">GPN / INDONESIA</span>
                </div>
                
                {/* QR Sized Vector / Box */}
                <div className="relative p-2 bg-white border border-slate-300 rounded mb-2">
                  <svg className="w-36 h-36" viewBox="0 0 100 100" fill="none">
                    {/* QR Code pattern generator mockup */}
                    <rect width="100" height="100" fill="white" />
                    {/* Corners anchor squares */}
                    <rect x="5" y="5" width="22" height="22" fill="black" />
                    <rect x="8" y="8" width="16" height="16" fill="white" />
                    <rect x="11" y="11" width="10" height="10" fill="black" />

                    <rect x="73" y="5" width="22" height="22" fill="black" />
                    <rect x="76" y="7" width="16" height="16" fill="white" />
                    <rect x="79" y="10" width="10" height="10" fill="black" />

                    <rect x="5" y="73" width="22" height="22" fill="black" />
                    <rect x="8" y="76" width="16" height="16" fill="white" />
                    <rect x="11" y="79" width="10" height="10" fill="black" />
                    
                    {/* Centers and scattered pixels */}
                    <rect x="40" y="40" width="20" height="20" fill="black" />
                    <rect x="43" y="43" width="14" height="14" fill="white" />
                    <rect x="47" y="47" width="6" height="6" fill="black" />

                    <rect x="30" y="10" width="8" height="6" fill="black" />
                    <rect x="45" y="15" width="16" height="4" fill="black" />
                    <rect x="35" y="25" width="10" height="10" fill="black" />
                    
                    <rect x="10" y="35" width="14" height="10" fill="black" />
                    <rect x="12" y="52" width="15" height="15" fill="black" />

                    <rect x="73" y="32" width="20" height="6" fill="black" />
                    <rect x="82" y="45" width="8" height="22" fill="black" />
                    <rect x="68" y="55" width="8" height="10" fill="black" />
                    <rect x="55" y="75" width="15" height="18" fill="black" />

                    {/* Blue central lock */}
                    <rect x="45" y="45" width="10" height="10" fill="#FF6B00" />
                    <rect x="47" y="47" width="6" height="6" fill="#1E3A8A" />
                  </svg>
                  <div className="absolute inset-0 flex items-center justify-center pointer-events-none scale-90">
                    <span className="bg-white text-[7px] text-[#FF6B00] font-bold px-1 py-0.5 rounded shadow-xs border border-slate-100 font-sans tracking-wide">QD9221102</span>
                  </div>
                </div>

                <div className="text-center">
                  <p className="text-[10px] font-black tracking-wide text-slate-800 uppercase">BERDIKARI CELL</p>
                  <p className="text-[7px] text-slate-500 font-sans tracking-tight">NMID: ID10202998311</p>
                </div>
              </div>
            </div>
          )}

          {/* Financial Completion Status Toggle */}
          <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-3 pt-3 border-t border-slate-800">
            <span className="text-xs text-slate-400">Pilih Status Mutasi:</span>
            <div className="flex gap-2">
              <button
                type="button"
                id="status-lunas-btn"
                onClick={() => setPaymentStatus('Lunas')}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                  paymentStatus === 'Lunas'
                    ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/30'
                    : 'bg-[#112239] text-slate-400 border border-slate-800'
                }`}
              >
                ● LUNAS (Diambil & Bayar)
              </button>
              <button
                type="button"
                id="status-belum-lunas-btn"
                onClick={() => setPaymentStatus('Belum Lunas')}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                  paymentStatus === 'Belum Lunas'
                    ? 'bg-rose-500/10 text-rose-400 border border-rose-500/30'
                    : 'bg-[#112239] text-slate-400 border border-slate-800'
                }`}
              >
                ○ BELUM LUNAS (Dalam Proses)
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* SUBMISSION ACTUATOR */}
      <button
        type="submit"
        id="submit-transaction-btn"
        className="w-full flex justify-center items-center py-4 px-6 bg-[#FF6B00] hover:bg-orange-600 text-white font-black text-base uppercase rounded-2xl cursor-pointer shadow-lg hover:shadow-orange-500/10 transition-all select-none"
      >
        Konfirmasi & Bayar Lunas (Konfirmasi Transaksi)
      </button>
    </form>
  );
}
