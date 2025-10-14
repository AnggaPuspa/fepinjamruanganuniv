export type Room = {
  id: number;
  nama: string;
  tipe: string;
  kapasitas: number;
  fasilitas: string[];
  foto: string;
  status: "tersedia" | "digunakan";
};
