-- AlterTable
ALTER TABLE `ghg_reports` ADD COLUMN `google_docs_created_at` DATETIME(3) NULL,
    ADD COLUMN `google_docs_file_id` VARCHAR(100) NULL,
    ADD COLUMN `google_docs_url` VARCHAR(500) NULL;
