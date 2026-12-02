# Kedai Mie Mamaw - SvelteKit Edition 🍜🔥

Website resmi **Kedai Mie Mamaw** yang telah dimigrasikan sepenuhnya ke framework **SvelteKit** (Svelte 5 + Vite).

---

## 🚀 Fitur Utama

- **Halaman Beranda (`/`)**:
  - Hero banner atraktif dengan aksen kuliner pedas & tombol pemesanan cepat.
  - Kartu keunggulan (Level Pedas 1-10, Resep Otentik, 100% Halal, Harga Bersahabat).
  - Menu andalan favorit dengan pemesanan langsung dan pratinjau gambar.
  - Testimoni pelanggan interaktif (bisa dilipat / diperluas).
  - Peta Google Maps embed interaktif, jam buka operasional, info ShopeeFood & produk Frozen.
- **Halaman Katalog Menu Lengkap (`/menu`)**:
  - Filter kategori dinamis (*Semua Menu, Aneka Mie, Pangsit & Wonton, Dimsum & Udang, Bakso Juara*).
  - Kolom pencarian real-time untuk mencari makanan berdasarkan nama atau bahan.
  - Card menu dengan badge popularitas, tingkat kepedasan, dan harga terformat rupiah.
  - Floating cart bar responsif pada perangkat mobile.
- **Sistem Keranjang Belanja (Shopping Cart)**:
  - Tersimpan otomatis di `localStorage` (data tidak hilang saat refresh atau pindah halaman).
  - Tambah, kurangi jumlah, dan hapus item dari keranjang.
  - Formulir opsional data pesanan (nama pemesan, jenis pesanan: *Dine In / Take Away / Delivery / Frozen*, nomor meja / alamat).
  - Otomatis membuat format pesan WhatsApp rapi dan terstruktur langsung ke kontak Kedai Mie Mamaw (`085972842296`).
- **Modal Pemesanan Cepat (Order Modal)**:
  - Pengaturan jumlah porsi dan catatan khusus (misal: *Level 5, kuah dipisah, tidak pakai daun bawang*).
  - Pilihan untuk memesan langsung ke WhatsApp atau dimasukkan ke keranjang belanja.
- **Lightbox Preview Foto (Image Modal)**:
  - Klik pada gambar menu mana saja untuk melihat tampilan foto HD berukuran besar.
- **Notifikasi Toast**:
  - Umpan balik visual interaktif setiap kali pengguna menambahkan menu ke keranjang.

---

## 📁 Struktur Direktori

```text
├── legacy_backup/         # Cadangan file HTML lama (index.html, menu.html)
├── src/
│   ├── app.html           # Template HTML utama, font Google Poppins & FontAwesome CDN
│   ├── lib/
│   │   ├── components/    # Komponen Svelte modular:
│   │   │   ├── Navbar.svelte
│   │   │   ├── Footer.svelte
│   │   │   ├── MenuItemCard.svelte
│   │   │   ├── CartDrawer.svelte
│   │   │   ├── OrderModal.svelte
│   │   │   ├── ImageModal.svelte
│   │   │   └── Toast.svelte
│   │   ├── data/          # Data statis & terstruktur:
│   │   │   ├── menu.js
│   │   │   ├── store-info.js
│   │   │   └── testimonials.js
│   │   └── stores/        # Reactive state stores:
│   │       ├── cart.js    # Pengelolaan keranjang & generator URL WhatsApp
│   │       └── ui.js      # Pengelolaan modal & toast
│   └── routes/
│       ├── +layout.svelte # Layout global, reset CSS, dan provider modal
│       ├── +page.svelte   # Halaman Beranda (Landing Page)
│       └── menu/
│           └── +page.svelte # Halaman Menu Lengkap & Filter Pencarian
├── static/                # Aset gambar menu & logo
│   ├── img/
│   └── logo-mamaw.png
├── package.json
└── vite.config.js
```

---

## 🛠️ Cara Menjalankan Proyek

### 1. Mode Pengembangan (Development Server)

Jalankan perintah berikut di terminal:

```bash
npm run dev
```

Server lokal akan berjalan di `http://localhost:5173`.

### 2. Membangun untuk Produksi (Build Production)

```bash
npm run build
```

Hasil build akan siap dideploy menggunakan adapter SvelteKit yang sesuai (Node.js, static, Vercel, Netlify, Cloudflare, dll).

### 3. Preview Hasil Build

```bash
npm run preview
```
