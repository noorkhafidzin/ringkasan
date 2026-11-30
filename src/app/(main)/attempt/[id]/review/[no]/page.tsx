import { redirect } from "next/navigation";

interface Props {
  params: Promise<{ id: string; no: string }>;
}

export default async function LegacyReviewPage({ params }: Props) {
  const { id, no } = await params;
  redirect(`/attempt/${id}/review#soal-${no}`);
}
