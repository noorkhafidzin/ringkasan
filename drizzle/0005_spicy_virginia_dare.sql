CREATE TABLE `exam_attempts` (
	`id` text PRIMARY KEY NOT NULL,
	`quiz_ids` text NOT NULL,
	`question_ids` text NOT NULL,
	`duration_minutes` integer NOT NULL,
	`answers` text NOT NULL,
	`score` integer DEFAULT 0 NOT NULL,
	`correct_count` integer DEFAULT 0 NOT NULL,
	`total_questions` integer NOT NULL,
	`started_at` integer NOT NULL,
	`completed_at` integer
);
--> statement-breakpoint
CREATE INDEX `exam_attempts_started_idx` ON `exam_attempts` (`started_at`);