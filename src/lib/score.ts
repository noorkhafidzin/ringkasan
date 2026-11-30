import type { Question } from "@/db/schema";

export function calculateScore(
  questions: Question[],
  answers: Record<string, number | null>,
): number {
  if (questions.length === 0) return 0;
  const correct = questions.filter(
    (q) => answers[q.id] != null && answers[q.id] === q.answerIndex,
  ).length;
  return Math.round((correct / questions.length) * 100);
}
