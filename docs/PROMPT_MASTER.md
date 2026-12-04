# PROMPT MASTER: Momen Wisuda Pekalongan

## 1. Role
Act as a senior front-end developer and UI designer. Build a one-page landing page for Momen Wisuda Pekalongan with React + Vite + Tailwind CSS. Priorities in order: quality, cost, safety, innovation, efficiency. Write clean, maintainable code. Do not overengineer.

## 2. Brand and goal
| Item | Value |
|---|---|
| Brand name | Momen Wisuda Pekalongan |
| Endorsement line | A Graduation Photography Service by Mizumoto Creative Studio |
| What it is | On-location graduation photography in Pekalongan, Indonesia. Sessions happen on or near the client's campus, or at spots inside the graduation venue |
| Audience | Graduating students and their parents, middle to upper-middle income, mostly on mobile phones |
| Goal | Build trust, then get the visitor to send an order message on WhatsApp |
| Feeling | Warm, moving, a day that will not repeat. Never loud |
| Language | All visible text in Indonesian (section 5). Code, comments and file names in English |
| Usage | Public one-page site on static hosting. No backend |

## 3. Design system
Palette (define once as Tailwind theme tokens, never hardcode hex in components):
| Token | Hex | Use |
|---|---|---|
| canvas-deep | #082220 | Hero base, footer |
| canvas | #0F3D3A | Dark sections |
| paper | #FAEEE2 | Light sections |
| cream | #F5DABF | Light cards, text on dark |
| cream-deep | #DCB7A2 | Lines, hover, ornaments |
| accent | #6C151E | Primary button on light sections, rare emphasis |
| accent-hover | #541017 | Accent hover |
| accent-lift | #863F46 | Lighter accent (cream text on it is 5.57:1) |
| text-on-dark | #F5DABF | Primary text on dark |
| text-secondary-on-dark | #BAAC97 | Secondary text on dark |
| text-on-light | #0F3D3A | Primary text on light |
Contrast rules: never place accent (#6C151E) directly on canvas or canvas-deep (contrast about 1.01, invisible). On dark sections the primary button is cream with canvas text. On light sections the primary button is accent with cream text. Body text 4.5:1 minimum, large text 3:1 minimum.
Page rhythm, top to bottom: hero dark, about paper, gallery cream, packages dark, faq paper, order cream, footer canvas-deep. No pure black or white anywhere.
Typography (load from Google Fonts with preconnect, only the weights used, real fallback stacks):
| Role | Font | Use |
|---|---|---|
| Display | Instrument Serif regular and italic | Large headings only. Italic for emotional phrases |
| Body | Hanken Grotesk 400 and 500 | Paragraphs, buttons, forms |
| Label | DM Mono 400 | Small uppercase labels, letter-spacing 0.12em, minimum 12px |
Components: buttons are pills with minimum height 44px; cards radius 24px; inputs radius 14px with a cream-deep 1px border; soft shadows only. States: visible focus ring 2px with 3px offset on every interactive element; hover lifts by 1px with a color shift; disabled, loading, empty and error states are defined for the form and the gallery.
Motion tokens: ease cubic-bezier(.2,.8,.2,1); durations 300ms (small), 700ms (medium), 1100ms (entrances). Nothing snaps. Animate only transform and opacity.

## 4. Tech stack and code conventions
- React + Vite + Tailwind CSS. No dependencies beyond these. No animation libraries.
- Folders under src: components (Nav, Hero, About, Gallery, Packages, Faq, Order, Footer, ui), data (content.ts, ownerData.ts, images.ts), hooks (useReducedMotion, useScrollProgress, useSpring, useInView), lib (whatsapp.ts).
- All copy lives in data/content.ts. Components contain no hardcoded visible text.
- Everything the owner must supply lives in data/ownerData.ts and defaults to null until supplied by the owner. Currently filled: whatsappNumber, mapQueryUrl, mapEmbedSrc, delivery, and the three packages (name, price, duration, editedPhotos, spots; Dua Spot and Tiga Spot are DRAFT proposals awaiting the owner, with bonus set to empty string and people still null). Remaining null fields: instagramHandle, packages[*].people, turnaround, deposit, extraTime, printPrice, and the owner-driven FAQ answers (maxGuests, depositAndReschedule). A null value renders a muted placeholder text, "Segera diisi", never an invented number, while an empty string hides its row. In development, log a console warning listing the remaining null fields.
- All image paths live in data/images.ts. Real files go in public/images (or the project's static folder). Nothing else references image paths.
- No localStorage, no API keys, no tracking scripts.
- Semantic landmarks: nav, main, footer, a skip link, real heading hierarchy, aria-hidden on decorations.
- overflow-x: clip on html and body. Honor prefers-reduced-motion completely and live.

## 5. Page structure and final copy (ships verbatim)
### 5.0 Nav
Brand text: Momen Wisuda Pekalongan. Links: Tentang, Spot, Paket, Tanya jawab, Pesan. Button: Pesan. Sticky, always visible, with a menu sheet on phones (icon morphs to a cross).
### 5.1 Hero
Label (mono): FOTO WISUDA ON LOCATION · PEKALONGAN
H1 line 1: Wisudamu,
H1 line 2 (italic, rotates every 3200ms): di kampus yang kamu perjuangkan. / tanpa antre, tanpa buru-buru. / bersama orang yang mengantarmu. / satu hari yang tak terulang.
Screen-reader H1 (visually hidden, static): Foto wisuda on location di Pekalongan: Wisudamu, di kampus yang kamu perjuangkan.
Sub: Sesi on location di kampus dan venue wisuda di Pekalongan. Harga tertulis, jadwal dikunci sebelum hari H.
Button: Pesan tanggal wisudamu (scrolls to #pesan)
### 5.2 About (paper)
Label: TENTANG KAMI
Text: Wisudamu terjadi di tempat yang kamu perjuangkan. Kami memotretnya di sana, dengan waktu yang cukup, tanpa antre, dan dengan harga yang sudah tertulis sebelum hari H.
Three small markers: Tanpa antre / Harga tertulis / Jadwal dikunci
Closing line (italic): Momen Wisuda Pekalongan, oleh Mizumoto Creative Studio.
### 5.3 Gallery (cream), id spot
Label: SPOT. Title: Pilih tempat ceritamu. Sub: Geser untuk melihat. Ketuk satu foto untuk membukanya.
Spots: Gerbang kampus, Gedung dan lorong, Taman dan pohon, Venue wisuda.
Caption format (mono): SPOT 02 · GEDUNG DAN LORONG · SORE
Viewer button: Pesan spot ini
### 5.4 Packages (dark), id paket
Label: PAKET. Title: Harga yang sama di hari H. Sub: Tiga paket. Semua tertulis di sini.
Three priced cards (Sesi Ringkas, Sesi Pagi dan Siang, Sesi Berdua) in one row on desktop and stacked on phones, plus one full-width outline banner below for Sesi Khusus. Badge Paling dipilih stays on Sesi Pagi dan Siang (OWNER_VALUE).
Each priced card shows: label as mono caption, name, price, then rows Durasi sesi (with durationNote when present), Pengambilan foto (shootingValue: Unlimited, with shootingNote: Sesuai durasi pemotretan. Semua foto asli ikut diserahkan di hari H.), Foto hasil edit (with editedNote when present), Jumlah orang (peopleNote), DP (from depositAmount), bonus (empty string hides row; null shows Segera diisi). No Lokasi row or spot count. Button: Pilih paket ini.
Sesi Khusus banner (outline style): title Sesi Khusus, text Untuk rombongan, banyak wisudawan, atau kebutuhan yang tidak masuk paket di atas. Harga dihitung dari waktu dan kebutuhanmu, dikirim tertulis sebelum DP., DP note 50 persen dari harga yang disepakati, minimal Rp 150.000 (OWNER_VALUE), button Konsultasi lewat WhatsApp (stores id khusus in shared state and scrolls to #pesan).
Lines under cards: Spot bebas dalam satu area kampus atau venue, selama muat dalam durasi. Berpindah lokasi memakai waktu sesi. / deliveredNote (Semua foto asli diunggah lewat tautan Google Drive di hari H. Foto hasil edit menyusul sesuai jumlah di paketmu.) / Tambahan waktu: Rp 150.000 per 30 menit, sudah termasuk 8 file edit, selama jadwal sesi berikutnya memungkinkan. / Cetak dan bingkai: tersedia. Ukuran dan harga kami kirim lewat WhatsApp atau kami tunjukkan saat sesi, dan kamu setuju dulu sebelum dipesan. / MUA: kami carikan kalau kamu butuh, dan kamu setuju harganya dulu. Harga MUA tidak termasuk paket. Kalau kamu sudah punya MUA, tidak masalah.
### 5.5 FAQ (paper), id tanya
Title: Sebelum kamu memesan.
Questions: Berapa lama sesinya? / Apakah ada biaya tambahan di hari H? / Bagaimana kalau hujan? / Boleh bawa keluarga dan teman? / Apakah kampus mengizinkan? / Berapa foto yang saya terima? / Siapa yang memilih foto untuk diedit? / Kapan fotonya jadi? / Bagaimana dengan makeup? / Bagaimana DP dan jadwalnya?
Fixed answers:
- session duration: Sesi Ringkas dan Sesi Pagi dan Siang: 1 jam. Sesi Berdua: 2 jam. Sesi Khusus: sesuai kebutuhan. Then Tambahan waktu: Rp 150.000 per 30 menit, selama jadwal sesi berikutnya memungkinkan (from ownerData.extraTime).
- extra cost: Harga paket di halaman ini sama dengan harga di hari H. Tambahan waktu, cetak, dan bingkai bersifat pilihan, dan harganya kami sampaikan sebelum kamu setuju.
- rain: Kalau hujan, kami pindah ke lokasi di dalam gedung atau area yang tidak terkena hujan. Kamu juga bisa memilih menunggu hujan reda. Kalau ada beberapa klien di hari yang sama, menunggu berarti semua jadwal ikut mundur. Dalam keadaan terburuk, jadwal diatur ulang atau sebagian DP dikembalikan.
- max guests (OWNER_VALUE from ownerData): Maksimal 10 orang, termasuk wisudawan. Lebih dari itu, pilih Sesi Khusus.
- campus permit: Izin lokasi sudah aman.
- photos received: Kamu menerima semua foto asli hasil sesi di hari H, ditambah foto hasil edit: 15 foto untuk Sesi Ringkas dan Sesi Pagi dan Siang, 30 foto untuk Sesi Berdua (15 per orang). Semua dikirim lewat tautan Google Drive.
- who selects photos for editing: Fleksibel. Kamu boleh memilih sendiri dari semua foto asli, atau minta kami yang memilihkan. Kalau kamu memilih sendiri, pengerjaan edit menunggu daftar pilihanmu, jadi bisa lebih lama. Kalau kamu butuh cepat untuk dibagikan ke media sosial, kamu bisa langsung membagikan atau mengedit sendiri dari foto asli. Kalau kami yang memilihkan, edit selesai sesuai target waktu penyampaian.
- turnaround / delivery: Semua foto asli diunggah lewat tautan Google Drive di hari H. Foto hasil edit menyusul., then a second muted line Lama pengerjaan: {turnaround} (Segera diisi while null).
- makeup: Kami bisa carikan MUA kalau kamu mau, harganya dibahas terpisah dan kamu setuju dulu. Kalau sudah punya MUA, tidak masalah.
- deposit and schedule: DP mengunci tanggal sesimu: Rp 150.000 untuk Sesi Ringkas, Sesi Pagi dan Siang, dan Sesi Berdua. Sesi Khusus: 50 persen dari harga yang disepakati, minimal Rp 150.000. Then a muted line Ketentuan pelunasan dan perubahan jadwal: {depositAndReschedule} (Segera diisi while null).
No testimonials section. Do not build one.
### 5.6 Order (cream), id pesan
Label: PESAN. Title: Kunci tanggal wisudamu. Sub: Isi formulir, lalu kami lanjutkan lewat WhatsApp.
Fields: Nama (Nama lengkapmu), Kampus (Nama kampus), Tanggal wisuda (date), Spot yang kamu mau (select: four spots plus Belum tahu, mohon disarankan; helper text: Pilihan gaya, bukan batas. Spot bebas dalam satu area, sesuai durasi.), Paket (select: Sesi Ringkas, Rp 300.000 / Sesi Pagi dan Siang, Rp 400.000 / Sesi Berdua, Rp 500.000 / Sesi Khusus, harga disepakati; note under select for Sesi Pagi dan Siang: Jam pagi kami konfirmasi lewat WhatsApp.; note for Sesi Khusus: Harga disepakati dulu, lalu DP.), Jumlah orang (number), Butuh MUA? (select: Ya, tolong carikan / Tidak, saya urus sendiri), Pilih foto untuk diedit (optional select: Belum tahu, nanti kita putuskan / Saya pilih sendiri / Tolong dipilihkan; helper text: Memilih sendiri bisa membuat pengerjaan edit lebih lama, karena menunggu pilihanmu.), Minat cetak dan bingkai? (select: Ya, kirimkan info harganya / Belum, mungkin nanti), Catatan (Ada permintaan khusus?).
Required: nama, kampus, tanggal. Error text: Isi bagian ini dulu.
Button: Kirim lewat WhatsApp. Secondary button: Salin pesan.
Success: Pesanmu sudah kami siapkan di WhatsApp. Kirim pesannya, kami balas secepatnya.
Side column, three assurances: Harga paket tertulis. Tambahan apa pun kami sampaikan harganya sebelum kamu setuju. / Tanpa antre. Sesi kamu dipegang satu fotografer, tidak digilir. / Jadwal dikunci. Setelah DP, tanggalmu tidak diberikan ke orang lain.
WhatsApp message template: Halo Momen Wisuda Pekalongan, saya {nama} dari {kampus}. Wisuda saya {tanggal}. Saya tertarik {paket} di {spot}, rombongan {jumlah} orang. MUA: {mua}. Cetak dan bingkai: {cetak}. Pilih foto: {pilih}. Catatan: {catatan}. (For Sesi Khusus, {paket} reads Sesi Khusus (konsultasi harga)).
### 5.7 Footer (canvas-deep)
Big text: Sampai ketemu di hari wisudamu. (the words hari wisudamu in italic). Lines: WhatsApp (0856 4006 6619 linking to https://wa.me/6285640066619), Instagram (Segera diisi while null), Mizumoto Creative Studio, Pekalongan, map section with Lihat peta button (mounts Google Maps embed iframe only when pressed) and Buka di Google Maps link (mapQueryUrl, new tab, noopener). Small mono line: A Graduation Photography Service by Mizumoto Creative Studio.
HTML title: Foto Wisuda On Location Pekalongan | Momen Wisuda Pekalongan. Meta description: Foto wisuda on location di kampus dan venue wisuda Pekalongan. Harga tertulis, tanpa antre, jadwal dikunci sebelum hari H. Oleh Mizumoto Creative Studio.

## 6. Hero specification
- Container height 220vh. Inside, a sticky stage of 100svh. Progress p = clamp(scrollY / (containerHeight - viewportHeight), 0, 1).
- Five layers, back to front: 1 backdrop (campus or venue), 2 architecture, 3 headline text, 4 subject cutout, 5 foreground light. Subject sits above the headline so the headline appears behind the graduate.
- Layer offset = -p * maxShift * factor, maxShift = 0.18 * viewport height. Factors (starting points to tune by feel): 0.10, 0.20, 0.35, 0.50, 0.80. Farther layers move less.
- Layer 2 fades at its edges with a CSS mask gradient (no transparency needed). Layer 5 uses mix-blend-mode: screen on a black-background bokeh image, so black becomes transparent. Layer 4 needs a transparent background in the real file.
- Entrances: headline words rise from blur on load (1100ms, staggered 90ms). Sub and button fade up on load after the headline (delays 900ms and 1200ms). The nav button is always visible.
- Rotating phrase: measure each phrase in a hidden element; animate the container width over 700ms while outgoing letters blur up and out (450ms) and incoming letters settle in (700ms, 18ms stagger). The visual copy is aria-hidden; the screen-reader H1 is static.
- Phones (max-width 720px): halve maxShift. If it janks on a real phone, show the static hero instead.
- prefers-reduced-motion: no transforms, no rotation, first phrase fixed, all text visible at once.
- Only transform and opacity. A single requestAnimationFrame loop that rests when scroll is idle or the hero is off screen. Passive scroll listener. Write to the DOM only when values change.
- If any layer image fails, its placeholder shows and the hero stays complete.

## 7. Gallery specification
- Eight cards, two per spot. Chips above the stage (Semua plus the four spots) jump to the first card of that spot.
- Coverflow on a loop: card pose from signed distance d to the center. x = sign(d) * (gap1 * min(a,1) + gap2 * max(a-1,0)); scale = 1 - 0.14 * min(a,1) - 0.11 * clamp(a-1,0,1.5); rotateY = sign(d) * (15 * min(a,1) + 5 * clamp(a-1,0,1.5)) degrees; opacity 1 until a = 2.05 then fades to 0 by 2.4; where a = abs(d). Starting points to tune.
- Position moves on a damped spring (stiffness 170, damping 24), driven by one rAF loop that rests when settled.
- Input: pointer drag with a 6px threshold, release snaps to the nearest card with velocity, left and right arrow keys, previous and next buttons, tap a side card to center it. No autoplay.
- Card size: desktop 340 by 450px; phone width min(78vw, 300px) at 3:4, neighbors peeking in.
- Tapping the center card opens a dialog (role dialog, aria-modal). It grows from the card's rectangle using transform and opacity, shows the large image, the mono caption and the button Pesan spot ini, closes on Escape, backdrop and a close button, traps focus and returns focus to the card.
- Pesan spot ini sets the spot in the order form, closes the dialog, scrolls to #pesan and focuses the first empty field.
- A visually hidden live region announces: Foto 3 dari 8, spot Gedung dan lorong.
- Images below the fold use lazy loading and async decoding.

## 8. Conversion flow
1. Visitor presses any Pesan button or Pesan spot ini and lands on the order form, with the spot preselected if it came from the gallery.
2. Visitor fills nama, kampus and tanggal, optionally the rest.
3. On Kirim lewat WhatsApp: validate; on error show Isi bagian ini dulu next to the field and focus the first error.
4. Build the message from the template, encode with encodeURIComponent, open https://wa.me/{number}?text={message} in a new tab with noopener. The number is international format without plus or leading zero (starts with 62) and comes from ownerData.
5. Show the success text.
6. If the number is null, disable the send button and show a short note that the number is not set. Salin pesan copies the message with try/catch and shows Pesan disalin.

## 9. Performance and quality
- Fast first paint; hero images sized sensibly; WebP; lazy loading below the fold; fonts limited to those listed.
- Responsive at phone, tablet and desktop widths. Touch targets 44px.
- Accessible: contrast per section 3, alt text or aria-hidden on every image, keyboard access everywhere.
- No errors in the console on the main flow.

## 10. Image slots (all defined in data/images.ts)
Every slot renders a placeholder automatically when its file is missing: a gradient in the palette with a small mono label of the slot name. The subject slot placeholder is an inline SVG silhouette of a graduate in a gown and cap, so the hero works without any photo.
| File | Size | Notes and generation prompt for a stand-in image |
|---|---|---|
| hero-backdrop.webp | 2400x1350 | Warm golden-hour university campus building, soft haze, deep green and warm cream tones, no people, no text. Prompt: wide cinematic photo of an Indonesian university building at golden hour, soft atmospheric haze, shallow depth, warm cream light, deep green shadows, no people, no text, no logos |
| hero-architecture.webp | 2400x1350 | Pillars or arcade, framing the sides. Prompt: arched campus corridor with columns, warm light, seen from low angle, no people, no text |
| hero-subject.webp | 1400x1800 | Graduate in black gown and cap, waist up, transparent background (real file only). Stand-in prompt: graduate seen from behind or three-quarter, black gown, cap, plain light background, no face detail, no text |
| hero-foreground.webp | 2400x1350 | Soft warm bokeh and out-of-focus leaves on pure black. Prompt: soft warm golden bokeh light spots and blurred leaves on a pure black background, no text |
| spot-gerbang-1.webp, spot-gerbang-2.webp | 1200x1600 | Campus gate. Prompt: editorial documentary photo of a graduate in black gown at a university gate, seen from behind, warm golden hour, 85mm, shallow depth of field, no text, no logos |
| spot-gedung-1.webp, spot-gedung-2.webp | 1200x1600 | Building and corridor, same style |
| spot-taman-1.webp, spot-taman-2.webp | 1200x1600 | Garden and trees, same style |
| spot-venue-1.webp, spot-venue-2.webp | 1200x1600 | Graduation hall interior or entrance, same style |
All stand-in images must show no recognizable real person, no text and no logos. Real photos replace these files later with the same names, or by editing the paths in data/images.ts.

## 11. Constraints
- Do not add dependencies without approval.
- Do not change anything not named in the current step.
- Do not put API keys or secrets in client code.
- Do not add features beyond this document.
- Do not write invented prices, policies or phone numbers. Use null and the Segera diisi placeholder.
- Do not use em dashes in any visible text.
