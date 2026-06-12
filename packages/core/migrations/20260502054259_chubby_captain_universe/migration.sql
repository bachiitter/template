ALTER TABLE `user` ADD `name` text;--> statement-breakpoint
ALTER TABLE `user` ADD `image` text;--> statement-breakpoint
PRAGMA foreign_keys=OFF;--> statement-breakpoint
CREATE TABLE `__new_activity_logs` (
	`id` text(30) PRIMARY KEY,
	`workspace_id` text(30) NOT NULL,
	`user_id` text(30) NOT NULL,
	`action` text NOT NULL,
	`timestamp` integer DEFAULT 1777700579072 NOT NULL,
	`ip_address` text(45)
);
--> statement-breakpoint
INSERT INTO `__new_activity_logs`(`id`, `workspace_id`, `user_id`, `action`, `timestamp`, `ip_address`) SELECT `id`, `workspace_id`, `user_id`, `action`, `timestamp`, `ip_address` FROM `activity_logs`;--> statement-breakpoint
DROP TABLE `activity_logs`;--> statement-breakpoint
ALTER TABLE `__new_activity_logs` RENAME TO `activity_logs`;--> statement-breakpoint
PRAGMA foreign_keys=ON;--> statement-breakpoint
PRAGMA foreign_keys=OFF;--> statement-breakpoint
CREATE TABLE `__new_invitations` (
	`id` text(30) PRIMARY KEY,
	`workspace_id` text(30) NOT NULL,
	`email` text(255) NOT NULL,
	`role` text(50) NOT NULL,
	`invited_by` text(30) NOT NULL,
	`invited_at` integer DEFAULT 1777700579072 NOT NULL,
	`status` text(20) DEFAULT 'pending' NOT NULL
);
--> statement-breakpoint
INSERT INTO `__new_invitations`(`id`, `workspace_id`, `email`, `role`, `invited_by`, `invited_at`, `status`) SELECT `id`, `workspace_id`, `email`, `role`, `invited_by`, `invited_at`, `status` FROM `invitations`;--> statement-breakpoint
DROP TABLE `invitations`;--> statement-breakpoint
ALTER TABLE `__new_invitations` RENAME TO `invitations`;--> statement-breakpoint
PRAGMA foreign_keys=ON;--> statement-breakpoint
ALTER TABLE `workspace_member` DROP COLUMN `name`;--> statement-breakpoint
ALTER TABLE `workspace_member` DROP COLUMN `image`;