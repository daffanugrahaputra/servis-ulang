# ♻️ Servis Ulang – Pencari Tukang Reparasi

**Tugas Kelompok 4 – Lab Pemrograman**
Dibuat oleh: **Daffa Nugraha Putra** (NIM: 12010223140003)

## Permasalahan
Barang seperti sepatu, tas, kipas, jam, dan radio lama sering dibuang karena orang tidak tahu di mana ada tukang yang masih mau memperbaikinya. Di sisi lain, tukang reparasi keliling kehilangan pelanggan karena tidak terlihat secara daring.

## Solusi
**Servis Ulang** adalah website peta dan pemesanan jasa reparasi barang yang menghubungkan pemilik barang dengan tukang reparasi lokal.

## Fitur
| Fitur | Keterangan |
|---|---|
| 📷 Foto barang rusak | Pengguna mengunggah/memotret barang, memilih jenis barang dan kerusakan |
| 📍 Saran tukang terdekat | Tukang diurutkan berdasarkan jarak (rumus Haversine), rating, atau harga, lengkap dengan perkiraan biaya |
| 🗺️ Peta tukang | Peta interaktif (Leaflet + OpenStreetMap) dengan filter per jenis barang |
| 🧮 **Hitung Perbandingan** | Kalkulator biaya perbaikan vs beli baru, sampah (termasuk e-waste) yang dicegah, dan perkiraan emisi CO₂ yang dihindari |
| 📝 Pemesanan jasa | Pilih tanggal, antar sendiri atau dijemput tukang keliling; pesanan tersimpan di `localStorage` |
| 💬 Chat WhatsApp | Tombol chat ke tukang dengan pesan otomatis |
| 🔧 Daftar jadi tukang | Tukang bisa mendaftar dan langsung muncul di peta |
| 📱 Responsif | Tampilan menyesuaikan HP, tablet, dan laptop |

## Teknologi
- HTML5, CSS3, JavaScript (vanilla, tanpa framework)
- [Leaflet](https://leafletjs.com/) + [OpenStreetMap](https://www.openstreetmap.org/) untuk peta
- `localStorage` untuk menyimpan pesanan dan data mitra
- Node.js (opsional) untuk server lokal

## Struktur Folder
```
ServisUlang/
├── index.html        # Halaman utama
├── css/style.css     # Tampilan
├── js/data.js        # Data kategori barang & tukang (dummy)
├── js/app.js         # Logika: pencarian, peta, kalkulator, pemesanan
├── assets/           # Logo & ilustrasi
├── serve.js          # Server lokal (Node.js)
└── start.bat         # Jalankan server di Windows dengan klik dua kali
```

## Cara Menjalankan
1. **Cara paling mudah:** buka `index.html` langsung di browser.
2. **Dengan server lokal:** klik dua kali `start.bat` (Windows) atau jalankan `node serve.js`, lalu buka http://localhost:3000.

> Fitur "Pakai lokasiku" butuh `localhost` atau `https` (misalnya GitHub Pages).

## Catatan
Seluruh data tukang (nama, nomor, lokasi) adalah **data contoh/fiktif** untuk keperluan tugas. Angka sampah dan emisi CO₂ pada kalkulator merupakan perkiraan kasar untuk edukasi.
