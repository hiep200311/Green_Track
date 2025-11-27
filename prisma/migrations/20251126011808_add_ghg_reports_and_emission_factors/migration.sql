-- CreateTable
CREATE TABLE `facilities` (
    `id` BIGINT NOT NULL AUTO_INCREMENT,
    `company_id` BIGINT NOT NULL,
    `name` VARCHAR(255) NOT NULL,
    `capacity` VARCHAR(255) NULL,
    `address` TEXT NULL,
    `business_license` VARCHAR(255) NULL,
    `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updated_at` DATETIME(3) NOT NULL,

    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `ghg_reports` (
    `id` BIGINT NOT NULL AUTO_INCREMENT,
    `facility_id` BIGINT NOT NULL,
    `report_year` INTEGER NOT NULL,
    `period_start` DATE NOT NULL,
    `period_end` DATE NOT NULL,
    `control_method` VARCHAR(20) NOT NULL,
    `description` TEXT NULL,
    `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updated_at` DATETIME(3) NOT NULL,

    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `fuel_emission_factors` (
    `id` BIGINT NOT NULL AUTO_INCREMENT,
    `fuel_type` VARCHAR(100) NOT NULL,
    `combustion_type` VARCHAR(20) NOT NULL,
    `default_unit` VARCHAR(20) NOT NULL,
    `density` DECIMAL(20, 6) NOT NULL,
    `nvc` DECIMAL(20, 6) NOT NULL,
    `ef_co2` DECIMAL(20, 6) NOT NULL,
    `ef_ch4` DECIMAL(20, 6) NOT NULL,
    `ef_n2o` DECIMAL(20, 6) NOT NULL,
    `gwp_ch4` DECIMAL(10, 2) NULL,
    `gwp_n2o` DECIMAL(10, 2) NULL,
    `country` VARCHAR(50) NULL,
    `year` INTEGER NULL,
    `source` TEXT NULL,
    `is_active` BOOLEAN NOT NULL DEFAULT true,
    `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updated_at` DATETIME(3) NOT NULL,

    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `scope1_stationary_combustion` (
    `id` BIGINT NOT NULL AUTO_INCREMENT,
    `ghg_report_id` BIGINT NOT NULL,
    `fuel_emission_factor_id` BIGINT NOT NULL,
    `amount` DECIMAL(20, 4) NOT NULL,
    `unit` VARCHAR(50) NOT NULL,
    `data_source` VARCHAR(100) NULL,
    `density` DECIMAL(20, 6) NOT NULL,
    `nvc` DECIMAL(20, 6) NOT NULL,
    `ef_co2` DECIMAL(20, 6) NOT NULL,
    `ef_ch4` DECIMAL(20, 6) NOT NULL,
    `ef_n2o` DECIMAL(20, 6) NOT NULL,
    `gwp_ch4` DECIMAL(10, 2) NOT NULL,
    `gwp_n2o` DECIMAL(10, 2) NOT NULL,
    `mass` DECIMAL(20, 6) NOT NULL,
    `energy_consumed` DECIMAL(20, 6) NOT NULL,
    `emission_co2` DECIMAL(20, 6) NOT NULL,
    `emission_ch4` DECIMAL(20, 6) NOT NULL,
    `emission_n2o` DECIMAL(20, 6) NOT NULL,
    `emission_co2e` DECIMAL(20, 6) NOT NULL,
    `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updated_at` DATETIME(3) NOT NULL,

    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `scope1_mobile_combustion` (
    `id` BIGINT NOT NULL AUTO_INCREMENT,
    `ghg_report_id` BIGINT NOT NULL,
    `fuel_emission_factor_id` BIGINT NOT NULL,
    `amount` DECIMAL(20, 4) NOT NULL,
    `unit` VARCHAR(50) NOT NULL,
    `data_source` VARCHAR(100) NULL,
    `density` DECIMAL(20, 6) NOT NULL,
    `nvc` DECIMAL(20, 6) NOT NULL,
    `ef_co2` DECIMAL(20, 6) NOT NULL,
    `ef_ch4` DECIMAL(20, 6) NOT NULL,
    `ef_n2o` DECIMAL(20, 6) NOT NULL,
    `gwp_ch4` DECIMAL(10, 2) NOT NULL,
    `gwp_n2o` DECIMAL(10, 2) NOT NULL,
    `mass` DECIMAL(20, 6) NOT NULL,
    `energy_consumed` DECIMAL(20, 6) NOT NULL,
    `emission_co2` DECIMAL(20, 6) NOT NULL,
    `emission_ch4` DECIMAL(20, 6) NOT NULL,
    `emission_n2o` DECIMAL(20, 6) NOT NULL,
    `emission_co2e` DECIMAL(20, 6) NOT NULL,
    `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updated_at` DATETIME(3) NOT NULL,

    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- AddForeignKey
ALTER TABLE `facilities` ADD CONSTRAINT `facilities_company_id_fkey` FOREIGN KEY (`company_id`) REFERENCES `companies`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `ghg_reports` ADD CONSTRAINT `ghg_reports_facility_id_fkey` FOREIGN KEY (`facility_id`) REFERENCES `facilities`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `scope1_stationary_combustion` ADD CONSTRAINT `scope1_stationary_combustion_ghg_report_id_fkey` FOREIGN KEY (`ghg_report_id`) REFERENCES `ghg_reports`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `scope1_stationary_combustion` ADD CONSTRAINT `scope1_stationary_combustion_fuel_emission_factor_id_fkey` FOREIGN KEY (`fuel_emission_factor_id`) REFERENCES `fuel_emission_factors`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `scope1_mobile_combustion` ADD CONSTRAINT `scope1_mobile_combustion_ghg_report_id_fkey` FOREIGN KEY (`ghg_report_id`) REFERENCES `ghg_reports`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `scope1_mobile_combustion` ADD CONSTRAINT `scope1_mobile_combustion_fuel_emission_factor_id_fkey` FOREIGN KEY (`fuel_emission_factor_id`) REFERENCES `fuel_emission_factors`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;
