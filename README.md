# SplitMate

SplitMate adalah aplikasi web untuk membagi tagihan restoran berdasarkan pesanan setiap orang. Pesanan dimasukkan secara manual; aplikasi menghitung subtotal, pajak, service charge, diskon, biaya tambahan, dan total akhir setiap anggota.

## Fitur

- Membuat, membuka kembali, dan menghapus sesi Split Bill.
- Menambah anggota; anggota yang sudah memiliki pesanan tidak dapat dihapus.
- CRUD pesanan dengan pemesan tunggal, harga satuan, kuantitas, dan subtotal otomatis.
- Mengatur pajak, service charge, dan diskon dalam bentuk persentase atau nominal serta biaya tambahan nominal.
- Membagi setiap komponen biaya secara proporsional kepada anggota.
- Melihat rincian per anggota, mencetak hasil, dan mengunduh laporan CSV.

## Teknologi

- Node.js dan Express.js
- EJS dengan `express-ejs-layouts`
- SQLite dan Sequelize
- HTML, CSS, dan JavaScript

Gunakan Node.js 14 atau lebih baru (Node.js 18 LTS atau lebih baru direkomendasikan). Chart.js tidak dibutuhkan untuk versi split bill ini.

## Instalasi dan Menjalankan

```powershell
cd C:\Users\HELLO\app.js
npm install
npm test
npm start
```

Buka `http://localhost:3000`. Untuk menggunakan port lain, set environment variable `PORT` sebelum menjalankan `npm start`.

Database lokal akan dibuat di `database/splitmate.sqlite`. File database dan laporan CSV adalah data lokal, tidak diperlukan untuk menjalankan aplikasi dan diabaikan Git.

## Struktur Project

```text
classes/       Logika domain Order dan kalkulasi tagihan
config/        Konfigurasi Sequelize dan SQLite
controllers/   Handler request dan alur aplikasi
database/      Skema SQL dan database lokal (tidak di-commit)
models/        Model dan relasi Sequelize
public/        CSS dan laporan CSV lokal (tidak di-commit)
routes/        Routing Express
test/          Pengujian algoritma kalkulasi
views/         Layout, halaman, dan partial EJS
app.js         Entry point Express
```

## Database dan Migrasi

Tabel aplikasi:

- `Sessions`: nama sesi.
- `Members`: anggota dalam sesi.
- `Orders`: pesanan, pemesan, harga satuan, kuantitas, dan subtotal.
- `BillSettings`: komponen biaya per sesi.

Relasi Sequelize membatasi anggota, pesanan, serta pengaturan pada sesi masing-masing. Saat aplikasi mulai, file SQLite yang sudah ada dicadangkan sebagai file bertanggal. Bila skema aplikasi lama terdeteksi sebelum tabel `Sessions` tersedia, tabel lama dipertahankan dengan nama berawalan `Legacy_`; startup berikutnya tidak memindahkan ulang tabel aplikasi aktif. Jangan commit database, backup, atau laporan karena dapat berisi data tagihan lokal.

## Algoritma Matematika

- Subtotal pesanan = harga satuan × kuantitas.
- Subtotal anggota = jumlah subtotal seluruh pesanan anggota tersebut.
- Pajak dan service charge (persentase) dihitung dari subtotal total. Komponen nominal memakai nilai yang diinput.
- Diskon persentase dihitung dari subtotal total; diskon nominal menggunakan nilai yang diinput. Biaya tambahan adalah nominal.
- Setiap komponen dialokasikan secara proporsional berdasarkan subtotal anggota memakai metode largest remainder: ambil alokasi integer ke bawah, lalu bagikan rupiah tersisa kepada anggota dengan sisa pecahan terbesar.
- Jika subtotal semua anggota nol, alokasi proporsional bernilai nol.
- Grand total = subtotal + pajak + service charge + biaya tambahan - diskon.
- Validasi memastikan jumlah total per anggota sama persis dengan grand total dan total bayar anggota tidak negatif.

## OOP

- `Order` menyimpan atribut pesanan dan `calculateSubtotal()`.
- `BillComponent` adalah parent class komponen tagihan.
- `TaxComponent` dan `ServiceChargeComponent` mewarisi `BillComponent` dan mengimplementasikan `calculate()` secara polymorphic.
- `BillCalculator` menggunakan class komponen untuk menghitung subtotal anggota, pajak, service charge, diskon, biaya tambahan, grand total, dan validasinya.

## Asynchronous Programming

CRUD sesi, anggota, pesanan, dan pengaturan menggunakan Sequelize dengan Promise serta `async/await`. Ekspor laporan menggunakan `fs/promises` (`mkdir` dan `writeFile`) secara asynchronous.

## Pengujian

`npm test` menguji contoh tagihan Rp106.000 dengan pajak 10% dan service charge 5%: pajak Rp10.600, service Rp5.300, grand total Rp121.900, serta pembayaran anggota Rp43.700, Rp40.250, dan Rp37.950. Pengujian juga mencakup pembulatan largest remainder dan kondisi subtotal nol.

## GitHub

Project ini belum terhubung ke remote GitHub. File `.gitignore` mengecualikan `node_modules`, file `.env`/`.npmrc`, SQLite beserta backup-nya, dan laporan CSV. Setelah Git terpasang dan repository `splitmate` dibuat oleh Anda di GitHub, tambahkan remote repository tersebut dan push sendiri setelah meninjau daftar file yang akan diunggah. Belum ada repository yang dibuat atau source code yang diunggah oleh aplikasi ini.
