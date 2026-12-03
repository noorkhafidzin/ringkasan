import Link from "next/link";
import { Button } from "@/components/ui/button";

export default function NotFound() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-6 p-4 text-center">
      <div className="text-6xl">🔍</div>
      <div>
        <h1 className="text-2xl font-bold text-gray-900 dark:text-gray-100">404 – Halaman tidak ditemukan</h1>
        <p className="mt-2 text-gray-500 dark:text-gray-400">Halaman yang kamu cari tidak ada atau sudah dipindahkan.</p>
      </div>
      <Link href="/">
        <Button>Kembali ke Beranda</Button>
      </Link>
    </div>
  );
}
