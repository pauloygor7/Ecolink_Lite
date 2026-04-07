CREATE TABLE `aiInsights` (
	`id` int AUTO_INCREMENT NOT NULL,
	`companyId` int NOT NULL,
	`insightType` varchar(50) NOT NULL,
	`category` varchar(50),
	`title` varchar(255) NOT NULL,
	`description` text NOT NULL,
	`actionable` int DEFAULT 1,
	`potentialSavings` int,
	`priority` enum('low','medium','high','critical') DEFAULT 'medium',
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `aiInsights_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `companySegments` (
	`id` int AUTO_INCREMENT NOT NULL,
	`companyId` int NOT NULL,
	`segment` varchar(50) NOT NULL,
	`subsegment` varchar(100),
	`benchmarkEnergyKwh` int,
	`benchmarkWaterLiters` int,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `companySegments_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `consumptionTargets` (
	`id` int AUTO_INCREMENT NOT NULL,
	`companyId` int NOT NULL,
	`period` varchar(20) NOT NULL,
	`targetEnergyKwh` int,
	`targetWaterLiters` int,
	`targetWasteTons` int,
	`targetCarbonTons` int,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `consumptionTargets_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `dataUploads` (
	`id` int AUTO_INCREMENT NOT NULL,
	`companyId` int NOT NULL,
	`userId` int NOT NULL,
	`fileName` varchar(255) NOT NULL,
	`fileType` varchar(20) NOT NULL,
	`fileSize` int,
	`s3Key` varchar(255),
	`status` enum('pending','processing','completed','failed') DEFAULT 'pending',
	`recordsProcessed` int DEFAULT 0,
	`recordsSkipped` int DEFAULT 0,
	`errorMessage` text,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `dataUploads_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `esgReports` (
	`id` int AUTO_INCREMENT NOT NULL,
	`companyId` int NOT NULL,
	`period` varchar(50) NOT NULL,
	`esgScore` int,
	`energyScore` int,
	`waterScore` int,
	`wasteScore` int,
	`carbonScore` int,
	`pdfUrl` varchar(255),
	`summary` text,
	`recommendations` text,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `esgReports_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `ocrExtractions` (
	`id` int AUTO_INCREMENT NOT NULL,
	`companyId` int NOT NULL,
	`userId` int NOT NULL,
	`imageUrl` varchar(255) NOT NULL,
	`billType` varchar(50) NOT NULL,
	`extractedDate` timestamp,
	`extractedValue` int,
	`extractedUnit` varchar(20),
	`confidence` int,
	`isConfirmed` int DEFAULT 0,
	`confirmedValue` int,
	`ocrText` text,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `ocrExtractions_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
ALTER TABLE `aiInsights` ADD CONSTRAINT `aiInsights_companyId_companies_id_fk` FOREIGN KEY (`companyId`) REFERENCES `companies`(`id`) ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `companySegments` ADD CONSTRAINT `companySegments_companyId_companies_id_fk` FOREIGN KEY (`companyId`) REFERENCES `companies`(`id`) ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `consumptionTargets` ADD CONSTRAINT `consumptionTargets_companyId_companies_id_fk` FOREIGN KEY (`companyId`) REFERENCES `companies`(`id`) ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `dataUploads` ADD CONSTRAINT `dataUploads_companyId_companies_id_fk` FOREIGN KEY (`companyId`) REFERENCES `companies`(`id`) ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `dataUploads` ADD CONSTRAINT `dataUploads_userId_users_id_fk` FOREIGN KEY (`userId`) REFERENCES `users`(`id`) ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `esgReports` ADD CONSTRAINT `esgReports_companyId_companies_id_fk` FOREIGN KEY (`companyId`) REFERENCES `companies`(`id`) ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `ocrExtractions` ADD CONSTRAINT `ocrExtractions_companyId_companies_id_fk` FOREIGN KEY (`companyId`) REFERENCES `companies`(`id`) ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `ocrExtractions` ADD CONSTRAINT `ocrExtractions_userId_users_id_fk` FOREIGN KEY (`userId`) REFERENCES `users`(`id`) ON DELETE cascade ON UPDATE no action;