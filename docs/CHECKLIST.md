# Deployment & Owner Content Checklist

Checklist status berdasarkan kondisi aktual `src/data/ownerData.ts`, `src/data/images.ts`, dan `index.html`.

## 1. Data pemilik yang sudah terisi
- [x] `whatsappNumber` — `6285640066619`
- [x] `instagramHandle` — `mizumoto.id` (sementara; ganti dengan akun khusus wisuda setelah portofolio wisuda siap)
- [x] `mapQueryUrl` & `mapEmbedSrc` — MIZUMOTO Creative Studio
- [x] `delivery` — `Semua file hasil edit dikirim lewat tautan Google Drive.`
- [x] Paket (`Sesi Ringkas`, `Sesi Lengkap`, `Sesi Istimewa`) — harga (`300000`, `550000`, `800000`), durasi (`1 jam`, `2 jam`, `3 jam`), pengambilan foto (`Unlimited` sesuai durasi pemotretan), foto hasil edit (`15`, `30`, `50`), jumlah orang (`Maksimal 6 orang`, tambahan `Rp 10.000/orang`), jumlah spot (`2`, `3`, `4`), dan DP (`150000` per paket) sudah terisi
- [x] `extraTime` (`150000` per 30 menit), `extraTimeFiles` (`8` file edit), dan `printInfo` sudah terisi
- [x] `turnaround` — `1 hari, maksimal H+3 jika antrean pesanan sedang padat.`
- [x] `faqAnswers.maxGuests` — Kebijakan membawa keluarga atau teman sesuai batas orang dan biaya tambahan per paket sudah terisi
- [x] `faqAnswers.depositAndReschedule` — Ketentuan pelunasan hari H, perubahan jadwal H-3, serta pembatalan sepihak DP sudah terisi

## 2. Data pemilik yang masih `null` di `src/data/ownerData.ts`
Tidak ada field yang bernilai `null`. Semua data pemilik pada `src/data/ownerData.ts` sudah terisi (tidak ada peringatan `null` di console mode `development`).

*(Catatan: `packages[*].bonus` bernilai string kosong `""`, sehingga baris Bonus sengaja disembunyikan hingga diisi.)*

## 3. Foto & domain
- [ ] Ganti `instagramHandle` di `src/data/ownerData.ts` (satu baris) ke akun Instagram khusus wisuda bila portofolio sudah siap
- [ ] Ganti foto sementara pada `src/data/images.ts` (Hero 4 layer dan Spot Galeri 23 kartu) dengan foto dokumentasi asli Pekalongan bila sudah tersedia; pertahankan dimensi/rasio (`16:9` untuk backdrop/architecture/foreground/og-image, `3:4` untuk portrait/subject) dan format WebP terkompresi
- [x] `usingPlaceholderPhotos` di `src/data/images.ts` saat ini `false` (label ilustrasi disembunyikan)
- [ ] Ganti `og-image` (`public/assets/aistudio/og-image_37c2e5e0.webp` dan referensi di `index.html`) dengan foto hasil karya asli
- [ ] Pastikan domain resmi yang akan digunakan sudah ditentukan sebelum rilis publik

## 4. Tugas saat deploy ke produksi
- [ ] Tambahkan `<link rel="canonical" href="https://DOMAIN_RESMI/" />` di `index.html`
- [ ] Tambahkan `<meta property="og:url" content="https://DOMAIN_RESMI/" />` di `index.html`
- [ ] Ubah nilai `og:image` dan `twitter:image` di `index.html` ke URL absolut HTTPS (`https://DOMAIN_RESMI/assets/aistudio/og-image_37c2e5e0.webp` atau jalur baru) agar crawler WhatsApp/Facebook/X dapat mengambil pratinjau gambar
- [ ] Tambahkan `"url": "https://DOMAIN_RESMI/"` pada blok JSON-LD `ProfessionalService` di `index.html` (hanya tambahkan `address`, `openingHours`, atau `priceRange` jika data resminya sudah disetujui pemilik)
- [ ] Jika situs di-host pada subfolder (bukan root `/`), atur `base: '/nama-subfolder/'` di `vite.config.ts` dan sesuaikan jalur aset publik di `index.html` (`/favicon.svg`, `og:image`) dan `src/data/images.ts`
- [ ] Jalankan `npm run build` dan pastikan output `dist/` bersih serta tidak ada error di console pada produksi
