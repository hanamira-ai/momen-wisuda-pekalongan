import { content } from '../data/content';

export interface OrderMessageValues {
  nama: string;
  kampus: string;
  tanggal: string;
  spot: string;
  paket: string;
  jumlah: string;
  mua: string;
  cetak: string;
  pilih: string;
  catatan: string;
}

const dateFormatter = new Intl.DateTimeFormat('id-ID', {
  weekday: 'long',
  day: 'numeric',
  month: 'long',
  year: 'numeric',
  timeZone: 'UTC',
});

function orDash(value: string): string {
  const trimmed = value.trim();
  return trimmed === '' ? '-' : trimmed;
}

export function formatOrderDate(isoDate: string): string {
  const trimmed = isoDate.trim();
  if (trimmed === '') return '-';

  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(trimmed);
  if (!match) return trimmed;

  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  const utcDate = new Date(Date.UTC(year, month - 1, day));

  if (
    Number.isNaN(utcDate.getTime()) ||
    utcDate.getUTCFullYear() !== year ||
    utcDate.getUTCMonth() !== month - 1 ||
    utcDate.getUTCDate() !== day
  ) {
    return '-';
  }

  return dateFormatter.format(utcDate);
}

export function buildMessage(values: OrderMessageValues): string {
  return content.order.whatsappTemplate
    .replace('{nama}', orDash(values.nama))
    .replace('{kampus}', orDash(values.kampus))
    .replace('{tanggal}', formatOrderDate(values.tanggal))
    .replace('{paket}', orDash(values.paket))
    .replace('{spot}', orDash(values.spot))
    .replace('{jumlah}', orDash(values.jumlah))
    .replace('{mua}', orDash(values.mua))
    .replace('{cetak}', orDash(values.cetak))
    .replace('{pilih}', orDash(values.pilih))
    .replace('{catatan}', orDash(values.catatan));
}

export function buildLink(number: string, message: string): string {
  const cleanNumber = number.replace(/[^\d]/g, '');
  return `https://wa.me/${cleanNumber}?text=${encodeURIComponent(message)}`;
}
