PRAGMA foreign_keys=OFF;--> statement-breakpoint
CREATE TABLE `__new_workspace` (
	`id` text(30) PRIMARY KEY,
	`created_at` integer DEFAULT (strftime('%s','now') * 1000 + strftime('%f','now') % 1000) NOT NULL,
	`updated_at` integer DEFAULT (strftime('%s','now') * 1000 + strftime('%f','now') % 1000) NOT NULL,
	`deleted_at` integer,
	`name` text NOT NULL,
	`slug` text NOT NULL
);
--> statement-breakpoint
INSERT INTO `__new_workspace`(`id`, `created_at`, `updated_at`, `deleted_at`, `name`, `slug`) SELECT `id`, `created_at`, `updated_at`, `deleted_at`, `name`, `slug` FROM `workspace`;--> statement-breakpoint
DROP TABLE `workspace`;--> statement-breakpoint
ALTER TABLE `__new_workspace` RENAME TO `workspace`;--> statement-breakpoint
PRAGMA foreign_keys=ON;--> statement-breakpoint
CREATE UNIQUE INDEX `slug` ON `workspace` (`slug`);