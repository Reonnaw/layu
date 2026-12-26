// Dalam sentimeter. Sesuaikan setelah alat dirakit.
export const UKURAN = {
  pot: { tinggi: 5, jariAtas: 3.7, jariBawah: 2.6 },
  tiang: { tinggi: 4, jari: 0.2 },
  servo: { tinggi: 1.5, jari: 0.34 },
  tangkai: { panjang: 10.5, jari: 0.2 },
  daun: { panjang: 6.2, jari: 0.27 },
  kepala: { jari: 5, jariBiji: 1.75 },
};

export const TINGGI_SIKU = UKURAN.pot.tinggi + UKURAN.tiang.tinggi;

// Tangkai layu ke arah serong supaya lengkungnya terlihat dari samping.
export const ARAH_HADAP = 0.6;

export const WARNA = {
  kelopak: "#ffbf00",
  kelopakTerang: "#ffdf33",
  pangkal: "#d66400",
  pangkalTua: "#963a00",
  biji: "#1d0803",
  daun: "#66892a",
  tangkai: "#4a9a82",
  tanah: "#5a3520",
  pot: "#fffaf0",
  lampu: "#f2913d",
  tali: "#8a4b12",
  kering: "#a87d45",
  daunKering: "#7d7238",
};
