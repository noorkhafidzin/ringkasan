import { MarkdownRenderer } from "@/components/markdown/renderer";
import { cn } from "@/lib/utils";
import type { Question } from "@/db/schema";

interface QuestionListProps {
  questions: Question[];
  /** Mark the correct option (used by the explanation view and SKS). */
  showAnswers: boolean;
  /** Render the explanation under each question. */
  showExplanations: boolean;
}

export function optionLetter(index: number) {
  return String.fromCharCode(65 + index);
}

export function QuestionList({
  questions,
  showAnswers,
  showExplanations,
}: QuestionListProps) {
  return (
    <ol className="flex flex-col gap-5">
      {questions.map((question, index) => (
        <li key={question.id} className="print-avoid-break">
          <div className="flex gap-2">
            <span className="shrink-0 font-semibold tabular-nums text-gray-900 dark:text-gray-100">
              {index + 1}.
            </span>
            <div className="min-w-0 flex-1">
              <MarkdownRenderer content={question.body} />
            </div>
          </div>

          <ul className="mt-2 flex flex-col gap-1 pl-7">
            {question.options.map((option, optionIndex) => {
              const correct = showAnswers && optionIndex === question.answerIndex;
              return (
                <li
                  key={optionIndex}
                  className={cn(
                    "flex items-start gap-2 rounded-md px-2 py-1 text-sm text-gray-800 dark:text-gray-200",
                    correct &&
                      "bg-emerald-50 font-semibold text-emerald-900 dark:bg-emerald-950/30 dark:text-emerald-100",
                  )}
                >
                  <span className="shrink-0 font-semibold">
                    {optionLetter(optionIndex)}.
                  </span>
                  <div className="min-w-0 flex-1">
                    <MarkdownRenderer content={option} inline />
                  </div>
                  {correct && (
                    <span className="shrink-0 text-[10px] font-bold uppercase tracking-wide text-emerald-700 dark:text-emerald-300">
                      Kunci
                    </span>
                  )}
                </li>
              );
            })}
          </ul>

          {showExplanations && question.explanation.trim() && (
            <div className="ml-7 mt-2 rounded-lg border-l-2 border-emerald-500 bg-emerald-50/70 px-3 py-2 dark:bg-emerald-950/20">
              <p className="text-[11px] font-semibold uppercase tracking-wide text-emerald-700 dark:text-emerald-300">
                Pembahasan
              </p>
              <MarkdownRenderer content={question.explanation} />
            </div>
          )}
        </li>
      ))}
    </ol>
  );
}

export function AnswerKey({ questions }: { questions: Question[] }) {
  return (
    <ol className="mt-4 flex flex-col gap-1.5 sm:grid sm:grid-cols-2 sm:gap-x-8">
      {questions.map((question, index) => (
        <li key={question.id} className="flex items-start gap-2 text-sm">
          <span className="shrink-0 font-semibold tabular-nums">{index + 1}.</span>
          <span className="shrink-0 font-bold text-emerald-700 dark:text-emerald-300">
            {optionLetter(question.answerIndex)}
          </span>
          <div className="min-w-0 flex-1 text-gray-700 dark:text-gray-300">
            <MarkdownRenderer
              content={question.options[question.answerIndex] ?? ""}
              inline
            />
          </div>
        </li>
      ))}
    </ol>
  );
}
