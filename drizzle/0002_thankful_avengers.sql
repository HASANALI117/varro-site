CREATE INDEX `pin_code_idx` ON `pin` (`code`);--> statement-breakpoint
CREATE UNIQUE INDEX `subscription_one_active_per_user` ON `subscription` (`user_id`) WHERE status = 'active';