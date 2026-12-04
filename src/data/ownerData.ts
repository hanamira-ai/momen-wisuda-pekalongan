import { content } from './content';

export type PackageId = 'ringkas' | 'pagi-siang' | 'berdua' | 'khusus';

export interface PackageData {
  id: PackageId;
  name: string | null;
  label: string | null;
  price: number | null;
  duration?: string | null;
  durationNote?: string | null;
  editedPhotos?: number | null;
  editedNote?: string | null;
  peopleNote?: string | null;
  depositAmount?: number | null;
  depositNote?: string | null;
  bonus?: string | null;
}

export interface FaqAnswersData {
  maxGuests: string | null;
  depositAndReschedule: string | null;
}

export interface OwnerData {
  whatsappNumber: string | null;
  instagramHandle: string | null;
  mapQueryUrl: string | null;
  mapEmbedSrc: string | null;
  shootingValue: string;
  shootingNote: string;
  deliveredNote: string;
  delivery: string | null;
  packages: [PackageData, PackageData, PackageData, PackageData];
  extraTime: number | null;
  extraTimeFiles: number | null;
  printInfo: string | null;
  turnaround: string | null;
  faqAnswers: FaqAnswersData;
}

const DELIVERED_NOTE =
  'Semua foto asli diunggah lewat tautan Google Drive di hari H. Foto hasil edit menyusul sesuai jumlah di paketmu.';

export const ownerData: OwnerData = {
  whatsappNumber: '6285640066619',
  instagramHandle: 'mizumoto.id',
  mapQueryUrl:
    'https://www.google.com/maps/search/?api=1&query=MIZUMOTO%20Creative%20Studio',
  mapEmbedSrc:
    'https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3961.001848763688!2d109.62413897577213!3d-6.890380567427843!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x2e7026f84a6fdc6b%3A0x1914550d0b043b35!2sMIZUMOTO%20Creative%20Studio!5e0!3m2!1sen!2sid!4v1796322751840!5m2!1sen!2sid',
  shootingValue: 'Unlimited',
  shootingNote: 'Sesuai durasi pemotretan. Semua foto asli ikut diserahkan di hari H.',
  deliveredNote: DELIVERED_NOTE,
  delivery: DELIVERED_NOTE,
  packages: [
    {
      id: 'ringkas',
      name: 'Sesi Ringkas',
      label: 'Untuk 1 wisudawan',
      price: 300000,
      duration: '1 jam',
      editedPhotos: 15,
      peopleNote: 'Maksimal 10 orang, termasuk wisudawan',
      depositAmount: 150000,
      bonus: '',
    },
    {
      id: 'pagi-siang',
      name: 'Sesi Pagi dan Siang',
      label: 'Untuk 1 wisudawan, makeup masih segar',
      price: 400000,
      duration: '1 jam',
      durationNote:
        'Sesi pagi maksimal 30 menit, sisanya di siang hari. Jam pagi kami konfirmasi saat jadwal dikunci.',
      editedPhotos: 15, // OWNER_VALUE
      peopleNote: 'Maksimal 10 orang, termasuk wisudawan', // OWNER_VALUE
      depositAmount: 150000,
      bonus: '',
    },
    {
      id: 'berdua',
      name: 'Sesi Berdua',
      label: 'Untuk 2 wisudawan',
      price: 500000,
      duration: '2 jam', // OWNER_VALUE
      durationNote: 'Dua wisudawan bergiliran di spot yang sama.',
      editedPhotos: 30, // OWNER_VALUE
      editedNote: '15 foto per orang', // OWNER_VALUE
      peopleNote: 'Maksimal 10 orang, termasuk 2 wisudawan', // OWNER_VALUE
      depositAmount: 150000,
      bonus: '',
    },
    {
      id: 'khusus',
      name: 'Sesi Khusus',
      label: 'Rombongan atau kebutuhan lain',
      price: null,
      depositNote: '50 persen dari harga yang disepakati, minimal Rp 150.000', // OWNER_VALUE
    },
  ],
  extraTime: 150000, // OWNER_VALUE: per 30 minutes
  extraTimeFiles: 8, // OWNER_VALUE
  printInfo:
    'Ukuran dan harga kami kirim lewat WhatsApp atau kami tunjukkan saat sesi, dan kamu setuju dulu sebelum dipesan.',
  turnaround:
    'Paling cepat pada hari yang sama atau H+1, dan maksimal H+3 jika menunggu pilihan foto atau jadwal antrean sedang padat.',
  faqAnswers: {
    maxGuests: 'Maksimal 10 orang, termasuk wisudawan. Lebih dari itu, pilih Sesi Khusus.', // OWNER_VALUE
    depositAndReschedule:
      'Pelunasan maksimal dilakukan pada hari H setelah sesi pemotretan selesai. Perubahan jadwal diajukan paling lambat H-3. Jika terjadi pembatalan sepihak dari klien yang sudah membayar DP, maka DP dinyatakan hangus; sedangkan jika pembatalan sepihak berasal dari pihak fotografer, DP akan dikembalikan utuh.',
  },
};

export function valueOrPlaceholder(value: string | null | undefined): string {
  if (value === null || value === undefined || value.trim() === '') {
    return content.a11y.placeholder;
  }
  return value;
}

function isNegotiatedPackagePrice(prefix: string): boolean {
  return prefix === 'packages[3].price' && ownerData.packages[3].id === 'khusus';
}

function collectNullFields(value: unknown, prefix = ''): string[] {
  if (value === null) {
    if (!prefix || isNegotiatedPackagePrice(prefix)) {
      return [];
    }
    return [prefix];
  }
  if (Array.isArray(value)) {
    return value.flatMap((item, index) => collectNullFields(item, `${prefix}[${index}]`));
  }
  if (typeof value === 'object' && value !== undefined) {
    return Object.entries(value).flatMap(([key, val]) =>
      collectNullFields(val, prefix ? `${prefix}.${key}` : key),
    );
  }
  return [];
}

let warnedOnce = false;

if (import.meta.env.DEV && !warnedOnce) {
  warnedOnce = true;
  const nullFields = collectNullFields(ownerData);
  if (nullFields.length > 0) {
    console.warn(
      `[ownerData] Field berikut masih null dan akan menampilkan "${content.a11y.placeholder}":\n- ${nullFields.join('\n- ')}`,
    );
  }
}
