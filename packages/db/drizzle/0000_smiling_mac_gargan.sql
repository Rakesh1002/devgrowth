CREATE TABLE `achievements` (
	`id` text PRIMARY KEY NOT NULL,
	`user_id` text NOT NULL,
	`achievement_type` text NOT NULL,
	`unlocked_at` integer DEFAULT (unixepoch()),
	FOREIGN KEY (`user_id`) REFERENCES `users`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE INDEX `achievements_user_id_idx` ON `achievements` (`user_id`);--> statement-breakpoint
CREATE INDEX `achievements_type_idx` ON `achievements` (`achievement_type`);--> statement-breakpoint
CREATE TABLE `analytics_events` (
	`id` text PRIMARY KEY NOT NULL,
	`project_id` text NOT NULL,
	`event_name` text NOT NULL,
	`visitor_id` text NOT NULL,
	`path` text,
	`referrer` text,
	`user_agent` text,
	`country` text,
	`created_at` integer DEFAULT (unixepoch()) NOT NULL,
	FOREIGN KEY (`project_id`) REFERENCES `projects`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE INDEX `analytics_events_project_id_idx` ON `analytics_events` (`project_id`);--> statement-breakpoint
CREATE INDEX `analytics_events_created_at_idx` ON `analytics_events` (`created_at`);--> statement-breakpoint
CREATE INDEX `analytics_events_project_created_idx` ON `analytics_events` (`project_id`,`created_at`);--> statement-breakpoint
CREATE TABLE `auth_account` (
	`id` text PRIMARY KEY NOT NULL,
	`user_id` text NOT NULL,
	`account_id` text NOT NULL,
	`provider_id` text NOT NULL,
	`access_token` text,
	`refresh_token` text,
	`access_token_expires_at` integer,
	`refresh_token_expires_at` integer,
	`scope` text,
	`id_token` text,
	`password` text,
	`created_at` integer DEFAULT (unixepoch()),
	`updated_at` integer DEFAULT (unixepoch()),
	FOREIGN KEY (`user_id`) REFERENCES `auth_user`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE INDEX `auth_account_user_id_idx` ON `auth_account` (`user_id`);--> statement-breakpoint
CREATE INDEX `auth_account_provider_idx` ON `auth_account` (`provider_id`,`account_id`);--> statement-breakpoint
CREATE TABLE `auth_session` (
	`id` text PRIMARY KEY NOT NULL,
	`user_id` text NOT NULL,
	`token` text NOT NULL,
	`expires_at` integer NOT NULL,
	`ip_address` text,
	`user_agent` text,
	`created_at` integer DEFAULT (unixepoch()),
	`updated_at` integer DEFAULT (unixepoch()),
	FOREIGN KEY (`user_id`) REFERENCES `auth_user`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE UNIQUE INDEX `auth_session_token_unique` ON `auth_session` (`token`);--> statement-breakpoint
CREATE INDEX `auth_session_user_id_idx` ON `auth_session` (`user_id`);--> statement-breakpoint
CREATE INDEX `auth_session_token_idx` ON `auth_session` (`token`);--> statement-breakpoint
CREATE TABLE `auth_user` (
	`id` text PRIMARY KEY NOT NULL,
	`name` text,
	`email` text NOT NULL,
	`email_verified` integer DEFAULT false NOT NULL,
	`image` text,
	`created_at` integer DEFAULT (unixepoch()),
	`updated_at` integer DEFAULT (unixepoch())
);
--> statement-breakpoint
CREATE UNIQUE INDEX `auth_user_email_unique` ON `auth_user` (`email`);--> statement-breakpoint
CREATE TABLE `auth_verification` (
	`id` text PRIMARY KEY NOT NULL,
	`identifier` text NOT NULL,
	`value` text NOT NULL,
	`expires_at` integer NOT NULL,
	`created_at` integer DEFAULT (unixepoch()),
	`updated_at` integer DEFAULT (unixepoch())
);
--> statement-breakpoint
CREATE INDEX `auth_verification_identifier_idx` ON `auth_verification` (`identifier`);--> statement-breakpoint
CREATE TABLE `customer_profiles` (
	`id` text PRIMARY KEY NOT NULL,
	`project_id` text NOT NULL,
	`email` text NOT NULL,
	`name` text,
	`external_ids` text NOT NULL,
	`status` text DEFAULT 'lead' NOT NULL,
	`first_seen_at` integer,
	`converted_at` integer,
	`churned_at` integer,
	`lifetime_value` integer DEFAULT 0 NOT NULL,
	`current_mrr` integer DEFAULT 0 NOT NULL,
	`currency` text DEFAULT 'usd',
	`total_payments` integer DEFAULT 0 NOT NULL,
	`total_sessions` integer DEFAULT 0 NOT NULL,
	`last_active_at` integer,
	`acquisition_source` text,
	`acquisition_medium` text,
	`acquisition_campaign` text,
	`segments` text,
	`tags` text,
	`metadata` text,
	`created_at` integer DEFAULT (unixepoch()),
	`updated_at` integer DEFAULT (unixepoch()),
	FOREIGN KEY (`project_id`) REFERENCES `projects`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE INDEX `customer_profiles_project_id_idx` ON `customer_profiles` (`project_id`);--> statement-breakpoint
CREATE INDEX `customer_profiles_email_idx` ON `customer_profiles` (`email`);--> statement-breakpoint
CREATE INDEX `customer_profiles_status_idx` ON `customer_profiles` (`status`);--> statement-breakpoint
CREATE TABLE `generations` (
	`id` text PRIMARY KEY NOT NULL,
	`project_id` text NOT NULL,
	`type` text NOT NULL,
	`status` text DEFAULT 'pending' NOT NULL,
	`prompt` text NOT NULL,
	`content` text,
	`model_used` text,
	`created_at` integer DEFAULT (unixepoch()),
	`completed_at` integer,
	FOREIGN KEY (`project_id`) REFERENCES `projects`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE INDEX `generations_project_id_idx` ON `generations` (`project_id`);--> statement-breakpoint
CREATE INDEX `generations_status_idx` ON `generations` (`status`);--> statement-breakpoint
CREATE TABLE `gtm_canvas` (
	`id` text PRIMARY KEY NOT NULL,
	`project_id` text NOT NULL,
	`target_beachhead` text,
	`icp_summary` text,
	`value_proposition` text,
	`one_offering` text,
	`one_traffic_source` text,
	`one_conversion_strategy` text,
	`key_metrics` text,
	`competitive_advantage` text,
	`pricing_strategy` text,
	`launch_timeline` text,
	`status` text DEFAULT 'draft' NOT NULL,
	`created_at` integer DEFAULT (unixepoch()),
	`updated_at` integer DEFAULT (unixepoch()),
	FOREIGN KEY (`project_id`) REFERENCES `projects`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE INDEX `gtm_canvas_project_id_idx` ON `gtm_canvas` (`project_id`);--> statement-breakpoint
CREATE TABLE `gtm_resources` (
	`id` text PRIMARY KEY NOT NULL,
	`title` text NOT NULL,
	`url` text NOT NULL,
	`description` text,
	`category` text NOT NULL,
	`funnel_stage` text,
	`product_types` text,
	`tags` text,
	`source` text NOT NULL,
	`sort_order` integer DEFAULT 0 NOT NULL,
	`created_at` integer DEFAULT (unixepoch())
);
--> statement-breakpoint
CREATE INDEX `gtm_resources_category_idx` ON `gtm_resources` (`category`);--> statement-breakpoint
CREATE INDEX `gtm_resources_funnel_stage_idx` ON `gtm_resources` (`funnel_stage`);--> statement-breakpoint
CREATE TABLE `icp_profiles` (
	`id` text PRIMARY KEY NOT NULL,
	`project_id` text NOT NULL,
	`name` text NOT NULL,
	`role` text,
	`company_size` text,
	`pain_points` text,
	`goals` text,
	`channels` text,
	`objections` text,
	`demographics` text,
	`psychographics` text,
	`is_primary` integer DEFAULT false NOT NULL,
	`created_at` integer DEFAULT (unixepoch()),
	`updated_at` integer DEFAULT (unixepoch()),
	FOREIGN KEY (`project_id`) REFERENCES `projects`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE INDEX `icp_profiles_project_id_idx` ON `icp_profiles` (`project_id`);--> statement-breakpoint
CREATE TABLE `integration_webhooks` (
	`id` text PRIMARY KEY NOT NULL,
	`integration_id` text NOT NULL,
	`event_type` text NOT NULL,
	`payload` text NOT NULL,
	`processed` integer DEFAULT false NOT NULL,
	`processed_at` integer,
	`error_message` text,
	`created_at` integer DEFAULT (unixepoch()),
	FOREIGN KEY (`integration_id`) REFERENCES `integrations`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE INDEX `integration_webhooks_integration_id_idx` ON `integration_webhooks` (`integration_id`);--> statement-breakpoint
CREATE INDEX `integration_webhooks_processed_idx` ON `integration_webhooks` (`processed`);--> statement-breakpoint
CREATE TABLE `integrations` (
	`id` text PRIMARY KEY NOT NULL,
	`user_id` text NOT NULL,
	`project_id` text,
	`provider` text NOT NULL,
	`status` text DEFAULT 'pending' NOT NULL,
	`access_token` text,
	`refresh_token` text,
	`token_expires_at` integer,
	`external_account_id` text,
	`external_project_id` text,
	`sync_enabled` integer DEFAULT true NOT NULL,
	`last_sync_at` integer,
	`sync_frequency` text DEFAULT 'hourly',
	`metadata` text,
	`error_message` text,
	`created_at` integer DEFAULT (unixepoch()),
	`updated_at` integer DEFAULT (unixepoch()),
	FOREIGN KEY (`user_id`) REFERENCES `users`(`id`) ON UPDATE no action ON DELETE cascade,
	FOREIGN KEY (`project_id`) REFERENCES `projects`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE INDEX `integrations_user_id_idx` ON `integrations` (`user_id`);--> statement-breakpoint
CREATE INDEX `integrations_project_id_idx` ON `integrations` (`project_id`);--> statement-breakpoint
CREATE INDEX `integrations_provider_idx` ON `integrations` (`provider`);--> statement-breakpoint
CREATE TABLE `launch_roadmaps` (
	`id` text PRIMARY KEY NOT NULL,
	`project_id` text NOT NULL,
	`status` text DEFAULT 'generating' NOT NULL,
	`total_tasks` integer DEFAULT 0 NOT NULL,
	`completed_tasks` integer DEFAULT 0 NOT NULL,
	`generated_at` integer DEFAULT (unixepoch()),
	`last_activity_at` integer,
	FOREIGN KEY (`project_id`) REFERENCES `projects`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE INDEX `launch_roadmaps_project_id_idx` ON `launch_roadmaps` (`project_id`);--> statement-breakpoint
CREATE TABLE `onboarding_progress` (
	`id` text PRIMARY KEY NOT NULL,
	`user_id` text NOT NULL,
	`project_id` text,
	`current_step` integer DEFAULT 1 NOT NULL,
	`completed_steps` text,
	`product_analysis_complete` integer DEFAULT false NOT NULL,
	`icp_complete` integer DEFAULT false NOT NULL,
	`channel_selection_complete` integer DEFAULT false NOT NULL,
	`canvas_complete` integer DEFAULT false NOT NULL,
	`roadmap_generated` integer DEFAULT false NOT NULL,
	`channel_quiz_answers` text,
	`recommended_channel` text,
	`created_at` integer DEFAULT (unixepoch()),
	`updated_at` integer DEFAULT (unixepoch()),
	FOREIGN KEY (`user_id`) REFERENCES `users`(`id`) ON UPDATE no action ON DELETE cascade,
	FOREIGN KEY (`project_id`) REFERENCES `projects`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE INDEX `onboarding_progress_user_id_idx` ON `onboarding_progress` (`user_id`);--> statement-breakpoint
CREATE TABLE `product_analysis` (
	`id` text PRIMARY KEY NOT NULL,
	`project_id` text NOT NULL,
	`url` text NOT NULL,
	`status` text DEFAULT 'pending' NOT NULL,
	`tech_stack` text,
	`product_type` text,
	`target_audience` text,
	`value_proposition` text,
	`competitors` text,
	`page_title` text,
	`meta_description` text,
	`headings` text,
	`created_at` integer DEFAULT (unixepoch()),
	`completed_at` integer,
	FOREIGN KEY (`project_id`) REFERENCES `projects`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE INDEX `product_analysis_project_id_idx` ON `product_analysis` (`project_id`);--> statement-breakpoint
CREATE TABLE `projects` (
	`id` text PRIMARY KEY NOT NULL,
	`user_id` text NOT NULL,
	`name` text NOT NULL,
	`brand_voice_summary` text,
	`website_url` text,
	`created_at` integer DEFAULT (unixepoch()),
	`updated_at` integer DEFAULT (unixepoch()),
	FOREIGN KEY (`user_id`) REFERENCES `users`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE INDEX `projects_user_id_idx` ON `projects` (`user_id`);--> statement-breakpoint
CREATE TABLE `revenue_events` (
	`id` text PRIMARY KEY NOT NULL,
	`project_id` text NOT NULL,
	`integration_id` text NOT NULL,
	`event_type` text NOT NULL,
	`customer_id` text,
	`external_customer_id` text NOT NULL,
	`customer_email` text,
	`amount` integer NOT NULL,
	`currency` text DEFAULT 'usd' NOT NULL,
	`is_recurring` integer DEFAULT false NOT NULL,
	`interval` text,
	`plan_name` text,
	`plan_id` text,
	`utm_source` text,
	`utm_medium` text,
	`utm_campaign` text,
	`referrer` text,
	`metadata` text,
	`external_event_id` text,
	`occurred_at` integer NOT NULL,
	`created_at` integer DEFAULT (unixepoch()),
	FOREIGN KEY (`project_id`) REFERENCES `projects`(`id`) ON UPDATE no action ON DELETE cascade,
	FOREIGN KEY (`integration_id`) REFERENCES `integrations`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE INDEX `revenue_events_project_id_idx` ON `revenue_events` (`project_id`);--> statement-breakpoint
CREATE INDEX `revenue_events_integration_id_idx` ON `revenue_events` (`integration_id`);--> statement-breakpoint
CREATE INDEX `revenue_events_customer_idx` ON `revenue_events` (`external_customer_id`);--> statement-breakpoint
CREATE INDEX `revenue_events_occurred_at_idx` ON `revenue_events` (`occurred_at`);--> statement-breakpoint
CREATE TABLE `roadmap_tasks` (
	`id` text PRIMARY KEY NOT NULL,
	`roadmap_id` text NOT NULL,
	`day` integer NOT NULL,
	`title` text NOT NULL,
	`description` text,
	`category` text NOT NULL,
	`funnel_stage` text,
	`template` text,
	`resources` text,
	`completed` integer DEFAULT false NOT NULL,
	`completed_at` integer,
	`sort_order` integer NOT NULL,
	FOREIGN KEY (`roadmap_id`) REFERENCES `launch_roadmaps`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE INDEX `roadmap_tasks_roadmap_id_idx` ON `roadmap_tasks` (`roadmap_id`);--> statement-breakpoint
CREATE INDEX `roadmap_tasks_day_idx` ON `roadmap_tasks` (`day`);--> statement-breakpoint
CREATE TABLE `synced_metrics` (
	`id` text PRIMARY KEY NOT NULL,
	`project_id` text NOT NULL,
	`integration_id` text NOT NULL,
	`metric_type` text NOT NULL,
	`value` text NOT NULL,
	`value_type` text DEFAULT 'number' NOT NULL,
	`currency` text,
	`period` text NOT NULL,
	`period_start` integer NOT NULL,
	`period_end` integer,
	`previous_value` text,
	`change_percent` text,
	`trend` text,
	`metadata` text,
	`created_at` integer DEFAULT (unixepoch()),
	FOREIGN KEY (`project_id`) REFERENCES `projects`(`id`) ON UPDATE no action ON DELETE cascade,
	FOREIGN KEY (`integration_id`) REFERENCES `integrations`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE INDEX `synced_metrics_project_id_idx` ON `synced_metrics` (`project_id`);--> statement-breakpoint
CREATE INDEX `synced_metrics_integration_id_idx` ON `synced_metrics` (`integration_id`);--> statement-breakpoint
CREATE INDEX `synced_metrics_type_idx` ON `synced_metrics` (`metric_type`);--> statement-breakpoint
CREATE INDEX `synced_metrics_period_idx` ON `synced_metrics` (`period`,`period_start`);--> statement-breakpoint
CREATE TABLE `tool_results` (
	`id` text PRIMARY KEY NOT NULL,
	`tool_type` text NOT NULL,
	`input` text NOT NULL,
	`result` text NOT NULL,
	`user_id` text,
	`ip_hash` text,
	`user_agent` text,
	`view_count` integer DEFAULT 0 NOT NULL,
	`created_at` integer DEFAULT (unixepoch()),
	`expires_at` integer,
	FOREIGN KEY (`user_id`) REFERENCES `users`(`id`) ON UPDATE no action ON DELETE set null
);
--> statement-breakpoint
CREATE INDEX `tool_results_tool_type_idx` ON `tool_results` (`tool_type`);--> statement-breakpoint
CREATE INDEX `tool_results_user_id_idx` ON `tool_results` (`user_id`);--> statement-breakpoint
CREATE INDEX `tool_results_created_at_idx` ON `tool_results` (`created_at`);--> statement-breakpoint
CREATE TABLE `user_behavior_events` (
	`id` text PRIMARY KEY NOT NULL,
	`project_id` text NOT NULL,
	`integration_id` text NOT NULL,
	`distinct_id` text NOT NULL,
	`user_id` text,
	`session_id` text,
	`event_name` text NOT NULL,
	`event_type` text NOT NULL,
	`properties` text,
	`page_path` text,
	`page_title` text,
	`referrer` text,
	`utm_source` text,
	`utm_medium` text,
	`utm_campaign` text,
	`device_type` text,
	`browser` text,
	`os` text,
	`country` text,
	`city` text,
	`occurred_at` integer NOT NULL,
	`created_at` integer DEFAULT (unixepoch()),
	FOREIGN KEY (`project_id`) REFERENCES `projects`(`id`) ON UPDATE no action ON DELETE cascade,
	FOREIGN KEY (`integration_id`) REFERENCES `integrations`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE INDEX `user_behavior_events_project_id_idx` ON `user_behavior_events` (`project_id`);--> statement-breakpoint
CREATE INDEX `user_behavior_events_distinct_id_idx` ON `user_behavior_events` (`distinct_id`);--> statement-breakpoint
CREATE INDEX `user_behavior_events_event_name_idx` ON `user_behavior_events` (`event_name`);--> statement-breakpoint
CREATE INDEX `user_behavior_events_occurred_at_idx` ON `user_behavior_events` (`occurred_at`);--> statement-breakpoint
CREATE TABLE `user_progress` (
	`id` text PRIMARY KEY NOT NULL,
	`user_id` text NOT NULL,
	`current_streak` integer DEFAULT 0 NOT NULL,
	`longest_streak` integer DEFAULT 0 NOT NULL,
	`total_tasks_completed` integer DEFAULT 0 NOT NULL,
	`level` integer DEFAULT 1 NOT NULL,
	`xp` integer DEFAULT 0 NOT NULL,
	`last_activity_at` integer,
	`created_at` integer DEFAULT (unixepoch()),
	FOREIGN KEY (`user_id`) REFERENCES `users`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE UNIQUE INDEX `user_progress_user_id_unique` ON `user_progress` (`user_id`);--> statement-breakpoint
CREATE INDEX `user_progress_user_id_idx` ON `user_progress` (`user_id`);--> statement-breakpoint
CREATE TABLE `users` (
	`id` text PRIMARY KEY NOT NULL,
	`email` text NOT NULL,
	`name` text,
	`tier` text DEFAULT 'free' NOT NULL,
	`credits` integer DEFAULT 100 NOT NULL,
	`stripe_customer_id` text,
	`created_at` integer DEFAULT (unixepoch()),
	`updated_at` integer DEFAULT (unixepoch())
);
--> statement-breakpoint
CREATE UNIQUE INDEX `users_email_unique` ON `users` (`email`);