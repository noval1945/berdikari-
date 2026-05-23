/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { ServiceTransaction } from './types';

// Let's create 5 nice sample transactions for the current period (May 23, 2026) and yesterday
export const INITIAL_TRANSACTIONS: ServiceTransaction[] = [
  {
    id: "tx-101",
    invoiceNumber: "BDK-260523-01",
    customerName: "Budi Santoso",
    customerPhone: "081234567890",
    deviceModel: "Samsung Galaxy A54 5G",
    damageType: "LCD / Layar",
    description: "Layar retak seribu setelah jatuh dari motor, sentuh tidak fungsi di bagian bawah.",
    spareparts: [
      { id: "sp-1", name: "LCD Samsung A54 Ori Amoled", price: 650000 },
      { id: "sp-2", name: "Lem LCD Waterproof T7000", price: 20000 }
    ],
    technicianFee: 150000,
    discount: 30000,
    usePpn: true,
    paymentMethod: "QRIS",
    paymentStatus: "Lunas",
    receivedAmount: 876900, // (650k+20k+150k - 30k) * 1.11 = 790,000 * 1.11 = 876,900
    createdAt: "2026-05-23T08:30:00.000Z",
    technicianName: "Alex"
  },
  {
    id: "tx-102",
    invoiceNumber: "BDK-260523-02",
    customerName: "Siti Rahmawati",
    customerPhone: "085788992211",
    deviceModel: "iPhone 11",
    damageType: "Baterai",
    description: "Kesehatan baterai 65% (Service), hp sering mati mendadak saat sisa 20%.",
    spareparts: [
      { id: "sp-3", name: "Baterai iPhone 11 High Capacity 3110mAh", price: 280000 }
    ],
    technicianFee: 100000,
    discount: 0,
    usePpn: false,
    paymentMethod: "CASH",
    paymentStatus: "Lunas",
    receivedAmount: 400000, // Total: 380,000, kembalian 20,000
    createdAt: "2026-05-23T10:15:00.000Z",
    technicianName: "Rian"
  },
  {
    id: "tx-103",
    invoiceNumber: "BDK-260523-03",
    customerName: "Hendry Prasetyo",
    customerPhone: "081900223344",
    deviceModel: "Xiaomi Redmi Note 12",
    damageType: "Port Charging / Konektor",
    description: "Hanya bisa cas kalau kabel ditekuk kuat, kemasukan debu tebal.",
    spareparts: [
      { id: "sp-4", name: "Papan Charger USB-C Redmi Note 12", price: 75000 }
    ],
    technicianFee: 75000,
    discount: 10000,
    usePpn: false,
    paymentMethod: "TRANSFER",
    bankName: "BCA",
    paymentStatus: "Lunas",
    receivedAmount: 140000, // Total: 140,000
    createdAt: "2026-05-23T11:45:00.000Z",
    technicianName: "Alex"
  },
  {
    id: "tx-104",
    invoiceNumber: "BDK-260522-01",
    customerName: "Dewi Lestari",
    customerPhone: "082188776655",
    deviceModel: "Oppo Reno 8",
    damageType: "Mati Total (Matot) / IC Power",
    description: "Kena cipratan air hujan di dashboard motor, mati total tidak merespon cas.",
    spareparts: [
      { id: "sp-5", name: "IC Power PM8150 + Capasitor set", price: 240000 }
    ],
    technicianFee: 250000,
    discount: 40000,
    usePpn: true,
    paymentMethod: "TRANSFER",
    bankName: "Mandiri",
    paymentStatus: "Lunas",
    receivedAmount: 499500, // (240k+250k - 40k) * 1.11 = 450,000 * 1.11 = 499,500
    createdAt: "2026-05-22T14:20:00.000Z",
    technicianName: "Rudi"
  },
  {
    id: "tx-105",
    invoiceNumber: "BDK-260522-02",
    customerName: "Rian Hidayat",
    customerPhone: "087755661122",
    deviceModel: "Realme C55",
    damageType: "Software / Bootloop",
    description: "Stuck di logo Realme setelah dicoba update sistem manual oleh user.",
    spareparts: [],
    technicianFee: 120000,
    discount: 0,
    usePpn: false,
    paymentMethod: "CASH",
    paymentStatus: "Belum Lunas", // Masih tunggu diambil dng status belum bayar
    receivedAmount: 0,
    createdAt: "2026-05-22T16:00:00.000Z",
    technicianName: "Rian"
  }
];
