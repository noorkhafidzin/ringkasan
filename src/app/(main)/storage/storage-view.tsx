"use client";

import { useState, useTransition } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { TopBar } from "@/components/nav/top-bar";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Dialog } from "@/components/ui/dialog";
import { deleteOrphanImages } from "@/app/actions/storage";
import { cn, formatBytes, formatDate } from "@/lib/utils";
import type { StorageOverview } from "@/lib/storage";
import {
  AlertTriangle,
  ArrowLeft,
  Archive,
  CheckCircle2,
  Database,
  Image as ImageIcon,
  Server,
  Trash2,
} from "lucide-react";

interface StorageViewProps {
  overview: StorageOverview;
}

const PREVIEW_LIMIT = 24;

function StatRow({
  label,
  value,
  mono = false,
}: {
  label: string;
  value: string;
  mono?: boolean;
}) {
  return (
    <div className="flex items-start justify-between gap-3 py-2">
      <dt className="shrink-0 text-xs text-gray-500 dark:text-gray-400">{label}</dt>
      <dd
        className={cn(
          "text-right text-xs font-medium text-gray-900 dark:text-gray-100",
          mono && "break-all font-mono text-[11px]",
        )}
      >
        {value}
      </dd>
    </div>
  );
}

function CountTile({ label, value }: { label: string; value: number }) {
  return (
    <div className="rounded-xl bg-gray-50 px-3 py-2 dark:bg-gray-800/60">
      <p className="text-[11px] text-gray-500 dark:text-gray-400">{label}</p>
      <p className="mt-0.5 text-lg font-bold leading-tight text-gray-900 dark:text-gray-100">
        {value}
      </p>
    </div>
  );
}

