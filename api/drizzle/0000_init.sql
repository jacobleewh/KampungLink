CREATE TABLE `audit_log` (
	`id` serial AUTO_INCREMENT NOT NULL,
	`actor` enum('ai','human','system') NOT NULL,
	`actor_id` varchar(64),
	`action` varchar(64) NOT NULL,
	`entity` varchar(32) NOT NULL,
	`entity_id` varchar(32) NOT NULL,
	`before` json,
	`after` json,
	`model` varchar(64),
	`confidence` int,
	`created_at` timestamp(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
	CONSTRAINT `audit_log_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `case_signals` (
	`case_id` varchar(32) NOT NULL,
	`signal_id` varchar(32) NOT NULL,
	CONSTRAINT `case_signals_case_id_signal_id_pk` PRIMARY KEY(`case_id`,`signal_id`)
);
--> statement-breakpoint
CREATE TABLE `cases` (
	`id` varchar(32) NOT NULL,
	`senior_id` varchar(32) NOT NULL,
	`urgency` enum('WATCH','CALL','VISIT_TODAY','EMERGENCY') NOT NULL,
	`confidence` int NOT NULL,
	`reasons` json NOT NULL,
	`pathway` enum('CALL','HOME_VISIT','EMERGENCY'),
	`status` enum('NEW','AWAITING_APPROVAL','APPROVED','IN_PROGRESS','RESOLVED','CLOSED_FALSE_ALARM') NOT NULL DEFAULT 'NEW',
	`approved_by` varchar(32),
	`approved_at` timestamp(3),
	`created_at` timestamp(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
	`updated_at` timestamp(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
	CONSTRAINT `cases_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `eligibility_rules` (
	`id` varchar(32) NOT NULL,
	`capability` varchar(40) NOT NULL,
	`pathway` enum('CALL','HOME_VISIT','EMERGENCY') NOT NULL,
	`min_urgency` enum('WATCH','CALL','VISIT_TODAY','EMERGENCY') NOT NULL,
	`notes` text,
	CONSTRAINT `eligibility_rules_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `organisations` (
	`id` varchar(32) NOT NULL,
	`name` varchar(200) NOT NULL,
	`type` enum('aac','town_council','utilities','cleaning','family_service_centre','social_service') NOT NULL,
	`email` varchar(255),
	`backup_org_id` varchar(32),
	`service_postal_sectors` json NOT NULL,
	`capabilities` json NOT NULL,
	`synthetic` boolean NOT NULL DEFAULT true,
	CONSTRAINT `organisations_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `seniors` (
	`id` varchar(32) NOT NULL,
	`name` varchar(120) NOT NULL,
	`name_variants` json NOT NULL,
	`phone` varchar(20),
	`block` varchar(10) NOT NULL,
	`unit` varchar(12) NOT NULL,
	`postal_code` char(6) NOT NULL,
	`postal_sector` char(2) GENERATED ALWAYS AS (left(`postal_code`, 2)) STORED NOT NULL,
	`language` enum('en','zh','ms','ta','nan','yue') NOT NULL DEFAULT 'en',
	`text_size` enum('large','xl','huge') NOT NULL DEFAULT 'xl',
	`consent_given_at` timestamp(3),
	`monitoring_paused` boolean NOT NULL DEFAULT false,
	`normal_checkin_hour` tinyint,
	`baseline` json,
	`embedding` json,
	`created_at` timestamp(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
	CONSTRAINT `seniors_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `signals` (
	`id` varchar(32) NOT NULL,
	`source` enum('web_form','voice_note','missed_checkin','family_call','volunteer_note','utility_event','help_button') NOT NULL,
	`reporter_id` varchar(32),
	`raw_text` text,
	`audio_url` varchar(1024),
	`transcript` text,
	`detected_language` varchar(16),
	`translation_en` text,
	`tags` json NOT NULL,
	`possible_emergency` boolean NOT NULL DEFAULT false,
	`moderation_status` enum('pending','approved','flagged','rejected') NOT NULL DEFAULT 'pending',
	`embedding` json,
	`matched_senior_id` varchar(32),
	`match_confidence` int,
	`match_status` enum('auto','needs_review','confirmed','new_person'),
	`created_at` timestamp(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
	CONSTRAINT `signals_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `tasks` (
	`id` varchar(32) NOT NULL,
	`case_id` varchar(32) NOT NULL,
	`org_id` varchar(32) NOT NULL,
	`capability` varchar(40) NOT NULL,
	`title` varchar(200) NOT NULL,
	`details` text,
	`status` enum('DRAFT','SENT','ACKNOWLEDGED','IN_PROGRESS','RESOLVED') NOT NULL DEFAULT 'DRAFT',
	`ack_token` varchar(64) NOT NULL,
	`sent_at` timestamp(3),
	`acknowledged_at` timestamp(3),
	`resolved_at` timestamp(3),
	`escalation_level` int NOT NULL DEFAULT 0,
	`next_chase_at` timestamp(3),
	CONSTRAINT `tasks_id` PRIMARY KEY(`id`),
	CONSTRAINT `tasks_ack_token_unique` UNIQUE(`ack_token`)
);
--> statement-breakpoint
CREATE TABLE `trusted_contacts` (
	`id` varchar(32) NOT NULL,
	`senior_id` varchar(32) NOT NULL,
	`name` varchar(120) NOT NULL,
	`relation` varchar(40) NOT NULL,
	`phone` varchar(20),
	`email` varchar(255),
	`language` enum('en','zh','ms','ta','nan','yue') NOT NULL DEFAULT 'en',
	`escalation_order` int NOT NULL DEFAULT 1,
	CONSTRAINT `trusted_contacts_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `users` (
	`id` varchar(32) NOT NULL,
	`role` enum('senior','neighbour','volunteer','family','coordinator','partner','admin') NOT NULL,
	`name` varchar(120) NOT NULL,
	`phone` varchar(20),
	`email` varchar(255),
	`language` enum('en','zh','ms','ta','nan','yue') NOT NULL DEFAULT 'en',
	`text_size` enum('large','xl','huge') NOT NULL DEFAULT 'xl',
	`senior_id` varchar(32),
	`aac_id` varchar(32),
	`org_id` varchar(32),
	`age` int,
	`guardian_consent` boolean NOT NULL DEFAULT false,
	`vetted` boolean NOT NULL DEFAULT false,
	`approved_by` varchar(32),
	`lat` double,
	`lng` double,
	CONSTRAINT `users_id` PRIMARY KEY(`id`),
	CONSTRAINT `users_phone_unique` UNIQUE(`phone`),
	CONSTRAINT `users_email_unique` UNIQUE(`email`)
);
--> statement-breakpoint
CREATE TABLE `volunteer_dispatches` (
	`id` varchar(32) NOT NULL,
	`case_id` varchar(32) NOT NULL,
	`volunteer_id` varchar(32) NOT NULL,
	`status` enum('ASKED','ACCEPTED','DECLINED','ARRIVED','EXPIRED') NOT NULL DEFAULT 'ASKED',
	`message` text NOT NULL,
	`deadline` timestamp(3) NOT NULL,
	`created_at` timestamp(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
	CONSTRAINT `volunteer_dispatches_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
ALTER TABLE `case_signals` ADD CONSTRAINT `case_signals_case_id_cases_id_fk` FOREIGN KEY (`case_id`) REFERENCES `cases`(`id`) ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `case_signals` ADD CONSTRAINT `case_signals_signal_id_signals_id_fk` FOREIGN KEY (`signal_id`) REFERENCES `signals`(`id`) ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `cases` ADD CONSTRAINT `cases_senior_id_seniors_id_fk` FOREIGN KEY (`senior_id`) REFERENCES `seniors`(`id`) ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `cases` ADD CONSTRAINT `cases_approved_by_users_id_fk` FOREIGN KEY (`approved_by`) REFERENCES `users`(`id`) ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `organisations` ADD CONSTRAINT `organisations_backup_org_id_organisations_id_fk` FOREIGN KEY (`backup_org_id`) REFERENCES `organisations`(`id`) ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `signals` ADD CONSTRAINT `signals_reporter_id_users_id_fk` FOREIGN KEY (`reporter_id`) REFERENCES `users`(`id`) ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `signals` ADD CONSTRAINT `signals_matched_senior_id_seniors_id_fk` FOREIGN KEY (`matched_senior_id`) REFERENCES `seniors`(`id`) ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `tasks` ADD CONSTRAINT `tasks_case_id_cases_id_fk` FOREIGN KEY (`case_id`) REFERENCES `cases`(`id`) ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `tasks` ADD CONSTRAINT `tasks_org_id_organisations_id_fk` FOREIGN KEY (`org_id`) REFERENCES `organisations`(`id`) ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `trusted_contacts` ADD CONSTRAINT `trusted_contacts_senior_id_seniors_id_fk` FOREIGN KEY (`senior_id`) REFERENCES `seniors`(`id`) ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `users` ADD CONSTRAINT `users_senior_id_seniors_id_fk` FOREIGN KEY (`senior_id`) REFERENCES `seniors`(`id`) ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `users` ADD CONSTRAINT `users_aac_id_organisations_id_fk` FOREIGN KEY (`aac_id`) REFERENCES `organisations`(`id`) ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `users` ADD CONSTRAINT `users_org_id_organisations_id_fk` FOREIGN KEY (`org_id`) REFERENCES `organisations`(`id`) ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `users` ADD CONSTRAINT `users_approved_by_users_id_fk` FOREIGN KEY (`approved_by`) REFERENCES `users`(`id`) ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `volunteer_dispatches` ADD CONSTRAINT `volunteer_dispatches_case_id_cases_id_fk` FOREIGN KEY (`case_id`) REFERENCES `cases`(`id`) ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `volunteer_dispatches` ADD CONSTRAINT `volunteer_dispatches_volunteer_id_users_id_fk` FOREIGN KEY (`volunteer_id`) REFERENCES `users`(`id`) ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE INDEX `audit_log_entity_idx` ON `audit_log` (`entity`,`entity_id`);--> statement-breakpoint
CREATE INDEX `audit_log_created_idx` ON `audit_log` (`created_at`);--> statement-breakpoint
CREATE INDEX `case_signals_signal_idx` ON `case_signals` (`signal_id`);--> statement-breakpoint
CREATE INDEX `cases_status_urgency_idx` ON `cases` (`status`,`urgency`);--> statement-breakpoint
CREATE INDEX `cases_senior_idx` ON `cases` (`senior_id`);--> statement-breakpoint
CREATE INDEX `eligibility_rules_capability_idx` ON `eligibility_rules` (`capability`);--> statement-breakpoint
CREATE INDEX `organisations_type_idx` ON `organisations` (`type`);--> statement-breakpoint
CREATE INDEX `seniors_postal_sector_idx` ON `seniors` (`postal_sector`);--> statement-breakpoint
CREATE INDEX `seniors_block_unit_idx` ON `seniors` (`block`,`unit`);--> statement-breakpoint
CREATE INDEX `seniors_phone_idx` ON `seniors` (`phone`);--> statement-breakpoint
CREATE INDEX `signals_senior_idx` ON `signals` (`matched_senior_id`,`created_at`);--> statement-breakpoint
CREATE INDEX `signals_match_status_idx` ON `signals` (`match_status`);--> statement-breakpoint
CREATE INDEX `signals_created_idx` ON `signals` (`created_at`);--> statement-breakpoint
CREATE INDEX `tasks_case_idx` ON `tasks` (`case_id`);--> statement-breakpoint
CREATE INDEX `tasks_org_idx` ON `tasks` (`org_id`,`status`);--> statement-breakpoint
CREATE INDEX `tasks_chase_idx` ON `tasks` (`status`,`next_chase_at`);--> statement-breakpoint
CREATE INDEX `trusted_contacts_senior_idx` ON `trusted_contacts` (`senior_id`,`escalation_order`);--> statement-breakpoint
CREATE INDEX `users_role_idx` ON `users` (`role`);--> statement-breakpoint
CREATE INDEX `users_aac_idx` ON `users` (`aac_id`);--> statement-breakpoint
CREATE INDEX `volunteer_dispatches_case_idx` ON `volunteer_dispatches` (`case_id`);--> statement-breakpoint
CREATE INDEX `volunteer_dispatches_volunteer_idx` ON `volunteer_dispatches` (`volunteer_id`,`status`);