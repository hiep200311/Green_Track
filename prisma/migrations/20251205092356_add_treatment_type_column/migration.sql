/*
  Warnings:

  - Added the required column `treatment_type` to the `wastewater_treatment_processes` table without a default value. This is not possible if the table is not empty.

*/
-- AlterTable
ALTER TABLE `report_scales` ADD COLUMN `org_chart_image_url` VARCHAR(500) NULL,
    ADD COLUMN `shifts_per_day` INTEGER NULL,
    ADD COLUMN `work_hours_per_shift` INTEGER NULL,
    ADD COLUMN `working_days_per_month` INTEGER NULL;

-- AlterTable
ALTER TABLE `wastewater_treatment_processes` ADD COLUMN `treatment_type` VARCHAR(100) NOT NULL;

-- CreateTable
CREATE TABLE `scope3_indirect_emissions` (
    `id` BIGINT NOT NULL AUTO_INCREMENT,
    `ghg_report_id` BIGINT NOT NULL,
    `category` ENUM('CAT3_TRANSPORT', 'CAT4_EXTERNAL_USE', 'CAT5_ORG_PRODUCTS', 'CAT6_OTHER') NOT NULL,
    `item_name` VARCHAR(255) NOT NULL,
    `emission_value` DECIMAL(20, 6) NOT NULL,
    `unit` VARCHAR(20) NOT NULL DEFAULT 'tCO2e',
    `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updated_at` DATETIME(3) NOT NULL,

    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- AddForeignKey
ALTER TABLE `scope3_indirect_emissions` ADD CONSTRAINT `scope3_indirect_emissions_ghg_report_id_fkey` FOREIGN KEY (`ghg_report_id`) REFERENCES `ghg_reports`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;