export function StorageView({ overview }: StorageViewProps) {
  const router = useRouter();
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [isPending, startTransition] = useTransition();
  const [message, setMessage] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  const { database, uploads, content, backups, disk } = overview;
  const orphanCount = uploads.orphanFiles.length;
  const orphanPreview = uploads.orphanFiles.slice(0, PREVIEW_LIMIT);
  const hiddenOrphans = orphanCount - orphanPreview.length;
  const diskUsed = disk ? Math.max(disk.totalBytes - disk.freeBytes, 0) : 0;
  const diskUsedPercent =
    disk && disk.totalBytes > 0
      ? Math.round((diskUsed / disk.totalBytes) * 100)
      : 0;

  function handleDelete() {
    startTransition(async () => {
      try {
        const result = await deleteOrphanImages();
        setShowDeleteModal(false);
        setMessage({
          type: "success",
          text:
            result.deleted > 0
              ? `${result.deleted} gambar dihapus dan ${formatBytes(result.freedBytes)} dibebaskan.`
              : "Tidak ada gambar yang perlu dihapus.",
        });
        router.refresh();
      } catch {
        setMessage({
          type: "error",
          text: "Gagal menghapus gambar. Coba lagi.",
        });
      }
    });
  }

  return (
    <>
      <TopBar
        title="Penyimpanan & Database"
        subtitle="Isi aplikasi dan berkas server"
        contentClassName="max-w-lg md:max-w-4xl"
        left={
          <Link href="/profile">
            <Button variant="ghost" size="icon-sm" aria-label="Kembali ke profil">
              <ArrowLeft size={18} />
            </Button>
          </Link>
        }
      />

      <div className="mx-auto flex max-w-lg flex-col gap-4 p-4 md:max-w-4xl">
        {message && (
          <div
            className={cn(
              "rounded-xl border p-3 text-xs font-medium",
              message.type === "success"
                ? "border-green-200 bg-green-50 text-green-800 dark:border-green-800 dark:bg-green-950/40 dark:text-green-300"
                : "border-red-200 bg-red-50 text-red-800 dark:border-red-800 dark:bg-red-950/40 dark:text-red-300",
            )}
          >
            {message.text}
          </div>
        )}

        <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
          <Card className="border-gray-200 bg-white p-4 dark:border-gray-800 dark:bg-gray-900">
            <div className="flex items-center gap-1.5 text-gray-500 dark:text-gray-400">
              <Database size={14} />
              <p className="text-xs font-medium">Ukuran database</p>
            </div>
            <p className="mt-1 text-2xl font-bold text-gray-900 dark:text-gray-100">
              {formatBytes(database.totalBytes)}
            </p>
            <p className="mt-0.5 text-[11px] text-gray-500 dark:text-gray-400">
              DB {formatBytes(database.mainBytes)} + WAL {formatBytes(database.walBytes)}
            </p>
          </Card>

          <Card className="border-gray-200 bg-white p-4 dark:border-gray-800 dark:bg-gray-900">
            <div className="flex items-center gap-1.5 text-gray-500 dark:text-gray-400">
              <ImageIcon size={14} />
              <p className="text-xs font-medium">Gambar tersimpan</p>
            </div>
            <p className="mt-1 text-2xl font-bold text-gray-900 dark:text-gray-100">
              {formatBytes(uploads.totalBytes)}
            </p>
            <p className="mt-0.5 text-[11px] text-gray-500 dark:text-gray-400">
              {uploads.totalFiles} berkas, {uploads.referencedFiles} tersematkan
            </p>
          </Card>

          <Card className="border-gray-200 bg-white p-4 dark:border-gray-800 dark:bg-gray-900">
            <div className="flex items-center gap-1.5 text-gray-500 dark:text-gray-400">
              <Trash2 size={14} />
              <p className="text-xs font-medium">Gambar yatim</p>
            </div>
            <p
              className={cn(
                "mt-1 text-2xl font-bold",
                orphanCount > 0
                  ? "text-red-700 dark:text-red-400"
                  : "text-green-700 dark:text-green-400",
              )}
            >
              {formatBytes(uploads.orphanBytes)}
            </p>
            <p className="mt-0.5 text-[11px] text-gray-500 dark:text-gray-400">
              {orphanCount > 0
                ? `${orphanCount} berkas tidak tersematkan`
                : "Semua gambar tersematkan"}
            </p>
          </Card>

          <Card className="border-gray-200 bg-white p-4 dark:border-gray-800 dark:bg-gray-900">
            <div className="flex items-center gap-1.5 text-gray-500 dark:text-gray-400">
              <Archive size={14} />
              <p className="text-xs font-medium">Backup terakhir</p>
            </div>
            <p className="mt-1 text-2xl font-bold text-gray-900 dark:text-gray-100">
              {backups.latest ? formatBytes(backups.latest.size) : "Belum ada"}
            </p>
            <p className="mt-0.5 text-[11px] text-gray-500 dark:text-gray-400">
              {backups.latest
                ? formatDate(backups.latest.modifiedAt)
                : "Jalankan npm run backup"}
            </p>
          </Card>
        </div>

        <Card className="border-gray-200 bg-white p-4 dark:border-gray-800 dark:bg-gray-900">
          <div className="flex items-center gap-2">
            <Database size={16} className="text-primary-600 dark:text-primary-400" />
            <h2 className="text-sm font-semibold text-gray-900 dark:text-gray-100">
              Database
            </h2>
          </div>

          <dl className="mt-2 divide-y divide-gray-100 dark:divide-gray-800">
            <StatRow label="Lokasi" value={database.path} mono />
            <StatRow label="File utama" value={formatBytes(database.mainBytes)} />
            <StatRow label="WAL" value={formatBytes(database.walBytes)} />
            {database.shmBytes > 0 && (
              <StatRow label="Shared memory" value={formatBytes(database.shmBytes)} />
            )}
            <StatRow
              label="Teks ringkasan"
              value={formatBytes(content.summaryTextBytes)}
            />
          </dl>

          <h3 className="mt-4 text-xs font-semibold text-gray-700 dark:text-gray-300">
            Isi database
          </h3>
          <div className="mt-2 grid grid-cols-2 gap-2 sm:grid-cols-4">
            <CountTile label="Mata kuliah" value={content.subjects} />
            <CountTile label="Ringkasan" value={content.summaries} />
            <CountTile label="Set latihan" value={content.quizzes} />
            <CountTile label="Soal" value={content.questions} />
            <CountTile label="Percobaan latihan" value={content.practiceAttempts} />
            <CountTile label="Simulasi selesai" value={content.examAttempts} />
            <CountTile label="Ujian berjalan" value={content.examInProgress} />
          </div>
        </Card>

        <Card className="border-gray-200 bg-white p-4 dark:border-gray-800 dark:bg-gray-900">
          <div className="flex flex-wrap items-start justify-between gap-2">
            <div className="flex items-start gap-2">
              <ImageIcon size={16} className="mt-0.5 text-primary-600 dark:text-primary-400" />
              <div>
                <h2 className="text-sm font-semibold text-gray-900 dark:text-gray-100">
                  Gambar
                </h2>
                <p className="mt-0.5 text-xs text-gray-500 dark:text-gray-400">
                  Berkas tersimpan di folder uploads server.
                </p>
              </div>
            </div>
            <Button
              type="button"
              variant="danger"
              size="sm"
              className="min-h-[44px] gap-1.5"
              onClick={() => setShowDeleteModal(true)}
              disabled={orphanCount === 0}
            >
              <Trash2 size={15} />
              Hapus gambar yatim
            </Button>
          </div>

          <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-4">
            <div className="rounded-xl bg-gray-50 p-3 dark:bg-gray-800/60">
              <p className="text-[11px] text-gray-500 dark:text-gray-400">Total gambar</p>
              <p className="mt-0.5 text-sm font-bold text-gray-900 dark:text-gray-100">
                {uploads.totalFiles} berkas
              </p>
              <p className="text-[11px] text-gray-500 dark:text-gray-400">
                {formatBytes(uploads.totalBytes)}
              </p>
            </div>
            <div className="rounded-xl bg-gray-50 p-3 dark:bg-gray-800/60">
              <p className="text-[11px] text-gray-500 dark:text-gray-400">Tersematkan</p>
              <p className="mt-0.5 text-sm font-bold text-green-700 dark:text-green-400">
                {uploads.referencedFiles} berkas
              </p>
              <p className="text-[11px] text-gray-500 dark:text-gray-400">
                {formatBytes(uploads.referencedBytes)}
              </p>
            </div>
            <div className="rounded-xl bg-gray-50 p-3 dark:bg-gray-800/60">
              <p className="text-[11px] text-gray-500 dark:text-gray-400">Tidak tersematkan</p>
              <p className="mt-0.5 text-sm font-bold text-red-700 dark:text-red-400">
                {orphanCount} berkas
              </p>
              <p className="text-[11px] text-gray-500 dark:text-gray-400">
                {formatBytes(uploads.orphanBytes)}
              </p>
            </div>
            <div className="rounded-xl bg-gray-50 p-3 dark:bg-gray-800/60">
              <p className="text-[11px] text-gray-500 dark:text-gray-400">Referensi hilang</p>
              <p
                className={cn(
                  "mt-0.5 text-sm font-bold",
                  uploads.missingReferences.length > 0
                    ? "text-amber-700 dark:text-amber-400"
                    : "text-gray-900 dark:text-gray-100",
                )}
              >
                {uploads.missingReferences.length} berkas
              </p>
              <p className="text-[11px] text-gray-500 dark:text-gray-400">
                Tidak ada di server
              </p>
            </div>
          </div>

          {uploads.missingReferences.length > 0 && (
            <div className="mt-3 rounded-xl border border-amber-200 bg-amber-50 p-3 dark:border-amber-800 dark:bg-amber-950/30">
              <p className="flex items-center gap-1.5 text-xs font-semibold text-amber-900 dark:text-amber-200">
                <AlertTriangle size={14} />
                {uploads.missingReferences.length} referensi gambar tidak ditemukan
              </p>
              <ul className="mt-1.5 space-y-1 text-[11px] text-amber-800 dark:text-amber-300">
                {uploads.missingReferences.slice(0, 5).map((reference) => (
                  <li key={`${reference.summaryId}-${reference.name}`} className="break-all">
                    {reference.summaryTitle}: {reference.name}
                  </li>
                ))}
              </ul>
              {uploads.missingReferences.length > 5 && (
                <p className="mt-1 text-[11px] text-amber-800 dark:text-amber-300">
                  +{uploads.missingReferences.length - 5} referensi lain.
                </p>
              )}
            </div>
          )}

          {orphanCount === 0 ? (
            <div className="mt-3 flex items-center gap-2 rounded-xl border border-green-200 bg-green-50 p-3 dark:border-green-800 dark:bg-green-950/30">
              <CheckCircle2 size={16} className="shrink-0 text-green-700 dark:text-green-400" />
              <p className="text-xs text-green-800 dark:text-green-300">
                Semua gambar tersimpan sudah tersematkan di ringkasan.
              </p>
            </div>
          ) : (
            <div className="mt-3">
              <div className="flex items-center justify-between gap-2">
                <p className="text-xs font-semibold text-gray-700 dark:text-gray-300">
                  Pratinjau gambar yatim
                </p>
                <p className="text-xs text-gray-500 dark:text-gray-400">
                  {formatBytes(uploads.orphanBytes)}
                </p>
              </div>
              <div className="mt-2 grid grid-cols-3 gap-2 sm:grid-cols-4 lg:grid-cols-6">
                {orphanPreview.map((file) => (
                  <div
                    key={file.name}
                    className="overflow-hidden rounded-lg border border-gray-200 bg-gray-50 dark:border-gray-800 dark:bg-gray-800"
                  >
                    <div className="aspect-square">
                      <img
                        src={`/api/uploads/${file.name}`}
                        alt={`Gambar yatim ${file.name}`}
                        loading="lazy"
                        className="h-full w-full object-cover"
                      />
                    </div>
                    <p
                      className="truncate px-1.5 py-1 text-[10px] text-gray-500 dark:text-gray-400"
                      title={file.name}
                    >
                      {formatBytes(file.size)}
                    </p>
                  </div>
                ))}
              </div>
              {hiddenOrphans > 0 && (
                <p className="mt-2 text-[11px] text-gray-500 dark:text-gray-400">
                  +{hiddenOrphans} gambar lain tidak ditampilkan.
                </p>
              )}
            </div>
          )}
        </Card>

        <Card className="border-gray-200 bg-white p-4 dark:border-gray-800 dark:bg-gray-900">
          <div className="flex items-center gap-2">
            <Server size={16} className="text-primary-600 dark:text-primary-400" />
            <h2 className="text-sm font-semibold text-gray-900 dark:text-gray-100">
              Backup & Server
            </h2>
          </div>

          <dl className="mt-2 divide-y divide-gray-100 dark:divide-gray-800">
            <StatRow label="Folder backup" value={backups.dir} mono />
            <StatRow label="Jumlah backup" value={`${backups.count} berkas`} />
            <StatRow label="Total backup" value={formatBytes(backups.totalBytes)} />
            <StatRow
              label="Backup terakhir"
              value={
                backups.latest
                  ? `${backups.latest.name} (${formatBytes(backups.latest.size)})`
                  : "Belum ada"
              }
              mono={Boolean(backups.latest)}
            />
            {backups.latest && (
              <StatRow
                label="Waktu backup"
                value={formatDate(backups.latest.modifiedAt)}
              />
            )}
          </dl>

          {disk ? (
            <div className="mt-4">
              <div className="flex items-center justify-between gap-2 text-xs text-gray-600 dark:text-gray-300">
                <span className="font-medium">Ruang disk server</span>
                <span>{formatBytes(disk.freeBytes)} tersedia</span>
              </div>
              <div className="mt-1.5 h-2 w-full overflow-hidden rounded-full bg-gray-100 dark:bg-gray-800">
                <div
                  className="h-full rounded-full bg-primary-600"
                  style={{ width: `${Math.min(diskUsedPercent, 100)}%` }}
                />
              </div>
              <p className="mt-1 text-[11px] text-gray-500 dark:text-gray-400">
                Terpakai {diskUsedPercent}% dari {formatBytes(disk.totalBytes)}.
              </p>
            </div>
          ) : (
            <p className="mt-3 text-[11px] text-gray-500 dark:text-gray-400">
              Informasi ruang disk tidak tersedia di platform ini.
            </p>
          )}
        </Card>
      </div>

      <Dialog
        open={showDeleteModal}
        onClose={() => setShowDeleteModal(false)}
        title="Hapus Gambar Yatim"
      >
        <div className="flex flex-col gap-4">
          <p className="text-sm text-gray-600 dark:text-gray-400">
            Hapus {orphanCount} gambar yang tidak tersematkan di ringkasan mana pun?
            Ruang sebesar {formatBytes(uploads.orphanBytes)} akan dibebaskan.
          </p>
          <p className="text-xs font-medium text-red-600 dark:text-red-400">
            Tindakan ini tidak bisa dibatalkan.
          </p>
          <div className="flex justify-end gap-2 pt-2">
            <Button
              variant="outline"
              onClick={() => setShowDeleteModal(false)}
              disabled={isPending}
            >
              Batal
            </Button>
            <Button variant="danger" onClick={handleDelete} disabled={isPending}>
              {isPending ? "Menghapus..." : "Hapus Gambar"}
            </Button>
          </div>
        </div>
      </Dialog>
    </>
  );
}
