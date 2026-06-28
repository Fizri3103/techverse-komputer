# 🖥️ TechVerse Komputer - Premium IT & Gaming Gear E-Commerce

**TechVerse Komputer** adalah platform e-commerce modern dan elegan yang dirancang khusus untuk penjualan perangkat keras (hardware) komputer premium, laptop, dan aksesoris gaming. Aplikasi ini mengusung antarmuka pengguna (UI) yang futuristik, responsif, berkecepatan tinggi, serta dilengkapi dengan sistem manajemen terintegrasi.

Platform ini menggunakan arsitektur **decoupled** yang fleksibel: dapat berjalan secara offline (menggunakan *Local Storage* sebagai database instan) maupun terintegrasi penuh secara online dengan **Google Sheets** menggunakan Google Apps Script (`backend/Code.gs`) sebagai backend database yang mudah dikelola tanpa biaya server.

---

## ✨ Fitur Utama

### 🛒 Sisi Pelanggan (Customer Experience)
*   **Desain Modern & Eye-Safe**: Tema gelap *high-contrast* dengan aksen warna oranye neon yang estetik dan nyaman di mata.
*   **Katalog Interaktif**: Pencarian produk secara *real-time*, filter berdasarkan kategori, serta fitur pengurutan (harga, popularitas, dll).
*   **Keranjang Belanja Dinamis & Checkout**: Pengalaman menambahkan produk ke keranjang belanja (Cart Drawer) yang mulus dengan kalkulasi harga otomatis.
*   **Pelacakan Pesanan Real-Time (`/track-order`)**: Lacak status pengiriman pesanan Anda secara interaktif langkah demi langkah.
*   **Dashboard Pengguna (`/dashboard`)**: Kelola riwayat transaksi, informasi profil, dan detail akun personal.

### 🛡️ Panel Admin Kontrol (`/admin`)
*   **Manajemen Produk**: Tambah, edit, dan hapus produk dari katalog secara dinamis.
*   **Pembaruan Stok & Status**: Ubah status pesanan (Pending, Diproses, Dikirim, Selesai) untuk memperbarui sistem pelacakan pelanggan.
*   **Log Aktivitas Sistem**: Mencatat riwayat tindakan admin secara transparan untuk keamanan data.
*   **Indikator Stok Kritis**: Peringatan otomatis visual jika stok produk tertentu mulai menipis.

---

## 🛠️ Teknologi & Libs yang Digunakan

*   **Frontend Framework**: [React 18](https://react.dev/) + [TypeScript](https://www.typescriptlang.org/) (Type-safe development)
*   **Build Tool**: [Vite](https://vite.dev/) (Sangat cepat dalam mode development & production bundling)
*   **Styling**: [Tailwind CSS](https://tailwindcss.com/) (Desain utility-first yang fully-responsive)
*   **Iconography**: [Lucide React](https://lucide.dev/) (Ikon minimalis dan modern)
*   **Client-Side Router**: Custom Single Page Routing
*   **Database & Backend Fallback**: LocalStorage Engine & Google Sheets API Integration (`Code.gs`)

---

## 🚀 Cara Menjalankan secara Lokal

1.  **Clone Repository**
    ```bash
    git clone https://github.com/USERNAME/REPOS_NAME.git
    cd REPOS_NAME
    ```

2.  **Install Dependensi**
    ```bash
    npm install
    ```

3.  **Jalankan Server Development**
    ```bash
    npm run dev
    ```
    Buka `http://localhost:3000` di browser Anda.

4.  **Build untuk Production**
    ```bash
    npm run build
    ```

---

## 🌐 Cara Deploy ke Vercel

Aplikasi ini sudah dilengkapi dengan konfigurasi `vercel.json` untuk menangani *client-side routing* (Single Page Application fallback).

1.  Daftar atau masuk ke [Vercel](https://vercel.com).
2.  Klik **"Add New"** > **"Project"**.
3.  Sambungkan dengan akun GitHub Anda dan pilih repository **TechVerse Komputer**.
4.  Pada bagian **Build & Development Settings**, biarkan default (Vercel akan mendeteksi Vite secara otomatis).
5.  Klik **Deploy**! Proses hosting akan selesai dalam hitungan detik.

---

## 📁 Struktur Folder Utama

```text
├── backend/
│   └── Code.gs         # Kode Google Apps Script untuk integrasi Google Sheets
├── src/
│   ├── components/     # Komponen UI reusable (Navbar, Cart, AuthModal, dll)
│   ├── pages/          # Halaman utama (Home, Catalog, Detail, Admin, Dashboard)
│   ├── services/       # Integrasi API & LocalStorage Fallback (api.ts)
│   └── App.tsx         # Root component & Routing handler
├── index.html          # Entry point HTML dengan favicon kustom
├── vercel.json         # Konfigurasi routing untuk deployment di Vercel
└── package.json        # Manifest file & script project
```

---

*Dibuat dengan penuh dedikasi untuk menghadirkan pengalaman belanja hardware komputer terbaik.*
