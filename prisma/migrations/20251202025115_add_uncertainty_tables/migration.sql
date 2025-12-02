-- AlterTable
ALTER TABLE `electricity_emission_factors` ADD COLUMN `f_source_code` VARCHAR(50) NULL;

-- AlterTable
ALTER TABLE `fuel_emission_factors` ADD COLUMN `f_source_code` VARCHAR(50) NULL;

-- AlterTable
ALTER TABLE `refrigerant_factors` ADD COLUMN `f_source_code` VARCHAR(50) NULL;

-- AlterTable
ALTER TABLE `wastewater_factors` ADD COLUMN `f_source_code` VARCHAR(50) NULL;

-- CreateTable
CREATE TABLE `uncertainty_m_methods` (
    `id` BIGINT NOT NULL AUTO_INCREMENT,
    `code` VARCHAR(50) NOT NULL,
    `description` TEXT NOT NULL,
    `m_score` INTEGER NOT NULL,
    `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updated_at` DATETIME(3) NOT NULL,

    UNIQUE INDEX `uncertainty_m_methods_code_key`(`code`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `uncertainty_f_sources` (
    `id` BIGINT NOT NULL AUTO_INCREMENT,
    `code` VARCHAR(50) NOT NULL,
    `description` TEXT NOT NULL,
    `f_score` INTEGER NOT NULL,
    `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updated_at` DATETIME(3) NOT NULL,

    UNIQUE INDEX `uncertainty_f_sources_code_key`(`code`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `uncertainty_levels` (
    `id` BIGINT NOT NULL AUTO_INCREMENT,
    `level` INTEGER NOT NULL,
    `u_min` DECIMAL(10, 2) NOT NULL,
    `u_max` DECIMAL(10, 2) NULL,
    `description_vi` VARCHAR(255) NOT NULL,
    `description_en` VARCHAR(255) NOT NULL,
    `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updated_at` DATETIME(3) NOT NULL,

    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `report_uncertainty_items` (
    `id` BIGINT NOT NULL AUTO_INCREMENT,
    `ghg_report_id` BIGINT NOT NULL,
    `m_method_id` BIGINT NOT NULL,
    `f_source_id` BIGINT NOT NULL,
    `fuel_name` VARCHAR(255) NOT NULL,
    `emission_category` VARCHAR(255) NOT NULL,
    `statistical_method` VARCHAR(255) NOT NULL,
    `emission_factor_source` VARCHAR(255) NOT NULL,
    `m_score` INTEGER NOT NULL,
    `f_score` INTEGER NOT NULL,
    `p_score` DECIMAL(10, 4) NOT NULL,
    `share_percent_k` DECIMAL(10, 6) NOT NULL,
    `u_score` DECIMAL(10, 6) NOT NULL,
    `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updated_at` DATETIME(3) NOT NULL,

    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- AddForeignKey
ALTER TABLE `report_uncertainty_items` ADD CONSTRAINT `report_uncertainty_items_ghg_report_id_fkey` FOREIGN KEY (`ghg_report_id`) REFERENCES `ghg_reports`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `report_uncertainty_items` ADD CONSTRAINT `report_uncertainty_items_m_method_id_fkey` FOREIGN KEY (`m_method_id`) REFERENCES `uncertainty_m_methods`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `report_uncertainty_items` ADD CONSTRAINT `report_uncertainty_items_f_source_id_fkey` FOREIGN KEY (`f_source_id`) REFERENCES `uncertainty_f_sources`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;
