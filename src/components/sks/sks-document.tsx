import { List } from "lucide-react";
import { QuestionList } from "@/components/print/question-list";
import type { SksQuiz } from "@/lib/sks";

interface SksDocumentProps {
  subjectName: string;
  quizzes: SksQuiz[];
}

export function SksDocument({ subjectName, quizzes }: SksDocumentProps) {
  const totalQuestions = quizzes.reduce(
    (sum, quiz) => sum + quiz.questions.length,
    0,
  );

  return (
    <article>
      <header className="mb-8 border-b border-gray-300 pb-4 dark:border-gray-700">
        <p className="text-xs font-semibold uppercase tracking-widest text-primary-600 dark:text-primary-400">
          Sistem Kebut Semalam
        </p>
        <h1 className="mt-1 text-2xl font-bold text-gray-900 dark:text-gray-100">
          {subjectName}
        </h1>
        <p className="mt-1 text-sm text-gray-600 dark:text-gray-400">
          {quizzes.length} set latihan · {totalQuestions} soal · lengkap dengan
          pembahasan
        </p>
      </header>

      <nav
        aria-label="Daftar latihan"
        className="print-avoid-break mb-8 rounded-xl border border-gray-200 bg-gray-50/70 p-4 print:border-gray-300 print:bg-white dark:border-gray-800 dark:bg-gray-900/60"
      >
        <p className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-gray-500 dark:text-gray-400">
          <List size={13} />
          Daftar Latihan
        </p>
        <ol className="mt-2 grid gap-0.5 sm:grid-cols-2 sm:gap-x-4">
          {quizzes.map((quiz, quizIndex) => (
            <li key={quiz.id} className="min-w-0">
              <a
                href={`#latihan-${quiz.id}`}
                className="flex min-h-[44px] items-center gap-2 rounded-lg px-2 text-sm text-gray-700 transition-colors hover:bg-white hover:text-primary-700 dark:text-gray-300 dark:hover:bg-gray-800 dark:hover:text-primary-300"
              >
                <span className="shrink-0 text-xs font-semibold tabular-nums text-gray-400 dark:text-gray-500">
                  {quizIndex + 1}.
                </span>
                <span className="min-w-0 flex-1 line-clamp-2 break-words">
                  {quiz.title}
                </span>
                <span className="shrink-0 text-[11px] text-gray-400 dark:text-gray-500">
                  {quiz.questions.length} soal
                </span>
              </a>
            </li>
          ))}
        </ol>
      </nav>

      <div className="flex flex-col gap-10">
        {quizzes.map((quiz, quizIndex) => (
          <section
            key={quiz.id}
            id={`latihan-${quiz.id}`}
            className="print-avoid-break scroll-mt-16"
          >
            <h2 className="text-lg font-bold text-gray-900 dark:text-gray-100">
              {quizIndex + 1}. {quiz.title}
            </h2>
            <p className="mt-0.5 text-xs text-gray-500 dark:text-gray-400">
              {quiz.questions.length} soal
            </p>
            <div className="mt-4">
              <QuestionList
                questions={quiz.questions}
                showAnswers
                showExplanations
              />
            </div>
          </section>
        ))}
      </div>
    </article>
  );
}
