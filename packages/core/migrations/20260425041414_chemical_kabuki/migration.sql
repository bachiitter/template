CREATE TABLE `account` (
	`user_id` text NOT NULL,
	`provider` text NOT NULL,
	`provider_account_id` text NOT NULL,
	`created_at` integer DEFAULT (strftime('%s','now') * 1000 + strftime('%f','now') % 1000) NOT NULL,
	`updated_at` integer DEFAULT (strftime('%s','now') * 1000 + strftime('%f','now') % 1000) NOT NULL,
	CONSTRAINT `account_pk` PRIMARY KEY(`provider`, `provider_account_id`)
);
--> statement-breakpoint
CREATE TABLE `user` (
	`id` text(30) NOT NULL,
	`workspace_id` text(30) NOT NULL,
	`created_at` integer DEFAULT (strftime('%s','now') * 1000 + strftime('%f','now') % 1000) NOT NULL,
	`updated_at` integer DEFAULT (strftime('%s','now') * 1000 + strftime('%f','now') % 1000) NOT NULL,
	`name` text(255) NOT NULL,
	`email` text(255) NOT NULL,
	`email_verified_at` integer,
	`role` text(32) DEFAULT 'member' NOT NULL,
	`image` text,
	`last_login_at` integer,
	`disabled_at` integer,
	`disabled_reason` text,
	CONSTRAINT `user_pk` PRIMARY KEY(`workspace_id`, `id`)
);
--> statement-breakpoint
CREATE TABLE `workspace` (
	`created_at` integer DEFAULT (strftime('%s','now') * 1000 + strftime('%f','now') % 1000) NOT NULL,
	`updated_at` integer DEFAULT (strftime('%s','now') * 1000 + strftime('%f','now') % 1000) NOT NULL,
	`slug` text,
	`name` text NOT NULL
);
--> statement-breakpoint
CREATE INDEX `account_user` ON `account` (`user_id`);--> statement-breakpoint
CREATE INDEX `users_disabled_at` ON `user` (`disabled_at`);--> statement-breakpoint
CREATE INDEX `users_role` ON `user` (`role`);--> statement-breakpoint
CREATE INDEX `user_email` ON `user` (`email`);--> statement-breakpoint
CREATE UNIQUE INDEX `workspace_email_unique` ON `user` (`workspace_id`,`email`);--> statement-breakpoint
CREATE UNIQUE INDEX `slug_unique` ON `workspace` (`slug`);