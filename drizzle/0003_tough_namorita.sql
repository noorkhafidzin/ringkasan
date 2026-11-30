ALTER TABLE `summaries` ADD `position` integer DEFAULT 0 NOT NULL;--> statement-breakpoint
CREATE INDEX `summaries_subject_position_idx` ON `summaries` (`subject_id`,`position`);