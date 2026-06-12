CREATE TABLE `key` (
	`id` text(30) NOT NULL,
	`workspace_id` text(30) NOT NULL,
	`created_at` integer DEFAULT (strftime('%s','now') * 1000 + strftime('%f','now') % 1000) NOT NULL,
	`updated_at` integer DEFAULT (strftime('%s','now') * 1000 + strftime('%f','now') % 1000) NOT NULL,
	`revoked_at` integer,
	`time_used` integer,
	`name` text(255) NOT NULL,
	`key` text(255) NOT NULL,
	`user_id` text(30) NOT NULL,
	CONSTRAINT `key_pk` PRIMARY KEY(`workspace_id`, `id`)
);
--> statement-breakpoint
CREATE TABLE `project` (
	`id` text(30) NOT NULL,
	`workspace_id` text(30) NOT NULL,
	`created_at` integer DEFAULT (strftime('%s','now') * 1000 + strftime('%f','now') % 1000) NOT NULL,
	`updated_at` integer DEFAULT (strftime('%s','now') * 1000 + strftime('%f','now') % 1000) NOT NULL,
	`name` text NOT NULL,
	CONSTRAINT `project_pk` PRIMARY KEY(`workspace_id`, `id`)
);
--> statement-breakpoint
CREATE UNIQUE INDEX `key_unique` ON `key` (`key`);--> statement-breakpoint
CREATE UNIQUE INDEX `project_unique` ON `project` (`id`);