CREATE TABLE `activity_logs` (
	`id` text(30) PRIMARY KEY,
	`workspace_id` text(30) NOT NULL,
	`user_id` text(30) NOT NULL,
	`action` text NOT NULL,
	`timestamp` integer DEFAULT 1777270800870 NOT NULL,
	`ip_address` text(45)
);
--> statement-breakpoint
CREATE TABLE `invitations` (
	`id` text(30) PRIMARY KEY,
	`workspace_id` text(30) NOT NULL,
	`email` text(255) NOT NULL,
	`role` text(50) NOT NULL,
	`invited_by` text(30) NOT NULL,
	`invited_at` integer DEFAULT 1777270800870 NOT NULL,
	`status` text(20) DEFAULT 'pending' NOT NULL
);
--> statement-breakpoint
ALTER TABLE `workspace` ADD `stripe_customer_id` text;--> statement-breakpoint
ALTER TABLE `workspace` ADD `stripe_subscription_id` text;--> statement-breakpoint
ALTER TABLE `workspace` ADD `stripe_product_id` text;--> statement-breakpoint
ALTER TABLE `workspace` ADD `plan_name` text(50);--> statement-breakpoint
ALTER TABLE `workspace` ADD `subscription_status` text(20);--> statement-breakpoint
PRAGMA foreign_keys=OFF;--> statement-breakpoint
CREATE TABLE `__new_workspace` (
	`id` text(30) PRIMARY KEY,
	`created_at` integer DEFAULT (strftime('%s','now') * 1000 + strftime('%f','now') % 1000) NOT NULL,
	`updated_at` integer DEFAULT (strftime('%s','now') * 1000 + strftime('%f','now') % 1000) NOT NULL,
	`deleted_at` integer,
	`name` text NOT NULL,
	`slug` text NOT NULL,
	`stripe_customer_id` text UNIQUE,
	`stripe_subscription_id` text UNIQUE,
	`stripe_product_id` text,
	`plan_name` text(50),
	`subscription_status` text(20)
);
--> statement-breakpoint
INSERT INTO `__new_workspace`(`id`, `created_at`, `updated_at`, `deleted_at`, `name`, `slug`) SELECT `id`, `created_at`, `updated_at`, `deleted_at`, `name`, `slug` FROM `workspace`;--> statement-breakpoint
DROP TABLE `workspace`;--> statement-breakpoint
ALTER TABLE `__new_workspace` RENAME TO `workspace`;--> statement-breakpoint
PRAGMA foreign_keys=ON;--> statement-breakpoint
DROP INDEX IF EXISTS `project_unique`;--> statement-breakpoint
CREATE UNIQUE INDEX `slug` ON `workspace` (`slug`);--> statement-breakpoint
DROP TABLE `project`;