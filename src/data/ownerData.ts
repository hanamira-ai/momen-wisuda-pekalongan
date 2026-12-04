import { content } from './content';

export interface PackageData {
  name: string | null;
  price: number | null;
  duration: string | null;
  photoCapture: string | null;
  editedPhotos: number | null;
  people: string | null;
  spots: number | null;
  depositAmount: number | null;
  bonus: string | null;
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
  delivery: string | null;
  packages: [PackageData, PackageData, PackageData];
  extraTime: number | null;
  extraTimeFiles: number | null;
  printInfo: string | null;
  turnaround: string | null;
  faqAnswers: FaqAnswersData;
}

export const ownerData: OwnerData = {
  whatsappNumber: '6285640066619',
  instagramHandle: 'mizumoto.id',
  mapQueryUrl:
    'https://www.google.com/maps/search/?api=1&query=MIZUMOTO%20Creative%20Studio',
  mapEmbedSrc:
    'https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3961.001848763688!2d109.62413897577213!3d-6.890380567427843!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x2e7026f84a6fdc6b%3A0x1914550d0b043b35!2sMIZUMOTO%20Creative%20Studio!5e0!3m2!1sen!2sid!4v1796322751840!5m2!1sen!2sid',
  delivery: 'Semua file hasil edit dikirim lewat tautan Google Drive.',
  packages: [
    {
      name: 'Sesi Ringkas',
      price: 300000,
      duration: '1 jam',
      photoCapture: 'Unlimited\nSesuai durasi pemotretan',
      editedPhotos: 15,
      people: 'Maksimal 6 orang\nTambahan Rp 10.000/orang',
      spots: 2,
      depositAmount: 150000, // OWNER_VALUE
      bonus: '',
    },
    {
      name: 'Sesi Lengkap',
      price: 550000,
      duration: '2 jam',
      photoCapture: 'Unlimited\nSesuai durasi pemotretan',
      editedPhotos: 30,
      people: 'Maksimal 6 orang\nTambahan Rp 10.000/orang',
      spots: 3,
      depositAmount: 150000, // OWNER_VALUE
      bonus: '',
    },
    {
      name: 'Sesi Istimewa',
      price: 800000,
      duration: '3 jam',
      photoCapture: 'Unlimited\nSesuai durasi pemotretan',
      editedPhotos: 50,
      people: 'Maksimal 6 orang\nTambahan Rp 10.000/orang',
      spots: 4,
      depositAmount: 150000, // OWNER_VALUE
      bonus: '',
    },
  ],
  extraTime: 150000, // OWNER_VALUE: per 30 minutes
  extraTimeFiles: 8, // OWNER_VALUE
  printInfo:
    'Ukuran dan harga kami kirim lewat WhatsApp atau kami tunjukkan saat sesi, dan kamu setuju dulu sebelum dipesan.',
  turnaround: '1 hari, maksimal H+3 jika antrean pesanan sedang padat.',
  faqAnswers: {
    maxGuests:
      'Boleh mengajak keluarga atau teman, namun tetap mengikuti batas jumlah orang serta biaya tambahan yang berlaku sesuai paket yang kamu pilih.',
    depositAndReschedule:
      'Pelunasan maksimal di hari H setelah sesi pemotretan selesai. Perubahan jadwal paling lambat H-3. Jika terjadi pembatalan sepihak dari klien yang sudah membayar DP, maka DP hangus. Jika pembatalan sepihak berasal dari fotografer, maka DP dikembalikan utuh.',
  },
};

export function valueOrPlaceholder(value: string | null | undefined): string {
  if (value === null || value === undefined || value.trim() === '') {
    return content.a11y.placeholder;
  }
  return value;
}

function collectNullFields(value: unknown, prefix = ''): string[] {
  if (value === null) {
    return prefix ? [prefix] : [];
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
