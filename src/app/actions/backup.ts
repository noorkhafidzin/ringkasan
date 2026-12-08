"use server";

import { revalidatePath } from "next/cache";
import { requireAuthForAction } from "@/lib/auth";
import {
  createBackup,
  deleteBackup,
  restoreBackup,
  type BackupEntry,
  type RestoreResult,
} from "@/lib/backup";

type BackupActionResult =
  | { ok: true; entry: BackupEntry }
  | { ok: false; error: string };

type RestoreActionResult =
  | { ok: true; result: RestoreResult }
  | { ok: false; error: string };

type DeleteActionResult = { ok: true } | { ok: false; error: string };

function errorMessage(error: unknown, fallback: string): string {
  return error instanceof Error && error.message ? error.message : fallback;
}

export async function createBackupAction(): Promise<BackupActionResult> {
  await requireAuthForAction();

  try {
    const entry = await createBackup();
    revalidatePath("/storage");
    return { ok: true, entry };
  } catch (error) {
    console.error("Gagal membuat backup", error);
    return { ok: false, error: errorMessage(error, "Gagal membuat backup.") };
  }
}

export async function restoreBackupAction(name: string): Promise<RestoreActionResult> {
  await requireAuthForAction();

  if (typeof name !== "string" || name.length === 0 || name.length > 200) {
    return { ok: false, error: "Nama backup tidak valid." };
  }

  try {
    const result = await restoreBackup(name);
    revalidatePath("/", "layout");
    return { ok: true, result };
  } catch (error) {
    console.error("Gagal memulihkan backup", error);
    return { ok: false, error: errorMessage(error, "Gagal memulihkan backup.") };
  }
}

export async function deleteBackupAction(name: string): Promise<DeleteActionResult> {
  await requireAuthForAction();

  if (typeof name !== "string" || name.length === 0 || name.length > 200) {
    return { ok: false, error: "Nama backup tidak valid." };
  }

  try {
    await deleteBackup(name);
    revalidatePath("/storage");
    return { ok: true };
  } catch (error) {
    console.error("Gagal menghapus backup", error);
    return { ok: false, error: errorMessage(error, "Gagal menghapus backup.") };
  }
}
