
import "./globals.css";
import { ReactNode } from "react";
import { Toaster } from 'react-hot-toast'; // <-- Impor Toaster

export const metadata = {
  title: "KampusApp Dashboard",
  description: "Sistem Peminjaman Ruangan Kampus",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="id">
      <body className="bg-gray-50 text-gray-800 min-h-screen">
        {/* Tambahkan Toaster di sini */}
        <Toaster 
          position="top-center"
          reverseOrder={false}
          toastOptions={{
            duration: 5000,
            style: {
              background: '#333',
              color: '#fff',
            },
          }}
        />
        {children}
      </body>
    </html>
  );
}