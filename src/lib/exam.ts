export interface ExamCandidate {
  id: string;
  quizId: string;
}

export interface ExamSelection {
  ok: true;
  questionIds: string[];
  perQuiz: Record<string, number>;
}

export interface ExamSelectionFailure {
  ok: false;
  available: number;
}

export type ExamSelectionResult = ExamSelection | ExamSelectionFailure;

export function shuffle<T>(input: readonly T[], random: () => number = Math.random): T[] {
  const array = [...input];
  for (let i = array.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [array[i], array[j]] = [array[j]!, array[i]!];
  }
  return array;
}

/**
 * Bagi jumlah soal ujian ke setiap latihan terpilih sedekat mungkin dengan rata.
 * Latihan yang soalnya lebih sedikit tetap menyumbang seluruh soalnya, lalu
 * kekurangannya diisi dari latihan lain yang masih punya sisa soal.
 *
 * Mengembalikan `null` bila total soal yang tersedia tidak cukup.
 */
export function distributeExamCounts(
  availableCounts: readonly number[],
  targetCount: number,
  random: () => number = Math.random,
): number[] | null {
  const quizCount = availableCounts.length;
  if (quizCount === 0 || targetCount <= 0) return null;

  const totalAvailable = availableCounts.reduce((sum, count) => sum + count, 0);
  if (totalAvailable < targetCount) return null;

  const quotas = availableCounts.map(() => 0);
  const base = Math.floor(targetCount / quizCount);
  let assigned = 0;

  for (let i = 0; i < quizCount; i++) {
    quotas[i] = Math.min(base, availableCounts[i]!);
    assigned += quotas[i]!;
  }

  // Sisa pembagian rata diberikan satu per satu mulai dari latihan acak, lalu
  // kekurangan (karena ada latihan yang kehabisan soal) diisi dengan pola yang
  // sama sampai jumlah soal ujian terpenuhi.
  let cursor = Math.floor(random() * quizCount) % quizCount;

  while (assigned < targetCount) {
    let progressed = false;
    for (let step = 0; step < quizCount && assigned < targetCount; step++) {
      const index = (cursor + step) % quizCount;
      if (quotas[index]! < availableCounts[index]!) {
        quotas[index]!++;
        assigned++;
        progressed = true;
      }
    }
    if (!progressed) break;
  }

  return assigned === targetCount ? quotas : null;
}

/**
 * Pilih soal ujian secara acak dari latihan yang dipilih, dengan pembagian yang
 * sedapat mungkin merata antar latihan.
 */
export function selectExamQuestions(
  candidates: readonly ExamCandidate[],
  quizIds: readonly string[],
  targetCount: number,
  random: () => number = Math.random,
): ExamSelectionResult {
  const uniqueQuizIds = Array.from(new Set(quizIds));
  const pools = uniqueQuizIds.map(() => [] as ExamCandidate[]);
  const poolIndex = new Map(uniqueQuizIds.map((id, index) => [id, index]));

  for (const candidate of candidates) {
    const index = poolIndex.get(candidate.quizId);
    if (index !== undefined) pools[index]!.push(candidate);
  }

  const shuffledPools = pools.map((pool) => shuffle(pool, random));
  const available = shuffledPools.reduce((sum, pool) => sum + pool.length, 0);
  const quotas = distributeExamCounts(
    shuffledPools.map((pool) => pool.length),
    targetCount,
    random,
  );

  if (!quotas) return { ok: false, available };

  const selected: string[] = [];
  const perQuiz: Record<string, number> = {};

  shuffledPools.forEach((pool, index) => {
    const quizId = uniqueQuizIds[index]!;
    const take = pool.slice(0, quotas[index]!);
    perQuiz[quizId] = take.length;
    for (const question of take) selected.push(question.id);
  });

  return {
    ok: true,
    questionIds: shuffle(selected, random),
    perQuiz,
  };
}
