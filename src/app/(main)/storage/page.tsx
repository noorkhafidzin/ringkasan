import type { Metadata } from "next";
import { getStorageOverview } from "@/lib/storage";
import { StorageView } from "./storage-view";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Penyimpanan & Database",
  description:
    "Ukuran database, gambar tersimpan, gambar yang tidak tersematkan, dan backup server.",
};

export default async function StoragePage() {
  const overview = await getStorageOverview();
  return <StorageView overview={overview} />;
}
