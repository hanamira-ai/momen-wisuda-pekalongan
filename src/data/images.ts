import type { SpotId } from './content';

export interface ImageSlotConfig {
  id: string;
  slotLabel: string;
  path: string;
  width: number;
  height: number;
  alt: string;
  decorative?: boolean;
}

export interface GalleryPhotoConfig extends ImageSlotConfig {
  spotId: SpotId;
  time: string | null;
}

const baseUrl = import.meta.env.BASE_URL.endsWith('/')
  ? import.meta.env.BASE_URL
  : `${import.meta.env.BASE_URL}/`;

export const usingPlaceholderPhotos = false;

function assetPath(relativePath: string): string {
  return `${baseUrl}${relativePath.replace(/^\/+/, '')}`;
}

export const brandLogo: ImageSlotConfig = {
  id: 'brand-logo',
  slotLabel: 'brand-logo',
  path: assetPath('assets/aistudio/Green_Graduation_M_Badge_799fe84c.webp'),
  width: 1254,
  height: 1254,
  alt: '',
  decorative: true,
};

export const studioLogo: ImageSlotConfig = {
  id: 'studio-logo',
  slotLabel: 'studio-logo',
  path: assetPath('assets/aistudio/logo_mizumoto_CS_white_52339a75.png'),
  width: 3304,
  height: 1156,
  alt: 'Mizumoto Creative Studio',
};

export const heroImages: {
  backdrop: ImageSlotConfig;
  architecture: ImageSlotConfig;
  subject: ImageSlotConfig;
  foreground: ImageSlotConfig;
} = {
  backdrop: {
    id: 'hero-backdrop',
    slotLabel: 'hero-backdrop',
    path: assetPath('assets/aistudio/hero-backdrop_811f06d8.webp'),
    width: 1672,
    height: 941,
    alt: '',
    decorative: true,
  },
  architecture: {
    id: 'hero-architecture',
    slotLabel: 'hero-architecture',
    path: assetPath('assets/aistudio/hero-architecture_505a0956.webp'),
    width: 1672,
    height: 941,
    alt: '',
    decorative: true,
  },
  subject: {
    id: 'hero-subject',
    slotLabel: 'hero-subject',
    path: assetPath('assets/aistudio/hero-subject_5d907961.webp'),
    width: 1086,
    height: 1448,
    alt: '',
    decorative: true,
  },
  foreground: {
    id: 'hero-foreground',
    slotLabel: 'hero-foreground',
    path: assetPath('assets/aistudio/hero-foreground_0053f3f6.webp'),
    width: 1672,
    height: 941,
    alt: '',
    decorative: true,
  },
};

