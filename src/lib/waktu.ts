const formatJam = new Intl.DateTimeFormat("id-ID", {
  timeZone: "Asia/Jakarta",
  hour: "2-digit",
  minute: "2-digit",
});

const formatTanggal = new Intl.DateTimeFormat("id-ID", {
  timeZone: "UTC",
  day: "numeric",
  month: "short",
});

export const tulisJam = (detik: number) => formatJam.format(detik * 1000);

export const tulisMalam = (malam: string) =>
  formatTanggal.format(new Date(malam));
