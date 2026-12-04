export type SpotId = 'gerbang' | 'gedung' | 'taman' | 'venue';

export type FaqOwnerKey = 'maxGuests' | 'depositAndReschedule';

export type FaqMode = 'sessionDuration' | 'turnaround' | 'depositAndSchedule';

export interface NavLinkItem {
  label: string;
  href: string;
}

export interface SpotItem {
  id: SpotId;
  name: string;
  number: string;
}

export interface FaqItem {
  id: string;
  question: string;
  fixedAnswer?: string;
  ownerDataKey?: FaqOwnerKey;
  mode?: FaqMode;
}

export interface AssuranceItem {
  title: string;
  body: string;
}

export interface SiteContent {
  nav: {
    brand: string;
    links: NavLinkItem[];
    cta: {
      label: string;
      href: string;
    };
    whatsappAriaLabel: string;
  };
  hero: {
    label: string;
    line1: string;
    phrases: [string, string, string, string];
    srH1: string;
    sub: string;
    button: string;
  };
  about: {
    label: string;
    text: string;
    markers: [string, string, string];
    closing: string;
  };
  gallery: {
    label: string;
    title: string;
    sub: string;
    allLabel: string;
    spots: SpotItem[];
    items: Array<{
      id: string;
      spotId: SpotId;
      time: string;
      slotId: string;
    }>;
    viewerButton: string;
    captionTemplate: string;
    liveAnnouncementTemplate: string;
    illustrationLabel: string;
    illustrationNotice: string;
  };
  packages: {
    label: string;
    title: string;
    sub: string;
    badge: string;
    selectButton: string;
    rowLabels: {
      price: string;
      duration: string;
      photoCapture: string;
      editedPhotos: string;
      people: string;
      deposit: string;
      bonus: string;
    };
    units: {
      currencyPrefix: string;
      editedPhotos: string;
    };
    specialBanner: {
      title: string;
      body: string;
      button: string;
      depositLabel: string;
    };
    lines: {
      spotFreedomLabel: string;
      spotFreedom: string;
      deliveryLabel: string;
      extraTimeLabel: string;
      extraTimeValueTemplate: string;
      printAndFrameLabel: string;
      printAndFrameAvailablePrefix: string;
      muaLabel: string;
      mua: string;
    };
  };
  faq: {
    title: string;
    sessionDurationSummary: string;
    extraTimePrefix: string;
    extraTimeValueTemplate: string;
    turnaroundDeliveryNote: string;
    turnaroundPrefix: string;
    depositSummaryFixed: string;
    depositTermsPrefix: string;
    items: FaqItem[];
  };
  order: {
    label: string;
    title: string;
    sub: string;
    fields: {
      name: { label: string; placeholder: string };
      campus: { label: string; placeholder: string };
      date: { label: string };
      spot: { label: string; fallbackOption: string; helperText: string };
      package: {
        label: string;
        negotiatedOptionSuffix: string;
        specialWhatsappValue: string;
        pagiSiangNote: string;
        khususNote: string;
      };
      people: { label: string };
      mua: { label: string; options: [string, string] };
      photoSelection: {
        label: string;
        options: [string, string, string];
        helperText: string;
      };
      print: { label: string; options: [string, string] };
      notes: { label: string; placeholder: string };
    };
    buttons: {
      submit: string;
      copy: string;
      copied: string;
    };
    error: string;
    success: string;
    assurances: [AssuranceItem, AssuranceItem, AssuranceItem];
    whatsappTemplate: string;
  };
  footer: {
    bigTextPrefix: string;
    bigTextItalic: string;
    bigTextSuffix: string;
    labels: {
      whatsapp: string;
      instagram: string;
      studio: string;
      city: string;
      map: string;
    };
    mapActions: {
      showMap: string;
      openInMaps: string;
      iframeTitle: string;
    };
    endorsement: string;
  };
  meta: {
    title: string;
    description: string;
  };
  a11y: {
    skipToContent: string;
    openMenu: string;
    closeMenu: string;
    previous: string;
    next: string;
    close: string;
    placeholder: string;
  };
}

