-- CreateTable
CREATE TABLE `legal_representatives` (
    `id` BIGINT NOT NULL AUTO_INCREMENT,
    `facility_id` BIGINT NOT NULL,
    `full_name` VARCHAR(255) NOT NULL,
    `date_of_birth` DATE NULL,
    `nationality` VARCHAR(100) NULL,
    `position_title` VARCHAR(255) NULL,
    `contact_address` TEXT NULL,
    `phone` VARCHAR(50) NULL,
    `email` VARCHAR(150) NULL,
    `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updated_at` DATETIME(3) NOT NULL,

    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `equipments` (
    `id` BIGINT NOT NULL AUTO_INCREMENT,
    `facility_id` BIGINT NOT NULL,
    `equipment_name` VARCHAR(255) NOT NULL,
    `brand` VARCHAR(255) NULL,
    `capacity` VARCHAR(255) NULL,
    `fuel_type` VARCHAR(255) NULL,
    `quantity` INTEGER NULL,
    `notes` TEXT NULL,
    `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updated_at` DATETIME(3) NOT NULL,

    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `production_processes` (
    `id` BIGINT NOT NULL AUTO_INCREMENT,
    `facility_id` BIGINT NOT NULL,
    `process_image_url` VARCHAR(500) NULL,
    `description` TEXT NULL,
    `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updated_at` DATETIME(3) NOT NULL,

    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `wastewater_treatment_processes` (
    `id` BIGINT NOT NULL AUTO_INCREMENT,
    `facility_id` BIGINT NOT NULL,
    `has_treatment` BOOLEAN NOT NULL DEFAULT false,
    `process_image_url` VARCHAR(500) NULL,
    `description` TEXT NULL,
    `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updated_at` DATETIME(3) NOT NULL,

    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `report_geographic_boundaries` (
    `id` BIGINT NOT NULL AUTO_INCREMENT,
    `ghg_report_id` BIGINT NOT NULL,
    `east_boundary` TEXT NULL,
    `west_boundary` TEXT NULL,
    `south_boundary` TEXT NULL,
    `north_boundary` TEXT NULL,
    `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updated_at` DATETIME(3) NOT NULL,

    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `report_construction_items` (
    `id` BIGINT NOT NULL AUTO_INCREMENT,
    `ghg_report_id` BIGINT NOT NULL,
    `sort_order` INTEGER NOT NULL,
    `item_name` VARCHAR(255) NOT NULL,
    `area_m2` DECIMAL(20, 2) NOT NULL,
    `notes` TEXT NULL,
    `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updated_at` DATETIME(3) NOT NULL,

    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `report_scales` (
    `id` BIGINT NOT NULL AUTO_INCREMENT,
    `ghg_report_id` BIGINT NOT NULL,
    `facility_area_m2` DECIMAL(12, 2) NULL,
    `boundary_method` ENUM('OPERATIONAL_CONTROL', 'FINANCIAL_CONTROL') NULL,
    `project_location` TEXT NULL,
    `emission_boundary_desc` TEXT NULL,
    `labor_count` INTEGER NULL,
    `design_capacity` VARCHAR(255) NULL,
    `initial_charter_capital` DECIMAL(18, 2) NULL,
    `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updated_at` DATETIME(3) NOT NULL,

    UNIQUE INDEX `report_scales_ghg_report_id_key`(`ghg_report_id`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `ghg_emission_scopes` (
    `id` BIGINT NOT NULL AUTO_INCREMENT,
    `ghg_report_id` BIGINT NOT NULL,
    `scope` VARCHAR(10) NOT NULL,
    `category` VARCHAR(255) NOT NULL,
    `source_name` VARCHAR(255) NULL,
    `activity_or_equipment` TEXT NULL,
    `ghg_emitted` VARCHAR(255) NOT NULL,
    `notes` TEXT NULL,
    `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updated_at` DATETIME(3) NOT NULL,

    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- AddForeignKey
ALTER TABLE `legal_representatives` ADD CONSTRAINT `legal_representatives_facility_id_fkey` FOREIGN KEY (`facility_id`) REFERENCES `facilities`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `equipments` ADD CONSTRAINT `equipments_facility_id_fkey` FOREIGN KEY (`facility_id`) REFERENCES `facilities`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `production_processes` ADD CONSTRAINT `production_processes_facility_id_fkey` FOREIGN KEY (`facility_id`) REFERENCES `facilities`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `wastewater_treatment_processes` ADD CONSTRAINT `wastewater_treatment_processes_facility_id_fkey` FOREIGN KEY (`facility_id`) REFERENCES `facilities`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `report_geographic_boundaries` ADD CONSTRAINT `report_geographic_boundaries_ghg_report_id_fkey` FOREIGN KEY (`ghg_report_id`) REFERENCES `ghg_reports`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `report_construction_items` ADD CONSTRAINT `report_construction_items_ghg_report_id_fkey` FOREIGN KEY (`ghg_report_id`) REFERENCES `ghg_reports`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `report_scales` ADD CONSTRAINT `report_scales_ghg_report_id_fkey` FOREIGN KEY (`ghg_report_id`) REFERENCES `ghg_reports`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `ghg_emission_scopes` ADD CONSTRAINT `ghg_emission_scopes_ghg_report_id_fkey` FOREIGN KEY (`ghg_report_id`) REFERENCES `ghg_reports`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;