export const galleryPhotos: GalleryPhotoConfig[] = [
  {
    id: 'spot-gerbang-1',
    slotLabel: 'spot-gerbang-1',
    spotId: 'gerbang',
    time: null,
    path: assetPath('assets/aistudio/spot-gerbang-1_7250b588.webp'),
    width: 1086,
    height: 1448,
    alt: 'Wisudawan berfoto di area gerbang kampus Pekalongan',
  },
  {
    id: 'spot-gerbang-2',
    slotLabel: 'spot-gerbang-2',
    spotId: 'gerbang',
    time: null,
    path: assetPath('assets/aistudio/spot-gerbang-2_144423d6.webp'),
    width: 1086,
    height: 1448,
    alt: 'Potret wisuda di depan gerbang utama kampus Pekalongan',
  },
  {
    id: 'spot-gerbang-3',
    slotLabel: 'spot-gerbang-3',
    spotId: 'gerbang',
    time: null,
    path: assetPath('assets/aistudio/graduation-photo49_ec64983e.webp'),
    width: 1792,
    height: 2400,
    alt: 'Wisudawan berfoto bersama buket di pelataran depan gerbang kampus',
  },
  {
    id: 'spot-gerbang-4',
    slotLabel: 'spot-gerbang-4',
    spotId: 'gerbang',
    time: null,
    path: assetPath('assets/aistudio/graduation-photo50_ce75791b.webp'),
    width: 1792,
    height: 2400,
    alt: 'Potret wisudawan di area halaman masuk kampus dengan buket bunga',
  },
  {
    id: 'spot-gedung-1',
    slotLabel: 'spot-gedung-1',
    spotId: 'gedung',
    time: null,
    path: assetPath('assets/aistudio/spot-gedung-1_c1012ccf.webp'),
    width: 1086,
    height: 1448,
    alt: 'Wisudawan duduk di tangga depan pilar gedung kampus membawa buket bunga',
  },
  {
    id: 'spot-gedung-2',
    slotLabel: 'spot-gedung-2',
    spotId: 'gedung',
    time: null,
    path: assetPath('assets/aistudio/spot-gedung-2_5a4e78b7.webp'),
    width: 1086,
    height: 1448,
    alt: 'Potret wisudawan dengan latar arsitektur gedung kampus',
  },
  {
    id: 'spot-gedung-3',
    slotLabel: 'spot-gedung-3',
    spotId: 'gedung',
    time: null,
    path: assetPath('assets/aistudio/graduation-photo40_488802cb.webp'),
    width: 1792,
    height: 2400,
    alt: 'Potret wisudawan di depan fasad kaca gedung kampus',
  },
  {
    id: 'spot-gedung-4',
    slotLabel: 'spot-gedung-4',
    spotId: 'gedung',
    time: null,
    path: assetPath('assets/aistudio/graduation-photo42_4bb8e8c6.webp'),
    width: 1792,
    height: 2400,
    alt: 'Sesi foto wisuda di sisi dinding kaca dan selasar gedung kampus',
  },
  {
    id: 'spot-gedung-5',
    slotLabel: 'spot-gedung-5',
    spotId: 'gedung',
    time: null,
    path: assetPath('assets/aistudio/graduation-photo46_3db72348.webp'),
    width: 896,
    height: 1200,
    alt: 'Potret wisudawan di lorong beton samping taman kampus',
  },
  {
    id: 'spot-gedung-6',
    slotLabel: 'spot-gedung-6',
    spotId: 'gedung',
    time: null,
    path: assetPath('assets/aistudio/graduation-photo35_9c240709.webp'),
    width: 896,
    height: 1200,
    alt: 'Wisudawan berdiri di jalur pedestrian dengan latar gedung kampus bertingkat',
  },
  {
    id: 'spot-gedung-7',
    slotLabel: 'spot-gedung-7',
    spotId: 'gedung',
    time: null,
    path: assetPath('assets/aistudio/graduation-photo33_6915b7a8.webp'),
    width: 1792,
    height: 2400,
    alt: 'Potret wisudawan bersandar di pagar balkon gedung kampus bergaya klasik',
  },
  {
    id: 'spot-taman-1',
    slotLabel: 'spot-taman-1',
    spotId: 'taman',
    time: null,
    path: assetPath('assets/aistudio/spot-taman-1_57930973.webp'),
    width: 1086,
    height: 1448,
    alt: 'Foto wisuda di taman kampus di bawah rindang pepohonan',
  },
  {
    id: 'spot-taman-2',
    slotLabel: 'spot-taman-2',
    spotId: 'taman',
    time: null,
    path: assetPath('assets/aistudio/spot-taman-2_2ab33389.webp'),
    width: 1086,
    height: 1448,
    alt: 'Momen wisuda dengan cahaya hangat di area taman dan pohon',
  },
  {
    id: 'spot-taman-3',
    slotLabel: 'spot-taman-3',
    spotId: 'taman',
    time: null,
    path: assetPath('assets/aistudio/graduation-photo38_52489bf1.webp'),
    width: 1792,
    height: 2400,
    alt: 'Wisudawan membawa payung kertas di area taman teduh dan tanaman hijau',
  },
  {
    id: 'spot-taman-4',
    slotLabel: 'spot-taman-4',
    spotId: 'taman',
    time: null,
    path: assetPath('assets/aistudio/graduation-photo36_c3ca1dfa.webp'),
    width: 1792,
    height: 2400,
    alt: 'Potret wisuda di balik dedaunan tropis dan pilar selasar terbuka',
  },
  {
    id: 'spot-taman-5',
    slotLabel: 'spot-taman-5',
    spotId: 'taman',
    time: null,
    path: assetPath('assets/aistudio/graduation-photo26_50a76c15.webp'),
    width: 896,
    height: 1200,
    alt: 'Wisudawan memegang map ijazah dengan latar palem dan taman kampus',
  },
  {
    id: 'spot-taman-6',
    slotLabel: 'spot-taman-6',
    spotId: 'taman',
    time: null,
    path: assetPath('assets/aistudio/graduation-photo28_7cd7334d.webp'),
    width: 896,
    height: 1200,
    alt: 'Wisudawan duduk di bangku kayu taman berbunga kampus',
  },
  {
    id: 'spot-taman-7',
    slotLabel: 'spot-taman-7',
    spotId: 'taman',
    time: null,
    path: assetPath('assets/aistudio/graduation-photo29_8c05a296.webp'),
    width: 1792,
    height: 2400,
    alt: 'Potret close-up wisudawan memegang map ijazah biru di taman kampus',
  },
  {
    id: 'spot-taman-8',
    slotLabel: 'spot-taman-8',
    spotId: 'taman',
    time: null,
    path: assetPath('assets/aistudio/graduation-photo31_1e507933.webp'),
    width: 1792,
    height: 2400,
    alt: 'Wisudawan berdiri santai di tepi tembok batu jalan setapak taman kampus',
  },
  {
    id: 'spot-taman-9',
    slotLabel: 'spot-taman-9',
    spotId: 'taman',
    time: null,
    path: assetPath('assets/aistudio/graduation-photo32_5ae5dec2.webp'),
    width: 1792,
    height: 2400,
    alt: 'Potret wisudawan penuh badan di jalur taman rindang pepohonan',
  },
  {
    id: 'spot-venue-1',
    slotLabel: 'spot-venue-1',
    spotId: 'venue',
    time: null,
    path: assetPath('assets/aistudio/spot-venue-1_c93d408e.webp'),
    width: 1086,
    height: 1448,
    alt: 'Foto wisuda di pintu masuk dan pelataran venue wisuda Pekalongan',
  },
  {
    id: 'spot-venue-2',
    slotLabel: 'spot-venue-2',
    spotId: 'venue',
    time: null,
    path: assetPath('assets/aistudio/spot-venue-2_5a8ac7bb.webp'),
    width: 1086,
    height: 1448,
    alt: 'Potret wisuda di dalam area venue wisuda Pekalongan',
  },
  {
    id: 'spot-venue-3',
    slotLabel: 'spot-venue-3',
    spotId: 'venue',
    time: null,
    path: assetPath('assets/aistudio/graduation-photo47_968b4523.webp'),
    width: 896,
    height: 1200,
    alt: 'Wisudawan duduk di tangga pelataran venue wisuda membawa map ijazah',
  },
];
