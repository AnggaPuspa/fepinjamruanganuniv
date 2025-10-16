export type Room = {
  id: number;
  nama: string;
  tipe: string;
  kapasitas: number;
  fasilitas: string[];
  foto: string;
  status: "tersedia" | "digunakan";
};

export type PermohonanData = {
  ruanganId: string;
  namaKegiatan: string;
  deskripsi?: string;
  mulaiAt: string;
  selesaiAt: string;
  jumlahPeserta: number;
  userId?: string;
};

export type RuanganData = {
  nama: string;
  kapasitas: number;
  fasilitas?: string[];
  foto?: string;
};
