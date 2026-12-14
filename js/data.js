/* =========================================================
   Servis Ulang – Data contoh (dummy)
   Semua nama, nomor, dan lokasi tukang di bawah ini FIKTIF.
   ========================================================= */

// Lokasi default: Monas, Jakarta Pusat
const DEFAULT_LOCATION = { lat: -6.1754, lng: 106.8272, label: "Jakarta Pusat (default)" };

/*
  Kategori barang.
  - kerusakan : jenis kerusakan + perkiraan biaya [min, max] dalam Rupiah
  - hargaBaru : perkiraan harga barang baru (Rp)
  - berat     : perkiraan berat barang (kg)
  - co2PerKg  : perkiraan emisi produksi barang baru per kg (kg CO2e) – angka kasar untuk edukasi
  - elektronik: true jika termasuk sampah elektronik (e-waste)
  - umur      : tambahan umur pakai setelah diperbaiki (tahun)
*/
const CATEGORIES = {
  sepatu: {
    nama: "Sepatu", ikon: "👟", hargaBaru: 350000, berat: 0.8, co2PerKg: 14, elektronik: false, umur: 1.5,
    kerusakan: {
      "Sol lepas / jebol": [35000, 75000],
      "Jahitan robek": [25000, 50000],
      "Ganti sol baru": [80000, 150000],
      "Cuci & perawatan": [40000, 70000],
    },
  },
  tas: {
    nama: "Tas", ikon: "👜", hargaBaru: 300000, berat: 0.7, co2PerKg: 12, elektronik: false, umur: 2,
    kerusakan: {
      "Ritsleting rusak": [30000, 60000],
      "Tali / handle putus": [25000, 55000],
      "Sobek / bolong": [35000, 80000],
      "Ganti lapisan dalam": [60000, 120000],
    },
  },
  kipas: {
    nama: "Kipas Angin", ikon: "🌀", hargaBaru: 250000, berat: 3.5, co2PerKg: 8, elektronik: true, umur: 3,
    kerusakan: {
      "Tidak mau berputar": [40000, 90000],
      "Bunyi berisik": [25000, 50000],
      "Kapasitor rusak": [35000, 60000],
      "Gulung ulang dinamo": [90000, 150000],
    },
  },
  jam: {
    nama: "Jam Tangan / Dinding", ikon: "⌚", hargaBaru: 400000, berat: 0.15, co2PerKg: 25, elektronik: false, umur: 3,
    kerusakan: {
      "Ganti baterai": [15000, 30000],
      "Mesin mati": [60000, 150000],
      "Kaca pecah": [40000, 90000],
      "Ganti tali": [25000, 80000],
    },
  },
  radio: {
    nama: "Radio / Tape Lama", ikon: "📻", hargaBaru: 450000, berat: 2.5, co2PerKg: 20, elektronik: true, umur: 4,
    kerusakan: {
      "Tidak ada suara": [50000, 120000],
      "Gelombang tidak tertangkap": [40000, 90000],
      "Tombol / potensio rusak": [30000, 70000],
      "Mati total": [80000, 180000],
    },
  },
  elektronik: {
    nama: "Elektronik Rumah (setrika, rice cooker, blender)", ikon: "🔌", hargaBaru: 300000, berat: 2, co2PerKg: 15, elektronik: true, umur: 2.5,
    kerusakan: {
      "Tidak panas / tidak menyala": [40000, 90000],
      "Kabel / steker rusak": [20000, 45000],
      "Motor / elemen rusak": [70000, 140000],
      "Tombol rusak": [25000, 55000],
    },
  },
};

// Daftar tukang (FIKTIF). harga = faktor pengali dari perkiraan biaya (1 = rata-rata)
const TUKANG = [
  { id: 1, nama: "Bengkel Sepatu Pak Darto", keahlian: ["sepatu", "tas"], lat: -6.1767, lng: 106.8410, area: "Pasar Baru, Sawah Besar", rating: 4.8, ulasan: 212, harga: 0.9, keliling: false, wa: "081200000001", buka: "08.00–17.00" },
  { id: 2, nama: "Servis Elektronik Bu Sri", keahlian: ["kipas", "radio", "elektronik"], lat: -6.1862, lng: 106.8441, area: "Kramat, Senen", rating: 4.7, ulasan: 158, harga: 1.0, keliling: false, wa: "081200000002", buka: "09.00–18.00" },
  { id: 3, nama: "Mang Ujang Tukang Keliling", keahlian: ["kipas", "elektronik", "jam"], lat: -6.1950, lng: 106.8180, area: "Menteng (keliling)", rating: 4.6, ulasan: 87, harga: 0.85, keliling: true, wa: "081200000003", buka: "07.00–16.00" },
  { id: 4, nama: "Jam Antik Koh Liong", keahlian: ["jam"], lat: -6.1450, lng: 106.8130, area: "Glodok, Taman Sari", rating: 4.9, ulasan: 301, harga: 1.2, keliling: false, wa: "081200000004", buka: "10.00–17.00" },
  { id: 5, nama: "Radio Klasik Pak Harun", keahlian: ["radio", "elektronik"], lat: -6.1590, lng: 106.8460, area: "Gunung Sahari", rating: 4.7, ulasan: 64, harga: 1.1, keliling: false, wa: "081200000005", buka: "09.00–16.00" },
  { id: 6, nama: "Jahit Tas & Koper Mbak Rina", keahlian: ["tas", "sepatu"], lat: -6.2088, lng: 106.8456, area: "Manggarai, Tebet", rating: 4.5, ulasan: 119, harga: 0.8, keliling: false, wa: "081200000006", buka: "08.30–17.30" },
  { id: 7, nama: "Sol Sepatu Keliling Bang Udin", keahlian: ["sepatu"], lat: -6.1700, lng: 106.7950, area: "Tanah Abang (keliling)", rating: 4.4, ulasan: 45, harga: 0.75, keliling: true, wa: "081200000007", buka: "07.00–15.00" },
  { id: 8, nama: "Dinamo Jaya", keahlian: ["kipas", "elektronik"], lat: -6.2250, lng: 106.8050, area: "Senayan, Kebayoran Baru", rating: 4.6, ulasan: 140, harga: 1.05, keliling: false, wa: "081200000008", buka: "08.00–20.00" },
  { id: 9, nama: "Servis Jam & Kacamata Pak Amir", keahlian: ["jam"], lat: -6.2380, lng: 106.8300, area: "Mampang Prapatan", rating: 4.3, ulasan: 52, harga: 0.9, keliling: false, wa: "081200000009", buka: "09.00–17.00" },
  { id: 10, nama: "Elektronik Pak Slamet Keliling", keahlian: ["radio", "kipas", "elektronik"], lat: -6.1350, lng: 106.8650, area: "Kemayoran (keliling)", rating: 4.5, ulasan: 73, harga: 0.8, keliling: true, wa: "081200000010", buka: "08.00–17.00" },
  { id: 11, nama: "Rumah Kulit Cikini", keahlian: ["tas", "sepatu"], lat: -6.1905, lng: 106.8395, area: "Cikini, Menteng", rating: 4.8, ulasan: 188, harga: 1.3, keliling: false, wa: "081200000011", buka: "10.00–19.00" },
  { id: 12, nama: "Bengkel Serba Bisa Pak Toni", keahlian: ["kipas", "radio", "jam", "elektronik"], lat: -6.2150, lng: 106.8650, area: "Jatinegara", rating: 4.4, ulasan: 96, harga: 0.85, keliling: false, wa: "081200000012", buka: "08.00–18.00" },
];
