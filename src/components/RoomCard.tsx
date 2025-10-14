type RoomCardProps = {
  name: string;
  capacity: string;
  status: string;
};

export default function RoomCard({ name, capacity, status }: RoomCardProps) {
  const isAvailable = status === "Tersedia";

  return (
    <div className="bg-white p-5 rounded-2xl shadow hover:shadow-md transition">
      <h3 className="text-lg font-semibold mb-2">{name}</h3>
      <p className="text-sm text-gray-500 mb-3">Kapasitas: {capacity} orang</p>
      <span
        className={`px-3 py-1 rounded-full text-xs font-semibold ${
          isAvailable ? "bg-green-100 text-green-600" : "bg-red-100 text-red-600"
        }`}
      >
        {status}
      </span>
      <button className="block mt-4 w-full bg-blue-600 text-white py-2 rounded-lg hover:bg-blue-700">
        Pinjam Ruangan
      </button>
    </div>
  );
}
