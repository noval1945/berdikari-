/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export interface SparepartItem {
  id: string;
  name: string;
  price: number;
}

export interface ServiceTransaction {
  id: string;
  invoiceNumber: string; // Nota Service / Antrian
  customerName: string;
  customerPhone: string;
  deviceModel: string; // e.g., "Samsung Galaxy A54"
  damageType: string; // Dropdown: LCD, Baterai, Charging, Software, etc.
  description: string; // Catatan kerusakan tambahan
  spareparts: SparepartItem[];
  technicianFee: number;
  discount: number;
  usePpn: boolean; // PPN 11%
  paymentMethod: 'CASH' | 'TRANSFER' | 'QRIS';
  paymentStatus: 'Lunas' | 'Selesai' | 'Belum Lunas';
  bankName?: string; // BCA, Mandiri, BRI, BNI dll.
  receivedAmount: number; // Jumlah yang dibayar (untuk cash kembalian)
  createdAt: string; // ISO string atau format tanggal
  technicianName?: string; // Nama teknisi yang mengerjakan
}

export interface DamagePreset {
  type: string;
  suggestedPartsName: string;
  suggestedPartsPrice: number;
  suggestedTechnicianFee: number;
  label: string;
}

export const DAMAGE_PRESETS: DamagePreset[] = [
  {
    type: "LCD / Layar",
    suggestedPartsName: "LCD Assembly Original",
    suggestedPartsPrice: 450000,
    suggestedTechnicianFee: 150000,
    label: "Ganti LCD / Layar Pecah"
  },
  {
    type: "Baterai",
    suggestedPartsName: "Baterai Original Equipment Manufacturer",
    suggestedPartsPrice: 180000,
    suggestedTechnicianFee: 100000,
    label: "Ganti Baterai Drop"
  },
  {
    type: "Port Charging / Konektor",
    suggestedPartsName: "Flex Charger + Port USB-C",
    suggestedPartsPrice: 75000,
    suggestedTechnicianFee: 75000,
    label: "Perbaikan Charger Rusak"
  },
  {
    type: "Software / Bootloop",
    suggestedPartsName: "Jasa Flash ROM & Back up",
    suggestedPartsPrice: 0,
    suggestedTechnicianFee: 120000,
    label: "Flash Software / Bootloop"
  },
  {
    type: "Mati Total (Matot) / IC Power",
    suggestedPartsName: "IC Power / Kapasitor Motherboard",
    suggestedPartsPrice: 200000,
    suggestedTechnicianFee: 250000,
    label: "Mati Total / Servis Mesin"
  },
  {
    type: "Kamera Depan/Belakang",
    suggestedPartsName: "Modul Kamera Belakang Utama",
    suggestedPartsPrice: 150000,
    suggestedTechnicianFee: 100000,
    label: "Kamera Buram / Mati"
  },
  {
    type: "Speaker / Microphone",
    suggestedPartsName: "Buzzer Speaker & Mic Board",
    suggestedPartsPrice: 60000,
    suggestedTechnicianFee: 60000,
    label: "Suara Sember / Mic Mati"
  },
  {
    type: "Tombol Power / Volume",
    suggestedPartsName: "Kabel Flexibel Power & Volume",
    suggestedPartsPrice: 45000,
    suggestedTechnicianFee: 75000,
    label: "Tombol Keras / Rusak"
  },
  {
    type: "Lain-lain",
    suggestedPartsName: "Sparepart Tambahan",
    suggestedPartsPrice: 0,
    suggestedTechnicianFee: 50000,
    label: "Kerusakan Custom / Lainnya"
  }
];

export const REKENING_TOKO = [
  { bank: "BCA", nomor: "732-0988-121", atasNama: "BERDIKARI CELL - WALUYO" },
  { bank: "Mandiri", nomor: "123-00-098711-2", atasNama: "BERDIKARI CELL - WALUYO" },
  { bank: "BRI", nomor: "0012-01-087223-50-6", atasNama: "BERDIKARI CELL" },
  { bank: "BNI", nomor: "089-2231-901", atasNama: "BERDIKARI CELL" }
];
