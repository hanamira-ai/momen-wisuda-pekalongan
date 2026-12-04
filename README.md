# Momen Wisuda Pekalongan

Landing page satu halaman untuk layanan foto wisuda *on location* di kampus dan venue wisuda di Pekalongan, oleh **Mizumoto Creative Studio**.

Situs produksi: [`https://momen-wisuda-pekalongan.mizumoto-studio.workers.dev/`](https://momen-wisuda-pekalongan.mizumoto-studio.workers.dev/)

## Fitur Utama

- **Hero Parallax**: Lapisan visual 5 tingkat berbasis progres gulir (*scroll*), judul berotasi, serta dukungan penuh `prefers-reduced-motion`.
- **Galeri Spot Coverflow**: Carousel interaktif dengan dukungan geser (*drag*), navigasi keyboard, filter spot (`Gerbang kampus`, `Gedung dan lorong`, `Taman dan pohon`, `Venue wisuda`), dan dialog pratinjau foto.
- **Paket Berbasis Durasi**: Tiga paket utama (`Sesi Ringkas`, `Sesi Pagi dan Siang`, `Sesi Berdua`) serta banner konsultasi `Sesi Khusus`.
- **Tanya Jawab (FAQ)**: Akordeon interaktif mengenai durasi sesi, pengiriman Google Drive di hari H, pemilihan foto edit, tambahan waktu, DP, dan ketentuan perubahan jadwal.
- **Formulir Pemesanan ke WhatsApp**: Menghasilkan pesan terstruktur siap kirim lewat WhatsApp atau salin teks langsung ke clipboard.
- **Footer & Peta**: Tautan WhatsApp, Instagram, dan embed peta Google Maps yang dimuat hanya saat tombol peta ditekan.
- **SEO & Pratinjau Sosial**: Dilengkapi `canonical`, OpenGraph, Twitter Card, JSON-LD `ProfessionalService`, `robots.txt`, dan `sitemap.xml`.

## Teknologi

- **React 19** + **TypeScript**
- **Vite 8**
- **Tailwind CSS v4** (`@tailwindcss/vite`)

Tidak menggunakan library animasi eksternal, state management tambahan, atau backend.

## Struktur Proyek

```text
.
├── docs/
│   ├── CHECKLIST.md        # Daftar periksa data pemilik, aset, dan rilis
│   └── PROMPT_MASTER.md    # Spesifikasi desain, copy, dan arsitektur
├── public/
│   ├── assets/             # Aset foto, logo, dan gambar pratinjau (og-image)
│   ├── robots.txt          # Pengaturan crawler mesin pencari
│   └── sitemap.xml         # Peta situs untuk indeksasi
├── src/
│   ├── components/         # Komponen tiap bagian halaman & UI dasar
│   ├── data/
│   │   ├── content.ts      # Seluruh teks/copy yang tampil di halaman
│   │   ├── images.ts       # Daftar slot gambar, logo, dan flag ilustrasi
│   │   └── ownerData.ts    # Data bisnis (WhatsApp, harga, paket, kebijakan)
│   ├── hooks/              # Hook animasi, scroll, in-view, dan reduced motion
│   ├── lib/                # Utilitas pesan WhatsApp dan focus trap dialog
│   ├── App.tsx             # Komposisi halaman utama
│   ├── index.css           # Token tema Tailwind CSS v4
│   └── main.tsx            # Entry point aplikasi
├── index.html              # Dokumen HTML, meta SEO, dan JSON-LD
├── package.json            # Skrip dan dependensi proyek
└── vite.config.ts          # Konfigurasi build Vite (base: './')
```

## Menjalankan Secara Lokal

Pastikan Node.js sudah terpasang, lalu jalankan:

```bash
npm install
npm run dev
```

Aplikasi akan berjalan di `http://localhost:3000`.

### Perintah Lainnya

```bash
npm run lint      # Pemeriksaan tipe TypeScript (tsc --noEmit)
npm run build     # Build produksi statis ke folder dist/
npm run preview   # Pratinjau hasil build produksi secara lokal
```

## Pembaruan Data & Konten

- **Data bisnis & kebijakan** (`whatsappNumber`, `instagramHandle`, paket, harga, `turnaround`, ketentuan DP): ubah di `src/data/ownerData.ts`.
- **Teks antarmuka & FAQ**: ubah di `src/data/content.ts`.
- **Gambar & logo**: ubah jalur aset di `src/data/images.ts` (pastikan `usingPlaceholderPhotos` bernilai `false` untuk foto hasil karya asli).
- **Perubahan domain**: jika kelak menggunakan domain khusus, perbarui URL pada `index.html` (`canonical`, `og:url`, `og:image`, `twitter:image`, JSON-LD `url`), `public/robots.txt`, dan `public/sitemap.xml` secara bersamaan.

Rincian status kelengkapan rilis tercatat di `docs/CHECKLIST.md`.
