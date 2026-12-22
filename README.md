# Taveve PDF Toolkit

Platform web all-in-one utilitas PDF modern berbasis privasi (*privacy-first*). Seluruh pemrosesan dokumen dilakukan 100% di sisi klien (*client-side*) pada memori browser lokal perangkat Anda tanpa pernah mengunggah file ke server internet mana pun.

Dikembangkan oleh **[ownertaveve](https://github.com/ownertaveve)**.

---

## ✨ Fitur Utama (30+ Alat PDF)

### 1. Organize PDF
- **Merge PDF**: Menggabungkan banyak dokumen PDF menjadi satu urutan yang rapi.
- **Split PDF**: Memisahkan halaman berdasarkan nomor, rentang kustom, atau per N halaman.
- **Remove Pages**: Memilih dan menghapus halaman tertentu secara visual.
- **Extract Pages**: Mengambil halaman pilihan dan mengekspornya menjadi PDF baru.
- **Organize PDF**: Mengatur ulang urutan halaman (drag & drop), duplikat, dan rotasi.
- **Rotate PDF**: Memutar orientasi seluruh atau sebagian halaman (90° / 180° / 270°).
- **Scan to PDF**: Pindai dokumen langsung menggunakan kamera perangkat atau galeri foto.

### 2. Optimize PDF
- **Compress PDF**: Mengoptimalkan dan memperkecil ukuran file PDF secara lokal.
- **OCR PDF**: Mengenali dan mengekstrak teks dari scan dokumen dengan engine Tesseract WASM.
- **Repair PDF**: Memperbaiki struktur tabel XRef dan memulihkan PDF yang rusak/corrupt.

### 3. Convert to PDF
- **Image to PDF**: Konversi koleksi gambar (JPG, PNG, WebP) ke PDF dengan pengaturan ukuran kertas dan margin.
- **Word to PDF**: Konversi dokumen Microsoft Word (`.docx`) ke PDF.
- **Excel to PDF**: Konversi tabel spreadsheet Excel (`.xlsx`, `.csv`) ke dokumen PDF.
- **PowerPoint to PDF**: Konversi slide presentasi (`.pptx`) ke PDF.
- **HTML to PDF**: Konversi kode HTML/CSS atau halaman web ke dokumen PDF.

### 4. Convert from PDF
- **PDF to JPG**: Ekstrak setiap halaman PDF menjadi gambar JPG (ekspor satuan atau ZIP).
- **PDF to PNG**: Render halaman PDF ke gambar PNG transparan berkualitas tinggi.
- **PDF to WebP**: Render halaman PDF ke format WebP yang ringan.
- **PDF to Word**: Ekstrak struktur dan paragraf teks dari PDF ke dokumen Word (`.docx`).
- **PDF to PowerPoint**: Konversi halaman PDF menjadi slide presentasi (`.pptx`).
- **PDF to Excel**: Ekstrak data tabel dari PDF menjadi spreadsheet Excel (`.xlsx`).
- **PDF to Text**: Ekstrak seluruh teks yang dapat dipilih langsung ke file `.txt`.

### 5. Edit PDF
- **Add Page Numbers**: Menambahkan nomor halaman dengan berbagai format dan posisi.
- **Watermark PDF**: Menambahkan cap watermark teks atau logo gambar dengan transparansi.
- **Crop PDF**: Memotong margin putih yang tidak diinginkan dari halaman dokumen.
- **Sign PDF**: Menandatangani dokumen PDF secara interaktif (gambar tangan, ketik nama dengan font kaligrafi, atau unggah cap gambar) dengan dukungan drag & drop langsung di atas dokumen.
- **PDF Forms**: Mendeteksi dan mengisi formulir interaktif AcroForm.

### 6. Security & Tools
- **Protect PDF**: Mengunci dokumen dengan enkripsi kata sandi.
- **Unlock PDF**: Membuka dan menghapus kata sandi pada dokumen PDF yang terproteksi.
- **PDF Metadata**: Membaca dan mengedit metadata dokumen (Title, Author, Subject, Keywords).

---

## 🛠️ Teknologi yang Digunakan

- **Frontend**: React 18, TypeScript, Vite, Tailwind CSS
- **PDF Engines**: `pdf-lib`, `pdfjs-dist`, `jspdf`, `html2canvas`
- **Office Engines**: `docx`, `xlsx`, `pptxgenjs`, `mammoth`, `jszip`
- **OCR Engine**: `tesseract.js` (WebAssembly)
- **Icons & UI**: Lucide React, Tailwind Typography

---

## 🚀 Memulai (Development)

### Prasyarat
- [Node.js](https://nodejs.org/) (versi 18 ke atas disarankan)
- [npm](https://www.npmjs.com/) atau [pnpm](https://pnpm.io/)

### Instalasi & Menjalankan Server Lokal

```bash
# Clone repository
git clone https://github.com/ownertaveve/pdf-tools.git

# Masuk ke direktori project
cd pdf-tools

# Install dependensi
npm install

# Jalankan development server
npm run dev
```

Buka browser dan akses `http://localhost:5173`.

### Build untuk Produksi

```bash
# Typecheck TypeScript
npm run typecheck

# Menjalankan unit tests
npm test

# Build aset produksi
npm run build
```

---

## 🤝 Kontribusi

Kontribusi selalu disambut dengan senang hati!
1. **Fork** repository ini
2. Buat branch fitur baru (`git checkout -b fitur/FiturKeren`)
3. Commit perubahan Anda (`git commit -m 'Menambahkan fitur baru'`)
4. Push ke branch Anda (`git push origin fitur/FiturKeren`)
5. Buka **Pull Request**

---

## 📄 Lisensi

Proyek ini dilisensikan di bawah lisensi [MIT License](LICENSE) — bebas digunakan untuk kebutuhan pribadi maupun komersial.

Dikembangkan dengan ❤️ oleh **[ownertaveve](https://github.com/ownertaveve)**.
