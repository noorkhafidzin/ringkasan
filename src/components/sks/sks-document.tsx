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

      <div className="flex flex-col gap-10">
        {quizzes.map((quiz, quizIndex) => (
          <section key={quiz.id} className="print-avoid-break">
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
