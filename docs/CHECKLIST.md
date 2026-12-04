# Deployment & Owner Content Checklist

Checklist status berdasarkan kondisi aktual `src/data/ownerData.ts`, `src/data/images.ts`, dan `index.html`.

## 1. Data pemilik yang sudah terisi
- [x] `whatsappNumber` — `6285640066619`
- [x] `instagramHandle` — `mizumoto.id` (sementara; ganti dengan akun khusus wisuda setelah portofolio wisuda siap)
- [x] `mapQueryUrl` & `mapEmbedSrc` — MIZUMOTO Creative Studio
- [x] `shootingValue`, `shootingNote`, `deliveredNote`, `delivery` — Pengambilan foto `Unlimited` sesuai durasi pemotretan, semua foto asli diunggah lewat Google Drive di hari H, dan foto hasil edit menyusul sesuai paket
- [x] `packages` (4 penawaran berbasis durasi):
  - `ringkas` (`Sesi Ringkas`): `Rp 300.000`, `1 jam`, `15` foto edit, maksimal `10` orang termasuk wisudawan, DP `Rp 150.000`
  - `pagi-siang` (`Sesi Pagi dan Siang`): `Rp 400.000`, `1 jam` (`Sesi pagi maksimal 30 menit, sisanya di siang hari`), DP `Rp 150.000`
  - `berdua` (`Sesi Berdua`): `Rp 500.000`, DP `Rp 150.000`
  - `khusus` (`Sesi Khusus`): harga disepakati (`price: null`), banner konsultasi
- [x] `printInfo` — Info ukuran dan harga cetak/bingkai dikirim lewat WhatsApp atau ditunjukkan saat sesi sebelum dipesan
- [x] `turnaround` — Paling cepat hari H atau H+1, maksimal H+3 jika menunggu pilihan foto atau jadwal padat
- [x] `faqAnswers.depositAndReschedule` — Pelunasan maksimal hari H setelah pemotretan, perubahan jadwal paling lambat H-3, serta ketentuan pembatalan sepihak DP sudah terisi

## 2. Nilai `OWNER_VALUE` yang masih berupa default (perlu konfirmasi/penyesuaian pemilik)
- [ ] `packages` (`pagi-siang`): `editedPhotos` (`15`), `peopleNote` (`Maksimal 10 orang, termasuk wisudawan`)
- [ ] `packages` (`berdua`): `duration` (`2 jam`), `editedPhotos` (`30`), `editedNote` (`15 foto per orang`), `peopleNote` (`Maksimal 10 orang, termasuk 2 wisudawan`)
- [ ] `packages` (`khusus`): `depositNote` (`50 persen dari harga yang disepakati, minimal Rp 150.000`)
- [ ] `extraTime` (`150000` per 30 menit) & `extraTimeFiles` (`8` file edit) — Pastikan nominal di paket dan FAQ sesuai dengan tarif final pemilik
- [ ] `faqAnswers.maxGuests` — `Maksimal 10 orang, termasuk wisudawan. Lebih dari itu, pilih Sesi Khusus.`
- [ ] Banner `Paling dipilih` saat ini berada pada `Sesi Pagi dan Siang` (`OWNER_VALUE`)

## 3. Kebijakan pemilik yang masih belum ditentukan
Semua field pada `src/data/ownerData.ts` sudah terisi (tidak ada nilai `null` yang memicu teks `Segera diisi` atau peringatan di console mode `development`). Hal yang masih menunggu konfirmasi pemilik:

- [ ] Format file foto asli yang diserahkan di hari H (JPG atau RAW) — belum ditentukan pemilik
- [ ] Masa aktif tautan Google Drive penyimpanan foto — belum ditentukan pemilik

*(Catatan: `packages[*].bonus` bernilai string kosong `""`, sehingga baris Bonus sengaja disembunyikan. `packages[3].price` untuk `Sesi Khusus` bernilai `null` karena harga disepakati dan tidak memicu teks `Segera diisi`.)*

## 4. Foto & domain
- [ ] Ganti `instagramHandle` di `src/data/ownerData.ts` (satu baris) ke akun Instagram khusus wisuda bila portofolio sudah siap
- [ ] Ganti foto sementara pada `src/data/images.ts` (Hero 4 layer dan Spot Galeri 23 kartu) dengan foto dokumentasi asli Pekalongan bila sudah tersedia; pertahankan dimensi/rasio (`16:9` untuk backdrop/architecture/foreground/og-image, `3:4` untuk portrait/subject) dan format WebP terkompresi
- [x] `usingPlaceholderPhotos` di `src/data/images.ts` saat ini `false` (label ilustrasi disembunyikan)
- [ ] Ganti `og-image` (`public/assets/aistudio/og-image_37c2e5e0.webp` dan referensi di `index.html`) dengan foto hasil karya asli
- [ ] Pastikan domain resmi yang akan digunakan sudah ditentukan sebelum rilis publik

## 5. Tugas saat deploy ke produksi
- [ ] Tambahkan `<link rel="canonical" href="https://DOMAIN_RESMI/" />` di `index.html`
- [ ] Tambahkan `<meta property="og:url" content="https://DOMAIN_RESMI/" />` di `index.html`
- [ ] Ubah nilai `og:image` dan `twitter:image` di `index.html` ke URL absolut HTTPS (`https://DOMAIN_RESMI/assets/aistudio/og-image_37c2e5e0.webp` atau jalur baru) agar crawler WhatsApp/Facebook/X dapat mengambil pratinjau gambar
- [ ] Tambahkan `"url": "https://DOMAIN_RESMI/"` pada blok JSON-LD `ProfessionalService` di `index.html` (hanya tambahkan `address`, `openingHours`, atau `priceRange` jika data resminya sudah disetujui pemilik)
- [ ] Jika situs di-host pada subfolder (bukan root `/`), atur `base: '/nama-subfolder/'` di `vite.config.ts` dan sesuaikan jalur aset publik di `index.html` (`/favicon.svg`, `og:image`) dan `src/data/images.ts`
- [ ] Jalankan `npm run build` dan pastikan output `dist/` bersih serta tidak ada error di console pada produksi
