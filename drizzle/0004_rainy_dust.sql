ALTER TABLE `quizzes` ADD `position` integer DEFAULT 0 NOT NULL;--> statement-breakpoint
UPDATE `quizzes` AS `q`
SET `position` = (
  SELECT COUNT(*) FROM `quizzes` AS `q2`
  WHERE `q2`.`subject_id` = `q`.`subject_id`
    AND (
      `q2`.`created_at` < `q`.`created_at`
      OR (`q2`.`created_at` = `q`.`created_at` AND `q2`.`id` < `q`.`id`)
    )
);--> statement-breakpoint
CREATE INDEX `quizzes_subject_position_idx` ON `quizzes` (`subject_id`,`position`);