export const content: SiteContent = {
  nav: {
    brand: 'Momen Wisuda Pekalongan',
    links: [
      { label: 'Tentang', href: '#tentang' },
      { label: 'Spot', href: '#spot' },
      { label: 'Paket', href: '#paket' },
      { label: 'Tanya jawab', href: '#tanya' },
      { label: 'Pesan', href: '#pesan' },
    ],
    cta: {
      label: 'Pesan',
      href: '#pesan',
    },
    whatsappAriaLabel: 'Chat lewat WhatsApp',
  },
  hero: {
    label: 'FOTO WISUDA ON LOCATION · PEKALONGAN',
    line1: 'Wisudamu,',
    phrases: [
      'di kampus yang kamu perjuangkan.',
      'tanpa antre, tanpa buru-buru.',
      'bersama orang yang mengantarmu.',
      'satu hari yang tak terulang.',
    ],
    srH1: 'Foto wisuda on location di Pekalongan: Wisudamu, di kampus yang kamu perjuangkan.',
    sub: 'Sesi on location di kampus dan venue wisuda di Pekalongan. Harga tertulis, jadwal dikunci sebelum hari H.',
    button: 'Pesan tanggal wisudamu',
  },
  about: {
    label: 'TENTANG KAMI',
    text: 'Wisudamu terjadi di tempat yang kamu perjuangkan. Kami memotretnya di sana, dengan waktu yang cukup, tanpa antre, dan dengan harga yang sudah tertulis sebelum hari H.',
    markers: ['Tanpa antre', 'Harga tertulis', 'Jadwal dikunci'],
    closing: 'Momen Wisuda Pekalongan, oleh Mizumoto Creative Studio.',
  },
  gallery: {
    label: 'SPOT',
    title: 'Pilih tempat ceritamu.',
    sub: 'Geser untuk melihat. Ketuk satu foto untuk membukanya.',
    allLabel: 'Semua',
    spots: [
      { id: 'gerbang', name: 'Gerbang kampus', number: '01' },
      { id: 'gedung', name: 'Gedung dan lorong', number: '02' },
      { id: 'taman', name: 'Taman dan pohon', number: '03' },
      { id: 'venue', name: 'Venue wisuda', number: '04' },
    ],
    items: [
      { id: 'gerbang-1', spotId: 'gerbang', time: 'PAGI', slotId: 'spot-gerbang-1' },
      { id: 'gerbang-2', spotId: 'gerbang', time: 'SORE', slotId: 'spot-gerbang-2' },
      { id: 'gerbang-3', spotId: 'gerbang', time: 'SIANG', slotId: 'spot-gerbang-3' },
      { id: 'gerbang-4', spotId: 'gerbang', time: 'SORE', slotId: 'spot-gerbang-4' },
      { id: 'gedung-1', spotId: 'gedung', time: 'PAGI', slotId: 'spot-gedung-1' },
      { id: 'gedung-2', spotId: 'gedung', time: 'SORE', slotId: 'spot-gedung-2' },
      { id: 'gedung-3', spotId: 'gedung', time: 'SIANG', slotId: 'spot-gedung-3' },
      { id: 'gedung-4', spotId: 'gedung', time: 'SORE', slotId: 'spot-gedung-4' },
      { id: 'gedung-5', spotId: 'gedung', time: 'SORE', slotId: 'spot-gedung-5' },
      { id: 'gedung-6', spotId: 'gedung', time: 'SIANG', slotId: 'spot-gedung-6' },
      { id: 'gedung-7', spotId: 'gedung', time: 'SORE', slotId: 'spot-gedung-7' },
      { id: 'taman-1', spotId: 'taman', time: 'PAGI', slotId: 'spot-taman-1' },
      { id: 'taman-2', spotId: 'taman', time: 'SORE', slotId: 'spot-taman-2' },
      { id: 'taman-3', spotId: 'taman', time: 'PAGI', slotId: 'spot-taman-3' },
      { id: 'taman-4', spotId: 'taman', time: 'SORE', slotId: 'spot-taman-4' },
      { id: 'taman-5', spotId: 'taman', time: 'PAGI', slotId: 'spot-taman-5' },
      { id: 'taman-6', spotId: 'taman', time: 'PAGI', slotId: 'spot-taman-6' },
      { id: 'taman-7', spotId: 'taman', time: 'SORE', slotId: 'spot-taman-7' },
      { id: 'taman-8', spotId: 'taman', time: 'SORE', slotId: 'spot-taman-8' },
      { id: 'taman-9', spotId: 'taman', time: 'SIANG', slotId: 'spot-taman-9' },
      { id: 'venue-1', spotId: 'venue', time: 'PAGI', slotId: 'spot-venue-1' },
      { id: 'venue-2', spotId: 'venue', time: 'SIANG', slotId: 'spot-venue-2' },
      { id: 'venue-3', spotId: 'venue', time: 'SIANG', slotId: 'spot-venue-3' },
    ],
    viewerButton: 'Pesan spot ini',
    captionTemplate: 'SPOT {number} · {spotName} · {time}',
    liveAnnouncementTemplate: 'Foto {index} dari {total}, spot {spotName}',
    illustrationLabel: 'FOTO ILUSTRASI',
    illustrationNotice: 'Foto di bagian ini masih ilustrasi. Foto hasil karya kami menyusul.',
  },
  packages: {
    label: 'PAKET',
    title: 'Harga yang sama di hari H.',
    sub: 'Tiga paket. Semua tertulis di sini.',
    badge: 'Paling dipilih',
    selectButton: 'Pilih paket ini',
    rowLabels: {
      price: 'Harga',
      duration: 'Durasi sesi',
      photoCapture: 'Pengambilan foto',
      editedPhotos: 'Foto hasil edit',
      people: 'Jumlah orang',
      deposit: 'DP',
      bonus: 'Bonus',
    },
    units: {
      currencyPrefix: 'Rp',
      editedPhotos: 'foto',
    },
    specialBanner: {
      title: 'Sesi Khusus',
      body: 'Untuk rombongan, banyak wisudawan, atau kebutuhan yang tidak masuk paket di atas. Harga dihitung dari waktu dan kebutuhanmu, dikirim tertulis sebelum DP.',
      button: 'Konsultasi lewat WhatsApp',
      depositLabel: 'DP:',
    },
    lines: {
      spotFreedomLabel: 'Spot bebas',
      spotFreedom:
        'Spot bebas dalam satu area kampus atau venue, selama muat dalam durasi. Berpindah lokasi memakai waktu sesi.',
      deliveryLabel: 'Pengiriman file',
      extraTimeLabel: 'Tambahan waktu',
      extraTimeValueTemplate:
        '{price} per 30 menit, sudah termasuk {files} file edit, selama jadwal sesi berikutnya memungkinkan.',
      printAndFrameLabel: 'Cetak & bingkai',
      printAndFrameAvailablePrefix: 'Tersedia.',
      muaLabel: 'MUA',
      mua: 'Kami carikan kalau kamu butuh, dan kamu setuju harganya dulu. Harga MUA tidak termasuk paket. Kalau kamu sudah punya MUA, tidak masalah.',
    },
  },
  faq: {
    title: 'Sebelum kamu memesan.',
    sessionDurationSummary:
      'Sesi Ringkas dan Sesi Pagi dan Siang: 1 jam. Sesi Berdua: 2 jam. Sesi Khusus: sesuai kebutuhan.',
    extraTimePrefix: 'Tambahan waktu:',
    extraTimeValueTemplate: '{price} per 30 menit, selama jadwal sesi berikutnya memungkinkan.',
    turnaroundDeliveryNote:
      'Semua foto asli diunggah lewat tautan Google Drive di hari H. Foto hasil edit menyusul.',
    turnaroundPrefix: 'Lama pengerjaan:',
    depositSummaryFixed:
      'DP mengunci tanggal sesimu: Rp 150.000 untuk Sesi Ringkas, Sesi Pagi dan Siang, dan Sesi Berdua. Sesi Khusus: 50 persen dari harga yang disepakati, minimal Rp 150.000.',
    depositTermsPrefix: 'Ketentuan pelunasan dan perubahan jadwal:',
    items: [
      {
        id: 'durasi',
        question: 'Berapa lama sesinya?',
        mode: 'sessionDuration',
      },
      {
        id: 'biaya-tambahan',
        question: 'Apakah ada biaya tambahan di hari H?',
        fixedAnswer:
          'Harga paket di halaman ini sama dengan harga di hari H. Tambahan waktu, cetak, dan bingkai bersifat pilihan, dan harganya kami sampaikan sebelum kamu setuju.',
      },
      {
        id: 'hujan',
        question: 'Bagaimana kalau hujan?',
        fixedAnswer:
          'Kalau hujan, kami pindah ke lokasi di dalam gedung atau area yang tidak terkena hujan. Kamu juga bisa memilih menunggu hujan reda. Kalau ada beberapa klien di hari yang sama, menunggu berarti semua jadwal ikut mundur. Dalam keadaan terburuk, jadwal diatur ulang atau sebagian DP dikembalikan.',
      },
      {
        id: 'keluarga',
        question: 'Boleh bawa keluarga dan teman?',
        ownerDataKey: 'maxGuests',
      },
      {
        id: 'izin-kampus',
        question: 'Apakah kampus mengizinkan?',
        fixedAnswer: 'Izin lokasi sudah aman.',
      },
      {
        id: 'jumlah-foto',
        question: 'Berapa foto yang saya terima?',
        fixedAnswer:
          'Kamu menerima semua foto asli hasil sesi di hari H, ditambah foto hasil edit: 15 foto untuk Sesi Ringkas dan Sesi Pagi dan Siang, 30 foto untuk Sesi Berdua (15 per orang). Semua dikirim lewat tautan Google Drive.',
      },
      {
        id: 'pilih-foto',
        question: 'Siapa yang memilih foto untuk diedit?',
        fixedAnswer:
          'Fleksibel. Kamu boleh memilih sendiri dari semua foto asli, atau minta kami yang memilihkan. Kalau kamu memilih sendiri, pengerjaan edit menunggu daftar pilihanmu, jadi bisa lebih lama. Kalau kamu butuh cepat untuk dibagikan ke media sosial, kamu bisa langsung membagikan atau mengedit sendiri dari foto asli. Kalau kami yang memilihkan, edit selesai sesuai target waktu penyampaian.',
      },
      {
        id: 'hasil-foto',
        question: 'Kapan fotonya jadi?',
        mode: 'turnaround',
      },
      {
        id: 'makeup',
        question: 'Bagaimana dengan makeup?',
        fixedAnswer:
          'Kami bisa carikan MUA kalau kamu mau, harganya dibahas terpisah dan kamu setuju dulu. Kalau sudah punya MUA, tidak masalah.',
      },
      {
        id: 'dp-jadwal',
        question: 'Bagaimana DP dan jadwalnya?',
        mode: 'depositAndSchedule',
      },
    ],
  },
  order: {
    label: 'PESAN',
    title: 'Kunci tanggal wisudamu.',
    sub: 'Isi formulir, lalu kami lanjutkan lewat WhatsApp.',
    fields: {
      name: { label: 'Nama', placeholder: 'Nama lengkapmu' },
      campus: { label: 'Kampus', placeholder: 'Nama kampus' },
      date: { label: 'Tanggal wisuda' },
      spot: {
        label: 'Spot yang kamu mau',
        fallbackOption: 'Belum tahu, mohon disarankan',
        helperText: 'Pilihan gaya, bukan batas. Spot bebas dalam satu area, sesuai durasi.',
      },
      package: {
        label: 'Paket',
        negotiatedOptionSuffix: 'harga disepakati',
        specialWhatsappValue: 'Sesi Khusus (konsultasi harga)',
        pagiSiangNote: 'Jam pagi kami konfirmasi lewat WhatsApp.',
        khususNote: 'Harga disepakati dulu, lalu DP.',
      },
      people: { label: 'Jumlah orang' },
      mua: {
        label: 'Butuh MUA?',
        options: ['Ya, tolong carikan', 'Tidak, saya urus sendiri'],
      },
      photoSelection: {
        label: 'Pilih foto untuk diedit',
        options: [
          'Belum tahu, nanti kita putuskan',
          'Saya pilih sendiri',
          'Tolong dipilihkan',
        ],
        helperText:
          'Memilih sendiri bisa membuat pengerjaan edit lebih lama, karena menunggu pilihanmu.',
      },
      print: {
        label: 'Minat cetak dan bingkai?',
        options: ['Ya, kirimkan info harganya', 'Belum, mungkin nanti'],
      },
      notes: { label: 'Catatan', placeholder: 'Ada permintaan khusus?' },
    },
    buttons: {
      submit: 'Kirim lewat WhatsApp',
      copy: 'Salin pesan',
      copied: 'Pesan disalin',
    },
    error: 'Isi bagian ini dulu.',
    success:
      'Pesanmu sudah kami siapkan di WhatsApp. Kirim pesannya, kami balas secepatnya.',
    assurances: [
      {
        title: 'Harga paket tertulis.',
        body: 'Tambahan apa pun kami sampaikan harganya sebelum kamu setuju.',
      },
      {
        title: 'Tanpa antre.',
        body: 'Sesi kamu dipegang satu fotografer, tidak digilir.',
      },
      {
        title: 'Jadwal dikunci.',
        body: 'Setelah DP, tanggalmu tidak diberikan ke orang lain.',
      },
    ],
    whatsappTemplate:
      'Halo Momen Wisuda Pekalongan, saya {nama} dari {kampus}. Wisuda saya {tanggal}. Saya tertarik {paket} di {spot}, rombongan {jumlah} orang. MUA: {mua}. Cetak dan bingkai: {cetak}. Pilih foto: {pilih}. Catatan: {catatan}.',
  },
  footer: {
    bigTextPrefix: 'Sampai ketemu di ',
    bigTextItalic: 'hari wisudamu',
    bigTextSuffix: '.',
    labels: {
      whatsapp: 'WhatsApp',
      instagram: 'Instagram',
      studio: 'Mizumoto Creative Studio',
      city: 'Pekalongan',
      map: 'Peta lokasi',
    },
    mapActions: {
      showMap: 'Lihat peta',
      openInMaps: 'Buka di Google Maps',
      iframeTitle: 'Peta lokasi MIZUMOTO Creative Studio',
    },
    endorsement: 'A Graduation Photography Service by Mizumoto Creative Studio',
  },
  meta: {
    title: 'Foto Wisuda On Location Pekalongan | Momen Wisuda Pekalongan',
    description:
      'Foto wisuda on location di kampus dan venue wisuda Pekalongan. Harga tertulis, tanpa antre, jadwal dikunci sebelum hari H. Oleh Mizumoto Creative Studio.',
  },
  a11y: {
    skipToContent: 'Lewati ke konten',
    openMenu: 'Buka menu',
    closeMenu: 'Tutup menu',
    previous: 'Sebelumnya',
    next: 'Berikutnya',
    close: 'Tutup',
    placeholder: 'Segera diisi',
  },
};
