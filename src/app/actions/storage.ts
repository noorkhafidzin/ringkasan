"use server";

import { revalidatePath } from "next/cache";
import { requireAuthForAction } from "@/lib/auth";
import { deleteOrphanUploads } from "@/lib/storage";

export async function deleteOrphanImages() {
  await requireAuthForAction();

  const result = await deleteOrphanUploads();
  revalidatePath("/storage");

  return result;
}
