# Panduan Setup Google Sheets Database & Menjalankan Project di VS Code

Ikuti langkah-langkah di bawah ini untuk menghubungkan aplikasi React Anda ke database Google Sheets via Google Apps Script (GAS) dan menjalankannya secara lokal di VS Code.

---

## BAGIAN 1: Cara Setup Database Google Sheets & Google Apps Script

Database TechVerse menggunakan Google Sheets secara real-time. Anda tidak perlu membuat tabel atau header kolom secara manual, karena script backend kami akan mendeteksi dan membuat tabel ("Users", "Products", "Orders", "Reviews", "Logs") beserta data produk awal secara otomatis saat pertama kali dijalankan!

### Langkah 1: Buat Google Spreadsheet Baru
1. Buka [Google Sheets](https://sheets.google.com).
2. Buat spreadsheet baru dan berikan nama bebas (contoh: `Database TechVerse`).
3. Biarkan spreadsheet ini kosong, script yang akan mengurus pembuatannya.

### Langkah 2: Buka Editor Google Apps Script
1. Pada menu navigasi atas Google Sheets Anda, klik **Ekstensi** (Extensions) > **Apps Script**.
2. Ini akan membuka tab baru dengan editor kode Google Apps Script.
3. Ubah nama proyek di bagian kiri atas dari `Proyek Tanpa Judul` menjadi `TechVerse API`.

### Langkah 3: Masukkan Kode Apps Script
1. Hapus semua kode default di dalam editor (misalnya `function myFunction() {}`).
2. Buka file `/backend/Code.gs` dari folder proyek ini.
3. Salin seluruh kode di dalam file `/backend/Code.gs` tersebut.
4. Tempel (paste) kode ke dalam editor `Code.gs` di Google Apps Script.
5. Simpan proyek dengan menekan tombol **Simpan** (ikon disket) atau `Ctrl + S` (`Cmd + S` pada Mac).

### Langkah 4: Terapkan Sebagai Aplikasi Web (Deploy)
1. Di kanan atas halaman Apps Script, klik tombol **Terapkan** (Deploy) > **Terapkan baru** (New deployment).
2. Klik ikon gerigi (Select type) di samping kiri "Pilih jenis", lalu pilih **Aplikasi web** (Web app).
3. Konfigurasikan pengaturan berikut:
   - **Deskripsi**: `TechVerse Production API`
   - **Jalankan sebagai** (Execute as): `Saya (email-anda@gmail.com)`
   - **Siapa yang memiliki akses** (Who has access): **Siapa saja** (Anyone) — *Sangat Penting! Ini agar aplikasi React Anda dapat mengirim permintaan database tanpa hambatan autentikasi OAuth.*
4. Klik tombol **Terapkan** (Deploy).

### Langkah 5: Berikan Izin Akses (Otorisasi)
1. Karena script akan membaca & menulis data ke spreadsheet Anda, Google akan meminta otorisasi. Klik **Berikan akses** (Authorize access).
2. Pilih akun Google Anda.
3. Jika muncul halaman peringatan *"Google belum memverifikasi aplikasi ini"*, klik tombol **Lanjutan** (Advanced) di bagian bawah, lalu klik **Buka TechVerse API (tidak aman)** atau **Go to TechVerse API (unsafe)**.
4. Klik **Izinkan** (Allow) pada halaman berikutnya.

### Langkah 6: Salin URL Aplikasi Web Anda
1. Setelah deployment selesai, Anda akan diberikan **URL Aplikasi Web** (Web App URL).
2. Salin URL tersebut. Formatnya akan terlihat seperti ini:
   `https://script.google.com/macros/s/AKfycb..._wsK/exec`
3. Klik **Selesai** (Done).

### Langkah 7: Hubungkan ke Aplikasi React Anda
Ada 2 cara praktis untuk mendaftarkan URL ini ke dalam aplikasi:

* **Metode A (Instan & Tanpa Reload)**:
  1. Jalankan aplikasi React Anda.
  2. Klik ikon gerigi/database (**Database Config**) di sudut kanan atas header.
  3. Tempel (paste) URL Apps Script yang sudah Anda salin ke input yang disediakan.
  4. Klik **Hubungkan Database**. Status akan otomatis berubah menjadi "Terhubung".

* **Metode B (Konfigurasi Permanen via `.env`)**:
  1. Buat file `.env` di root folder proyek Anda (atau edit file `.env` yang sudah ada).
  2. Tambahkan baris berikut dan masukkan URL Anda:
     ```env
     VITE_GAS_API_URL="MASUKKAN_URL_DEPLOY_ANDA_DI_SINI"
     ```
  3. Restart server pengembangan lokal Anda.

---

## BAGIAN 2: Cara Menjalankan Project di VS Code

Berikut adalah panduan lengkap cara membuka, menginstal dependencies, dan menjalankan proyek e-commerce TechVerse ini pada komputer lokal Anda menggunakan **Visual Studio Code**.

### Langkah 1: Persiapan Awal (Node.js)
Pastikan komputer Anda sudah menginstal **Node.js** (versi 18 ke atas direkomendasikan).
* Jika belum punya, unduh dan instal dari [nodejs.org](https://nodejs.org).

### Langkah 2: Buka Proyek di VS Code
1. Jalankan aplikasi **Visual Studio Code**.
2. Klik **File** > **Open Folder...** (atau *Buka Folder...*).
3. Cari dan pilih direktori root proyek ini (folder yang berisi file `package.json`).

### Langkah 3: Buka Terminal Terintegrasi VS Code
1. Di menu navigasi atas VS Code, klik **Terminal** > **New Terminal**.
2. Terminal akan terbuka di bagian bawah editor.

### Langkah 4: Instal Dependencies Proyek
Ketik perintah di bawah ini pada terminal dan tekan **Enter** untuk mengunduh seluruh package pendukung yang dibutuhkan:
```bash
npm install
```
*Tunggu proses penginstalan hingga selesai. Langkah ini akan menginstal React, Tailwind CSS, Lucide Icons, Zustand, Recharts, dan library penting lainnya termasuk package `react-is` untuk menghindari error build.*

### Langkah 5: Jalankan Server Pengembangan (Dev Server)
Untuk menyalakan server lokal secara real-time, ketik perintah berikut pada terminal:
```bash
npm run dev
```

### Langkah 6: Buka Aplikasi di Browser
Setelah server menyala, terminal akan menampilkan alamat akses lokal Anda.
1. Biasanya alamatnya adalah: `http://localhost:3000` (atau port lain seperti `5173`).
2. Tahan tombol `Ctrl` (atau `Cmd` di Mac) lalu klik URL tersebut pada terminal, atau buka browser favorit Anda dan ketikkan alamat tersebut secara manual.
3. Aplikasi siap digunakan! Semua perubahan kode yang Anda lakukan di VS Code akan langsung ter-update di browser secara otomatis.

---

## PENGATURAN MODE DEMO (OFFLINE / LOCAL FALLBACK)
Jika Anda belum mendaftarkan Web App URL Google Sheets, aplikasi TechVerse akan otomatis berjalan di **Local Mock Mode** memanfaatkan `localStorage` browser. 

Di dalam mode demo ini, Anda **tetap dapat menggunakan seluruh fitur aplikasi** secara 100% fungsional, termasuk:
* Melakukan registrasi & login user.
* Menguji transaksi checkout belanja.
* Melakukan manajemen CRUD produk di halaman Admin Dashboard (menambah produk, mengubah stok, harga promo, dll).
* Menulis ulasan produk baru.
* Melacak nomor resi order di fitur Tracker.

Semua data CRUD yang Anda lakukan akan tersimpan aman di dalam browser (`localStorage`) sehingga tidak akan hilang saat halaman direfresh!
