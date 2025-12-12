-- AlterTable
ALTER TABLE `ghg_reports` ADD COLUMN `report_completed_at` DATETIME(3) NULL,
    ADD COLUMN `report_error` TEXT NULL,
    ADD COLUMN `report_job_id` VARCHAR(100) NULL,
    ADD COLUMN `report_status` VARCHAR(20) NULL DEFAULT 'PENDING';
