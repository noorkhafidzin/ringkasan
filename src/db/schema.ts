import { randomUUID } from "node:crypto";
import { relations } from "drizzle-orm";
import {
  index,
  integer,
  sqliteTable,
  text,
} from "drizzle-orm/sqlite-core";

const id = () =>
  text("id")
    .primaryKey()
    .$defaultFn(() => randomUUID());

const createdAt = () =>
  integer("created_at", { mode: "timestamp_ms" })
    .notNull()
    .$defaultFn(() => new Date());

export const subjects = sqliteTable("subjects", {
  id: id(),
  name: text("name").notNull(),
  createdAt: createdAt(),
});

export const summaries = sqliteTable(
  "summaries",
  {
    id: id(),
    subjectId: text("subject_id")
      .notNull()
      .references(() => subjects.id, { onDelete: "cascade" }),
    title: text("title").notNull(),
    content: text("content").notNull().default(""),
    position: integer("position").notNull().default(0),
    createdAt: createdAt(),
  },
  (table) => [
    index("summaries_subject_idx").on(table.subjectId),
    index("summaries_subject_position_idx").on(table.subjectId, table.position),
  ],
);

export const quizzes = sqliteTable(
  "quizzes",
  {
    id: id(),
    subjectId: text("subject_id")
      .notNull()
      .references(() => subjects.id, { onDelete: "cascade" }),
    title: text("title").notNull(),
    position: integer("position").notNull().default(0),
    createdAt: createdAt(),
  },
  (table) => [
    index("quizzes_subject_idx").on(table.subjectId),
    index("quizzes_subject_position_idx").on(table.subjectId, table.position),
  ],
);

export const questions = sqliteTable(
  "questions",
  {
    id: id(),
    quizId: text("quiz_id")
      .notNull()
      .references(() => quizzes.id, { onDelete: "cascade" }),
    position: integer("position").notNull().default(0),
    body: text("body").notNull(),
    options: text("options", { mode: "json" })
      .$type<string[]>()
      .notNull()
      .default([]),
    answerIndex: integer("answer_index").notNull(),
    explanation: text("explanation").notNull().default(""),
  },
  (table) => [index("questions_quiz_idx").on(table.quizId, table.position)],
);

export const attempts = sqliteTable(
  "attempts",
  {
    id: id(),
    quizId: text("quiz_id")
      .notNull()
      .references(() => quizzes.id, { onDelete: "cascade" }),
    answers: text("answers", { mode: "json" })
      .$type<Record<string, number | null>>()
      .notNull(),
    score: integer("score").notNull(),
    questionOrder: text("question_order", { mode: "json" })
      .$type<string[]>(),
    createdAt: createdAt(),
  },
  (table) => [index("attempts_quiz_idx").on(table.quizId, table.createdAt)],
);

export const examAttempts = sqliteTable(
  "exam_attempts",
  {
    id: id(),
    quizIds: text("quiz_ids", { mode: "json" })
      .$type<string[]>()
      .notNull(),
    questionIds: text("question_ids", { mode: "json" })
      .$type<string[]>()
      .notNull(),
    durationMinutes: integer("duration_minutes").notNull(),
    answers: text("answers", { mode: "json" })
      .$type<Record<string, number | null>>()
      .notNull(),
    score: integer("score").notNull().default(0),
    correctCount: integer("correct_count").notNull().default(0),
    totalQuestions: integer("total_questions").notNull(),
    startedAt: integer("started_at", { mode: "timestamp_ms" })
      .notNull()
      .$defaultFn(() => new Date()),
    completedAt: integer("completed_at", { mode: "timestamp_ms" }),
  },
  (table) => [index("exam_attempts_started_idx").on(table.startedAt)],
);

export const userSettings = sqliteTable("user_settings", {
  id: text("id").primaryKey().$defaultFn(() => "default"),
  displayName: text("display_name").notNull().default("Pembelajar"),
  bio: text("bio").notNull().default("Fokus menguasai materi dan menyelesaikan target latihan."),
  studyTarget: text("study_target").notNull().default("Target 80% passing grade pada setiap set latihan"),
  passwordHash: text("password_hash"),
  updatedAt: integer("updated_at", { mode: "timestamp_ms" })
    .notNull()
    .$defaultFn(() => new Date()),
});

export const subjectsRelations = relations(subjects, ({ many }) => ({
  summaries: many(summaries),
  quizzes: many(quizzes),
}));

export const summariesRelations = relations(summaries, ({ one }) => ({
  subject: one(subjects, {
    fields: [summaries.subjectId],
    references: [subjects.id],
  }),
}));

export const quizzesRelations = relations(quizzes, ({ one, many }) => ({
  subject: one(subjects, {
    fields: [quizzes.subjectId],
    references: [subjects.id],
  }),
  questions: many(questions),
  attempts: many(attempts),
}));

export const questionsRelations = relations(questions, ({ one }) => ({
  quiz: one(quizzes, {
    fields: [questions.quizId],
    references: [quizzes.id],
  }),
}));

export const attemptsRelations = relations(attempts, ({ one }) => ({
  quiz: one(quizzes, {
    fields: [attempts.quizId],
    references: [quizzes.id],
  }),
}));

export type Subject = typeof subjects.$inferSelect;
export type Summary = typeof summaries.$inferSelect;
export type Quiz = typeof quizzes.$inferSelect;
export type Question = typeof questions.$inferSelect;
export type Attempt = typeof attempts.$inferSelect;
export type ExamAttempt = typeof examAttempts.$inferSelect;
