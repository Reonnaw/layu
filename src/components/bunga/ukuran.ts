// Dalam sentimeter, dibaca dari gambar alat yang sudah jadi. Sesuaikan setelah diukur.
export const UKURAN = {
  pot: { tinggi: 7.3, jariAtas: 6.6, jariBawah: 5.4, bibir: 1.9 },
  // Tutup ada sedikit di bawah bibir pot, dan poros lengannya di bawah tutup.
  tutup: { turun: 0.4, tebal: 0.3, poros: 1 },
  celah: { lebar: 1.2, belakang: -0.9, depan: 3.2 },
  // Panjang dari poros. Jepit adalah bagian atas yang memegang kawat tangkai.
  lengan: { panjang: 7, tebal: 0.9, jepit: 3 },
  tangkai: { panjang: 9.2, jari: 0.12 },
  daun: { panjang: 3.9, lebar: 0.55, jari: 0.11 },
  kepala: { jari: 5, jariBiji: 1.75 },
  pir: { jari: 1.05, tinggi: 3.5 },
};

export const TINGGI_TUTUP = UKURAN.pot.tinggi - UKURAN.tutup.turun;
export const TINGGI_SIKU = TINGGI_TUTUP - UKURAN.tutup.poros;

// Tangkai layu ke arah serong supaya lengkungnya terlihat dari samping.
export const ARAH_HADAP = 0.6;

export const WARNA = {
  kelopak: "#f7a600",
  pangkal: "#d66400",
  pangkalTua: "#963a00",
  biji: "#2a0f06",
  daun: "#3f8a2c",
  tangkai: "#2c7f5a",
  lengan: "#3a8d60",
  tutup: "#6e3c1d",
  celah: "#24110a",
  pot: "#fffaf0",
  pir: "#ffffff",
  sensorCahaya: "#f08a72",
  kabel: "#1d1815",
  halaman: "#fff3d6",
  kopi: "#4a2412",
  lampu: "#f2913d",
  tali: "#8a4b12",
  kering: "#a87d45",
  daunKering: "#7d7238",
};
