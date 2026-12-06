import assert from "node:assert/strict";
import test from "node:test";
import {
  distributeExamCounts,
  selectExamQuestions,
  type ExamCandidate,
} from "../src/lib/exam.ts";

function seededRandom(seed: number) {
  let state = seed >>> 0;
  return () => {
    state = (state * 1664525 + 1013904223) >>> 0;
    return state / 0x100000000;
  };
}

function buildCandidates(counts: number[]): ExamCandidate[] {
  const candidates: ExamCandidate[] = [];
  counts.forEach((count, quizIndex) => {
    for (let i = 0; i < count; i++) {
      candidates.push({ id: `q${quizIndex}-${i}`, quizId: `quiz-${quizIndex}` });
    }
  });
  return candidates;
}

test("distributeExamCounts membagi rata saat jumlah soal habis dibagi", () => {
  assert.deepEqual(distributeExamCounts([10, 10, 10], 30, () => 0.5), [10, 10, 10]);
  assert.deepEqual(distributeExamCounts([20, 20], 30, () => 0.5), [15, 15]);
});

test("distributeExamCounts memberi sisa pembagian satu per satu", () => {
  assert.deepEqual(distributeExamCounts([20, 20, 20], 35, () => 0), [12, 12, 11]);
});

test("distributeExamCounts mengisi kekurangan dari latihan yang masih punya soal", () => {
  assert.deepEqual(distributeExamCounts([2, 100, 100], 30, () => 0), [2, 14, 14]);
  assert.deepEqual(distributeExamCounts([1, 100], 10, () => 0), [1, 9]);
});

test("distributeExamCounts menolak bila total soal tidak cukup", () => {
  assert.equal(distributeExamCounts([10, 10], 30), null);
  assert.equal(distributeExamCounts([], 30), null);
});

test("selectExamQuestions memilih tepat sejumlah soal yang diminta", () => {
  const result = selectExamQuestions(
    buildCandidates([10, 10, 100]),
    ["quiz-0", "quiz-1", "quiz-2"],
    30,
    seededRandom(42),
  );

  assert.equal(result.ok, true);
  if (!result.ok) return;

  assert.equal(result.questionIds.length, 30);
  assert.equal(new Set(result.questionIds).size, 30);
  assert.equal(
    Object.values(result.perQuiz).reduce((sum, count) => sum + count, 0),
    30,
  );
  assert.deepEqual(result.perQuiz, {
    "quiz-0": 10,
    "quiz-1": 10,
    "quiz-2": 10,
  });
});

test("selectExamQuestions hanya memakai latihan yang dipilih", () => {
  const result = selectExamQuestions(
    buildCandidates([10, 10, 10]),
    ["quiz-0", "quiz-2"],
    9,
    seededRandom(7),
  );

  assert.equal(result.ok, true);
  if (!result.ok) return;

  assert.equal(result.perQuiz["quiz-1"], undefined);
  for (const id of result.questionIds) {
    assert.match(id, /^q(0|2)-/);
  }
});

test("selectExamQuestions melaporkan jumlah soal tersedia saat kurang", () => {
  const result = selectExamQuestions(
    buildCandidates([5, 5]),
    ["quiz-0", "quiz-1"],
    30,
    seededRandom(1),
  );

  assert.equal(result.ok, false);
  if (result.ok) return;
  assert.equal(result.available, 10);
});
