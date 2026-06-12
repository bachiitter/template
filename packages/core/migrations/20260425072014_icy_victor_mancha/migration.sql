CREATE TABLE `workspace_member` (
	`workspace_id` text(30) NOT NULL,
	`user_id` text(30) NOT NULL,
	`created_at` integer DEFAULT (strftime('%s','now') * 1000 + strftime('%f','now') % 1000) NOT NULL,
	`updated_at` integer DEFAULT (strftime('%s','now') * 1000 + strftime('%f','now') % 1000) NOT NULL,
	`role` text(32) DEFAULT 'member' NOT NULL,
	CONSTRAINT `workspace_member_pk` PRIMARY KEY(`workspace_id`, `user_id`)
);
--> statement-breakpoint
PRAGMA foreign_keys=OFF;--> statement-breakpoint
CREATE TABLE `__new_user` (
	`id` text(30) PRIMARY KEY,
	`created_at` integer DEFAULT (strftime('%s','now') * 1000 + strftime('%f','now') % 1000) NOT NULL,
	`updated_at` integer DEFAULT (strftime('%s','now') * 1000 + strftime('%f','now') % 1000) NOT NULL,
	`name` text(255) NOT NULL,
	`email` text(255) NOT NULL,
	`email_verified_at` integer,
	`image` text,
	`last_login_at` integer,
	`disabled_at` integer,
	`disabled_reason` text
);
--> statement-breakpoint
INSERT INTO `__new_user`(`id`, `created_at`, `updated_at`, `name`, `email`, `email_verified_at`, `image`, `last_login_at`, `disabled_at`, `disabled_reason`) SELECT `id`, `created_at`, `updated_at`, `name`, `email`, `email_verified_at`, `image`, `last_login_at`, `disabled_at`, `disabled_reason` FROM `user`;--> statement-breakpoint
DROP TABLE `user`;--> statement-breakpoint
ALTER TABLE `__new_user` RENAME TO `user`;--> statement-breakpoint
PRAGMA foreign_keys=ON;--> statement-breakpoint
DROP INDEX IF EXISTS `users_role`;--> statement-breakpoint
DROP INDEX IF EXISTS `user_email`;--> statement-breakpoint
DROP INDEX IF EXISTS `workspace_email_unique`;--> statement-breakpoint
CREATE INDEX `users_disabled_at` ON `user` (`disabled_at`);--> statement-breakpoint
CREATE UNIQUE INDEX `user_email_unique` ON `user` (`email`);--> statement-breakpoint
CREATE INDEX `workspace_member_user` ON `workspace_member` (`user_id`);--> statement-breakpoint
CREATE INDEX `workspace_member_role` ON `workspace_member` (`workspace_id`,`role`);