ALTER TABLE `workspace` ADD `slug` text;--> statement-breakpoint
CREATE UNIQUE INDEX `slug` ON `workspace` (`slug`);