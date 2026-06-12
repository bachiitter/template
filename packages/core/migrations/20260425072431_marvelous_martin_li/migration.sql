ALTER TABLE `user` RENAME COLUMN `disabled_at` TO `deleted_at`;--> statement-breakpoint
ALTER TABLE `workspace_member` ADD `deleted_at` integer;--> statement-breakpoint
DROP INDEX IF EXISTS `users_disabled_at`;--> statement-breakpoint
ALTER TABLE `user` DROP COLUMN `disabled_reason`;