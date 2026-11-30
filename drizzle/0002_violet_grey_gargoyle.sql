CREATE TABLE `user_settings` (
	`id` text PRIMARY KEY NOT NULL,
	`display_name` text DEFAULT 'Pembelajar' NOT NULL,
	`bio` text DEFAULT 'Fokus menguasai materi dan menyelesaikan target latihan.' NOT NULL,
	`study_target` text DEFAULT 'Target 80% passing grade pada setiap set latihan' NOT NULL,
	`password_hash` text,
	`updated_at` integer NOT NULL
);
