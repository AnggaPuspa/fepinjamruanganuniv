export default function Navbar() {
  return (
    <header className="bg-white shadow-sm px-6 py-3 flex justify-between items-center">
      <h1 className="text-lg font-semibold text-gray-700">Dashboard Peminjaman</h1>
      <div className="flex items-center gap-4">
        <span className="text-gray-600 text-sm">Hi, Mahasiswa 👋</span>
        <img
          src="https://i.pravatar.cc/40"
          alt="User"
          className="w-10 h-10 rounded-full border"
        />
      </div>
    </header>
  );
}
